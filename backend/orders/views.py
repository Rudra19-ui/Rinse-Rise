from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from rinse_rise.permissions import IsAdminUser
from employees.models import Employee
from notifications_app.services import send_order_notification
from payments.services import create_payment_for_order
from .models import Order, OrderStatusHistory
from .serializers import (
    AssignAgentSerializer,
    OrderCreateSerializer,
    OrderDetailSerializer,
    OrderListSerializer,
    OrderStatusUpdateSerializer,
)


class OrderListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return OrderCreateSerializer
        return OrderListSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.select_related('service').prefetch_related('items')
        if user.is_admin:
            status_filter = self.request.query_params.get('status')
            if status_filter:
                qs = qs.filter(status=status_filter)
            search = self.request.query_params.get('search')
            if search:
                from django.db.models import Q
                qs = qs.filter(
                    Q(order_number__icontains=search)
                    | Q(customer__username__icontains=search)
                    | Q(customer__phone__icontains=search)
                )
            return qs
        return qs.filter(customer=user)

    def create(self, request, *args, **kwargs):
        serializer = OrderCreateSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        payment_method = request.data.get('payment_method', 'cash')
        create_payment_for_order(order, payment_method)
        return Response(
            OrderDetailSerializer(order, context={'request': request}).data,
            status=status.HTTP_201_CREATED,
        )


class OrderDetailView(generics.RetrieveAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = OrderDetailSerializer
    lookup_field = 'order_number'

    def get_queryset(self):
        user = self.request.user
        qs = Order.objects.select_related(
            'service', 'address', 'customer', 'pickup_agent__user', 'delivery_agent__user'
        ).prefetch_related('items__category', 'status_history')
        if user.is_admin:
            return qs
        return qs.filter(customer=user)


class OrderCancelView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, order_number):
        user = request.user
        qs = Order.objects.all() if user.is_admin else Order.objects.filter(customer=user)
        order = qs.filter(order_number=order_number).first()
        if not order:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)
        if order.status in [Order.Status.DELIVERED, Order.Status.CANCELLED]:
            return Response({'error': 'Order cannot be cancelled.'}, status=status.HTTP_400_BAD_REQUEST)
        if order.status not in [Order.Status.PLACED, Order.Status.PICKUP_ASSIGNED]:
            return Response({'error': 'Order is already in processing.'}, status=status.HTTP_400_BAD_REQUEST)
        order.status = Order.Status.CANCELLED
        order.cancelled_at = timezone.now()
        order.cancellation_reason = request.data.get('reason', 'Cancelled by customer')
        order.save()
        OrderStatusHistory.objects.create(
            order=order, status=Order.Status.CANCELLED,
            note=order.cancellation_reason, changed_by=user,
        )
        send_order_notification(order, 'Your order has been cancelled.')
        return Response(OrderDetailSerializer(order, context={'request': request}).data)


class OrderStatusUpdateView(APIView):
    permission_classes = [IsAdminUser]

    def patch(self, request, order_number):
        order = Order.objects.filter(order_number=order_number).first()
        if not order:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = OrderStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data['status']
        note = serializer.validated_data.get('note', '')
        order.status = new_status
        order.save(update_fields=['status', 'updated_at'])
        OrderStatusHistory.objects.create(
            order=order, status=new_status, note=note, changed_by=request.user,
        )
        if new_status == Order.Status.PICKED_UP:
            order.pickup_schedule.completed_at = timezone.now()
            order.pickup_schedule.save(update_fields=['completed_at'])
        if new_status == Order.Status.DELIVERED:
            if hasattr(order, 'delivery_schedule'):
                order.delivery_schedule.completed_at = timezone.now()
                order.delivery_schedule.save(update_fields=['completed_at'])
        send_order_notification(order, f'Order status updated to {order.get_status_display()}')
        return Response(OrderDetailSerializer(order, context={'request': request}).data)


class AssignAgentView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, order_number):
        order = Order.objects.filter(order_number=order_number).first()
        if not order:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = AssignAgentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        agent = Employee.objects.filter(
            pk=serializer.validated_data['agent_id'], is_active=True
        ).first()
        if not agent:
            return Response({'error': 'Agent not found.'}, status=status.HTTP_404_NOT_FOUND)
        agent_type = serializer.validated_data['agent_type']
        if agent_type == 'pickup':
            order.pickup_agent = agent
            if order.status == Order.Status.PLACED:
                order.status = Order.Status.PICKUP_ASSIGNED
                OrderStatusHistory.objects.create(
                    order=order, status=Order.Status.PICKUP_ASSIGNED,
                    note=f'Pickup agent assigned: {agent.user.get_full_name()}',
                    changed_by=request.user,
                )
        else:
            order.delivery_agent = agent
        order.save()
        send_order_notification(order, f'{agent_type.title()} agent assigned.')
        return Response(OrderDetailSerializer(order, context={'request': request}).data)


class OrderTrackingView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, order_number):
        user = request.user
        qs = Order.objects.all() if user.is_admin else Order.objects.filter(customer=user)
        order = qs.filter(order_number=order_number).select_related(
            'pickup_agent__user', 'delivery_agent__user', 'address'
        ).prefetch_related('status_history').first()
        if not order:
            return Response({'error': 'Order not found.'}, status=status.HTTP_404_NOT_FOUND)

        agent = None
        if order.status in [Order.Status.PICKUP_ASSIGNED, Order.Status.PICKED_UP]:
            agent = order.pickup_agent
        elif order.status in [Order.Status.OUT_FOR_DELIVERY, Order.Status.READY_FOR_DELIVERY]:
            agent = order.delivery_agent

        timeline = []
        status_labels = {
            Order.Status.PLACED: ('Order Placed', 'Your order has been confirmed'),
            Order.Status.PICKUP_ASSIGNED: ('Pickup Assigned', 'Driver assigned for pickup'),
            Order.Status.PICKED_UP: ('Picked Up', 'Items collected successfully'),
            Order.Status.WASHING: ('Washing', 'Your clothes are being washed'),
            Order.Status.DRY_CLEANING: ('Dry Cleaning', 'Premium dry cleaning in progress'),
            Order.Status.IRONING: ('Ironing', 'Pressing and folding'),
            Order.Status.QUALITY_CHECK: ('Quality Check', 'Final inspection'),
            Order.Status.READY_FOR_DELIVERY: ('Ready for Delivery', 'Order packed and ready'),
            Order.Status.OUT_FOR_DELIVERY: ('Out for Delivery', 'On the way to your location'),
            Order.Status.DELIVERED: ('Delivered', 'Order delivered successfully'),
        }
        history_map = {h.status: h for h in order.status_history.all()}
        current_idx = Order.STATUS_FLOW.index(order.status) if order.status in Order.STATUS_FLOW else -1

        for idx, st in enumerate(Order.STATUS_FLOW):
            history = history_map.get(st)
            label, desc = status_labels.get(st, (st, ''))
            timeline.append({
                'status': st,
                'title': label,
                'description': desc,
                'completed': idx <= current_idx and order.status != Order.Status.CANCELLED,
                'time': history.created_at.isoformat() if history else None,
                'is_current': st == order.status,
            })

        agent_data = None
        if agent:
            agent_data = {
                'name': agent.user.get_full_name() or agent.user.username,
                'phone': agent.user.phone,
                'type': agent.get_employee_type_display(),
                'latitude': str(agent.current_latitude) if agent.current_latitude else None,
                'longitude': str(agent.current_longitude) if agent.current_longitude else None,
            }

        return Response({
            'order_number': order.order_number,
            'current_status': order.status,
            'current_status_display': order.get_status_display(),
            'progress_percent': order.progress_percent,
            'expected_delivery': order.expected_delivery,
            'address': {
                'latitude': str(order.address.latitude) if order.address.latitude else None,
                'longitude': str(order.address.longitude) if order.address.longitude else None,
                'full_address': f'{order.address.address_line1}, {order.address.city}',
            },
            'agent': agent_data,
            'timeline': timeline,
        })
