from datetime import timedelta

from django.contrib.auth import get_user_model
from django.db.models import Count, Sum
from django.db.models.functions import TruncDate, TruncMonth, TruncYear
from django.utils import timezone
from rest_framework.response import Response
from rest_framework.views import APIView

from rinse_rise.permissions import IsAdminUser
from inventory.models import Inventory
from orders.models import Order, OrderStatusHistory
from payments.models import Payment

User = get_user_model()


class DashboardView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        now = timezone.now()
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        active_statuses = [
            Order.Status.PICKUP_ASSIGNED, Order.Status.PICKED_UP,
            Order.Status.WASHING, Order.Status.DRY_CLEANING, Order.Status.IRONING,
            Order.Status.QUALITY_CHECK, Order.Status.READY_FOR_DELIVERY,
            Order.Status.OUT_FOR_DELIVERY,
        ]
        total_orders = Order.objects.count()
        pending_orders = Order.objects.filter(status=Order.Status.PLACED).count()
        active_orders = Order.objects.filter(status__in=active_statuses).count()
        completed_orders = Order.objects.filter(status=Order.Status.DELIVERED).count()
        cancelled_orders = Order.objects.filter(status=Order.Status.CANCELLED).count()
        total_customers = User.objects.filter(role=User.Role.CUSTOMER).count()
        pickup_requests = Order.objects.filter(
            status__in=[Order.Status.PLACED, Order.Status.PICKUP_ASSIGNED]
        ).count()
        delivery_requests = Order.objects.filter(
            status__in=[Order.Status.READY_FOR_DELIVERY, Order.Status.OUT_FOR_DELIVERY]
        ).count()
        low_stock_alerts = sum(
            1 for item in Inventory.objects.filter(is_active=True) if item.is_low_stock
        )
        revenue = Payment.objects.filter(status='completed').aggregate(total=Sum('amount'))['total'] or 0
        today_revenue = Payment.objects.filter(
            status='completed', paid_at__gte=today_start
        ).aggregate(total=Sum('amount'))['total'] or 0
        monthly_revenue = Payment.objects.filter(
            status='completed', paid_at__gte=month_start
        ).aggregate(total=Sum('amount'))['total'] or 0
        monthly_orders = Order.objects.filter(created_at__gte=month_start).count()

        monthly_analytics = list(
            Order.objects.filter(created_at__gte=now - timedelta(days=180))
            .annotate(month=TruncMonth('created_at'))
            .values('month')
            .annotate(orders=Count('id'), revenue=Sum('total_amount'))
            .order_by('month')
        )
        for item in monthly_analytics:
            if item['month']:
                item['month'] = item['month'].strftime('%Y-%m')
                item['revenue'] = str(item['revenue'] or 0)

        status_breakdown = list(
            Order.objects.values('status').annotate(count=Count('id')).order_by('-count')
        )

        recent_activity = []
        for h in OrderStatusHistory.objects.select_related(
            'order', 'changed_by'
        ).order_by('-created_at')[:15]:
            recent_activity.append({
                'type': 'status_change',
                'order_number': h.order.order_number,
                'status': h.status,
                'note': h.note,
                'by': (h.changed_by.get_full_name() or h.changed_by.username) if h.changed_by else 'System',
                'at': h.created_at.isoformat(),
            })
        for o in Order.objects.select_related('customer').order_by('-created_at')[:5]:
            recent_activity.append({
                'type': 'new_order',
                'order_number': o.order_number,
                'customer': o.customer.get_full_name() or o.customer.username,
                'amount': str(o.total_amount),
                'at': o.created_at.isoformat(),
            })
        recent_activity.sort(key=lambda x: x['at'], reverse=True)
        recent_activity = recent_activity[:20]

        return Response({
            'total_orders': total_orders,
            'pending_orders': pending_orders,
            'active_orders': active_orders,
            'completed_orders': completed_orders,
            'cancelled_orders': cancelled_orders,
            'total_customers': total_customers,
            'pickup_requests': pickup_requests,
            'delivery_requests': delivery_requests,
            'low_stock_alerts': low_stock_alerts,
            'total_revenue': str(revenue),
            'today_revenue': str(today_revenue),
            'monthly_revenue': str(monthly_revenue),
            'monthly_orders': monthly_orders,
            'monthly_analytics': monthly_analytics,
            'status_breakdown': status_breakdown,
            'recent_activity': recent_activity,
        })


class DailyReportView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        date_str = request.query_params.get('date')
        if date_str:
            from datetime import datetime
            target = datetime.strptime(date_str, '%Y-%m-%d').date()
        else:
            target = timezone.now().date()
        orders = Order.objects.filter(created_at__date=target)
        payments = Payment.objects.filter(paid_at__date=target, status='completed')
        return Response({
            'date': str(target),
            'orders_count': orders.count(),
            'orders_revenue': str(orders.aggregate(t=Sum('total_amount'))['t'] or 0),
            'payments_count': payments.count(),
            'payments_total': str(payments.aggregate(t=Sum('amount'))['t'] or 0),
            'orders_by_status': list(orders.values('status').annotate(count=Count('id'))),
        })


class WeeklyReportView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        end = timezone.now().date()
        start = end - timedelta(days=7)
        orders = Order.objects.filter(created_at__date__gte=start, created_at__date__lte=end)
        daily = list(
            orders.annotate(day=TruncDate('created_at'))
            .values('day')
            .annotate(count=Count('id'), revenue=Sum('total_amount'))
            .order_by('day')
        )
        for item in daily:
            if item['day']:
                item['day'] = str(item['day'])
        return Response({
            'period': {'start': str(start), 'end': str(end)},
            'total_orders': orders.count(),
            'total_revenue': str(orders.aggregate(t=Sum('total_amount'))['t'] or 0),
            'daily_breakdown': daily,
        })


class MonthlyReportView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        now = timezone.now()
        month_start = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)
        orders = Order.objects.filter(created_at__gte=month_start)
        return Response({
            'month': month_start.strftime('%Y-%m'),
            'total_orders': orders.count(),
            'total_revenue': str(orders.aggregate(t=Sum('total_amount'))['t'] or 0),
            'delivered_orders': orders.filter(status=Order.Status.DELIVERED).count(),
            'cancelled_orders': orders.filter(status=Order.Status.CANCELLED).count(),
            'average_order_value': str(
                (orders.aggregate(t=Sum('total_amount'))['t'] or 0) / max(orders.count(), 1)
            ),
        })


class RevenueReportView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        days = int(request.query_params.get('days', 30))
        start = timezone.now() - timedelta(days=days)
        payments = Payment.objects.filter(status='completed', paid_at__gte=start)
        by_method = list(
            payments.values('method').annotate(total=Sum('amount'), count=Count('id'))
        )
        daily = list(
            payments.annotate(day=TruncDate('paid_at'))
            .values('day')
            .annotate(total=Sum('amount'))
            .order_by('day')
        )
        for item in daily:
            if item['day']:
                item['day'] = str(item['day'])
                item['total'] = str(item['total'])
        for item in by_method:
            item['total'] = str(item['total'])
        return Response({
            'period_days': days,
            'total_revenue': str(payments.aggregate(t=Sum('amount'))['t'] or 0),
            'by_payment_method': by_method,
            'daily_revenue': daily,
        })


class AnalyticsView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        now = timezone.now()
        year_start = now.replace(month=1, day=1, hour=0, minute=0, second=0, microsecond=0)

        orders_by_service = list(
            Order.objects.values('service__name')
            .annotate(count=Count('id'), revenue=Sum('total_amount'))
            .order_by('-count')
        )
        for item in orders_by_service:
            item['service'] = item.pop('service__name')
            item['revenue'] = str(item['revenue'] or 0)

        top_customers = list(
            User.objects.filter(role=User.Role.CUSTOMER)
            .annotate(order_count=Count('orders'), total_spent=Sum('orders__total_amount'))
            .order_by('-total_spent')[:10]
            .values('id', 'username', 'email', 'order_count', 'total_spent')
        )
        for c in top_customers:
            c['total_spent'] = str(c['total_spent'] or 0)

        repeat_customers = User.objects.filter(role=User.Role.CUSTOMER).annotate(
            order_count=Count('orders')
        ).filter(order_count__gte=2).count()

        yearly_revenue = list(
            Payment.objects.filter(status='completed', paid_at__gte=year_start - timedelta(days=365 * 3))
            .annotate(year=TruncYear('paid_at'))
            .values('year')
            .annotate(total=Sum('amount'), count=Count('id'))
            .order_by('year')
        )
        for item in yearly_revenue:
            if item['year']:
                item['year'] = item['year'].strftime('%Y')
                item['total'] = str(item['total'] or 0)

        cancellation_report = list(
            Order.objects.filter(status=Order.Status.CANCELLED)
            .annotate(month=TruncMonth('cancelled_at'))
            .values('month')
            .annotate(count=Count('id'))
            .order_by('-month')[:12]
        )
        for item in cancellation_report:
            if item['month']:
                item['month'] = item['month'].strftime('%Y-%m')

        order_trends = list(
            Order.objects.filter(created_at__gte=now - timedelta(days=30))
            .annotate(day=TruncDate('created_at'))
            .values('day')
            .annotate(count=Count('id'))
            .order_by('day')
        )
        for item in order_trends:
            if item['day']:
                item['day'] = str(item['day'])

        return Response({
            'orders_by_service': orders_by_service,
            'top_customers': top_customers,
            'repeat_customers': repeat_customers,
            'yearly_revenue': yearly_revenue,
            'cancellation_report': cancellation_report,
            'order_trends': order_trends,
        })
