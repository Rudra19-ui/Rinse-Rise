from decimal import Decimal

from django.db import transaction
from django.utils import timezone
from rest_framework import serializers

from accounts.serializers import AddressSerializer, UserSerializer
from employees.serializers import EmployeeSerializer
from services.models import BusinessSettings, ClothCategory, PromoCode, Service
from .models import DeliverySchedule, Order, OrderItem, OrderStatusHistory, PickupSchedule


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = [
            'id', 'name', 'slug', 'service_type', 'description', 'price_per_kg',
            'price_per_item', 'express_multiplier', 'estimated_hours', 'is_active', 'icon',
        ]


class ClothCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ClothCategory
        fields = ['id', 'name', 'slug', 'weight_kg', 'is_active']


class OrderItemSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'category', 'category_name', 'quantity', 'unit_price', 'total_price']


class PickupScheduleSerializer(serializers.ModelSerializer):
    class Meta:
        model = PickupSchedule
        fields = ['pickup_date', 'time_slot', 'notes', 'completed_at']


class DeliveryScheduleSerializer(serializers.ModelSerializer):
    class Meta:
        model = DeliverySchedule
        fields = ['delivery_date', 'time_slot', 'notes', 'completed_at']


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusHistory
        fields = ['status', 'note', 'created_at']


class OrderListSerializer(serializers.ModelSerializer):
    service_name = serializers.CharField(source='service.name', read_only=True)
    item_count = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'service_name', 'status', 'total_amount',
            'item_count', 'progress_percent', 'expected_delivery', 'created_at',
        ]

    def get_item_count(self, obj):
        return sum(item.quantity for item in obj.items.all())


class OrderDetailSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    service = ServiceSerializer(read_only=True)
    address = AddressSerializer(read_only=True)
    customer = UserSerializer(read_only=True)
    pickup_schedule = PickupScheduleSerializer(read_only=True)
    delivery_schedule = DeliveryScheduleSerializer(read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)
    pickup_agent = EmployeeSerializer(read_only=True)
    delivery_agent = EmployeeSerializer(read_only=True)
    has_review = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'customer', 'service', 'address', 'status',
            'special_instructions', 'subtotal', 'discount', 'tax', 'pickup_fee',
            'delivery_fee', 'total_amount', 'items', 'pickup_schedule',
            'delivery_schedule', 'status_history', 'pickup_agent', 'delivery_agent',
            'expected_delivery', 'progress_percent', 'is_express', 'has_review',
            'created_at', 'updated_at',
        ]

    def get_has_review(self, obj):
        return hasattr(obj, 'review')


class OrderItemCreateSerializer(serializers.Serializer):
    category_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)


class OrderCreateSerializer(serializers.Serializer):
    service_id = serializers.IntegerField()
    address_id = serializers.IntegerField()
    items = OrderItemCreateSerializer(many=True)
    pickup_date = serializers.DateField()
    pickup_time_slot = serializers.ChoiceField(choices=PickupSchedule.TimeSlot.choices)
    special_instructions = serializers.CharField(required=False, allow_blank=True, default='')
    promo_code = serializers.CharField(required=False, allow_blank=True, default='')
    payment_method = serializers.ChoiceField(
        choices=['cash', 'upi', 'razorpay', 'wallet'], default='cash'
    )
    is_express = serializers.BooleanField(default=False)

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError('At least one item is required.')
        return value

    def validate(self, data):
        user = self.context['request'].user
        try:
            data['service'] = Service.objects.get(pk=data['service_id'], is_active=True)
        except Service.DoesNotExist:
            raise serializers.ValidationError({'service_id': 'Invalid service.'})
        try:
            data['address'] = user.addresses.get(pk=data['address_id'])
        except Exception:
            raise serializers.ValidationError({'address_id': 'Invalid address.'})
        if data.get('promo_code'):
            promo = PromoCode.objects.filter(code=data['promo_code'].upper()).first()
            if not promo or not promo.is_valid():
                raise serializers.ValidationError({'promo_code': 'Invalid or expired promo code.'})
            data['promo'] = promo
        return data

    @transaction.atomic
    def create(self, validated_data):
        user = self.context['request'].user
        service = validated_data['service']
        address = validated_data['address']
        settings = BusinessSettings.get_settings()
        is_express = validated_data.get('is_express', False) or service.service_type == 'express'

        subtotal = Decimal('0')
        order = Order.objects.create(
            customer=user,
            service=service,
            address=address,
            special_instructions=validated_data.get('special_instructions', ''),
            promo_code=validated_data.get('promo'),
            is_express=is_express,
            pickup_fee=settings.pickup_fee,
            delivery_fee=settings.delivery_fee if subtotal < settings.free_delivery_threshold else Decimal('0'),
        )

        for item_data in validated_data['items']:
            category = ClothCategory.objects.get(pk=item_data['category_id'])
            unit_price = service.price_per_item or service.price_per_kg
            if is_express:
                unit_price *= service.express_multiplier
            OrderItem.objects.create(
                order=order,
                category=category,
                quantity=item_data['quantity'],
                unit_price=unit_price,
            )
            subtotal += unit_price * item_data['quantity']

        discount = Decimal('0')
        promo = validated_data.get('promo')
        if promo:
            if promo.discount_percent:
                discount = subtotal * promo.discount_percent / 100
            elif promo.discount_amount:
                discount = promo.discount_amount
            promo.used_count += 1
            promo.save(update_fields=['used_count'])

        delivery_fee = settings.delivery_fee
        if subtotal >= settings.free_delivery_threshold:
            delivery_fee = Decimal('0')

        taxable = subtotal - discount + settings.pickup_fee + delivery_fee
        tax = taxable * settings.tax_rate / 100
        total = taxable + tax

        order.subtotal = subtotal
        order.discount = discount
        order.tax = tax
        order.delivery_fee = delivery_fee
        order.total_amount = total
        from datetime import timedelta
        hours = 12 if is_express else service.estimated_hours
        order.expected_delivery = timezone.now() + timedelta(hours=hours)
        order.save()

        PickupSchedule.objects.create(
            order=order,
            pickup_date=validated_data['pickup_date'],
            time_slot=validated_data['pickup_time_slot'],
        )

        OrderStatusHistory.objects.create(
            order=order, status=Order.Status.PLACED, note='Order placed successfully'
        )

        from accounts.models import CustomerProfile
        profile, _ = CustomerProfile.objects.get_or_create(user=user)
        profile.total_orders += 1
        profile.save(update_fields=['total_orders'])

        from notifications_app.services import send_order_notification
        send_order_notification(order, 'Order placed successfully!')

        return order


class OrderStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Order.Status.choices)
    note = serializers.CharField(required=False, allow_blank=True, default='')


class AssignAgentSerializer(serializers.Serializer):
    agent_id = serializers.IntegerField()
    agent_type = serializers.ChoiceField(choices=['pickup', 'delivery'])
