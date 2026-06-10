import uuid
from django.conf import settings
from django.db import models
from services.models import Service, ClothCategory, PromoCode


class Order(models.Model):
    class Status(models.TextChoices):
        PLACED = 'placed', 'Placed'
        PICKUP_ASSIGNED = 'pickup_assigned', 'Pickup Assigned'
        PICKED_UP = 'picked_up', 'Picked Up'
        WASHING = 'washing', 'Washing'
        DRY_CLEANING = 'dry_cleaning', 'Dry Cleaning'
        IRONING = 'ironing', 'Ironing'
        QUALITY_CHECK = 'quality_check', 'Quality Check'
        READY_FOR_DELIVERY = 'ready_for_delivery', 'Ready for Delivery'
        OUT_FOR_DELIVERY = 'out_for_delivery', 'Out for Delivery'
        DELIVERED = 'delivered', 'Delivered'
        CANCELLED = 'cancelled', 'Cancelled'

    STATUS_FLOW = [
        Status.PLACED,
        Status.PICKUP_ASSIGNED,
        Status.PICKED_UP,
        Status.WASHING,
        Status.DRY_CLEANING,
        Status.IRONING,
        Status.QUALITY_CHECK,
        Status.READY_FOR_DELIVERY,
        Status.OUT_FOR_DELIVERY,
        Status.DELIVERED,
    ]

    order_number = models.CharField(max_length=20, unique=True, editable=False)
    customer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders'
    )
    service = models.ForeignKey(Service, on_delete=models.PROTECT, related_name='orders')
    address = models.ForeignKey('accounts.Address', on_delete=models.PROTECT, related_name='orders')
    status = models.CharField(max_length=30, choices=Status.choices, default=Status.PLACED)
    special_instructions = models.TextField(blank=True, default='')
    promo_code = models.ForeignKey(
        PromoCode, on_delete=models.SET_NULL, null=True, blank=True, related_name='orders'
    )
    subtotal = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    discount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    pickup_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    delivery_fee = models.DecimalField(max_digits=8, decimal_places=2, default=0)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    pickup_agent = models.ForeignKey(
        'employees.Employee', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='pickup_orders'
    )
    delivery_agent = models.ForeignKey(
        'employees.Employee', on_delete=models.SET_NULL, null=True, blank=True,
        related_name='delivery_orders'
    )
    expected_delivery = models.DateTimeField(null=True, blank=True)
    cancelled_at = models.DateTimeField(null=True, blank=True)
    cancellation_reason = models.TextField(blank=True, default='')
    is_express = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        if not self.order_number:
            self.order_number = f'ORD{uuid.uuid4().hex[:8].upper()}'
        super().save(*args, **kwargs)

    @property
    def progress_percent(self):
        if self.status == self.Status.CANCELLED:
            return 0
        try:
            idx = self.STATUS_FLOW.index(self.status)
            return int((idx + 1) / len(self.STATUS_FLOW) * 100)
        except ValueError:
            return 0

    def __str__(self):
        return self.order_number


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    category = models.ForeignKey(
        ClothCategory, on_delete=models.PROTECT, related_name='order_items'
    )
    quantity = models.PositiveIntegerField(default=1)
    unit_price = models.DecimalField(max_digits=8, decimal_places=2)
    total_price = models.DecimalField(max_digits=10, decimal_places=2)

    def save(self, *args, **kwargs):
        self.total_price = self.unit_price * self.quantity
        super().save(*args, **kwargs)

    def __str__(self):
        return f'{self.category.name} x{self.quantity}'


class PickupSchedule(models.Model):
    class TimeSlot(models.TextChoices):
        MORNING = '10:00-12:00', '10:00 AM - 12:00 PM'
        AFTERNOON = '12:00-14:00', '12:00 PM - 2:00 PM'
        EVENING = '14:00-16:00', '2:00 PM - 4:00 PM'
        NIGHT = '16:00-18:00', '4:00 PM - 6:00 PM'

    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='pickup_schedule')
    pickup_date = models.DateField()
    time_slot = models.CharField(max_length=20, choices=TimeSlot.choices)
    notes = models.TextField(blank=True, default='')
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Pickup {self.order.order_number} - {self.pickup_date}'


class DeliverySchedule(models.Model):
    order = models.OneToOneField(Order, on_delete=models.CASCADE, related_name='delivery_schedule')
    delivery_date = models.DateField()
    time_slot = models.CharField(max_length=20, choices=PickupSchedule.TimeSlot.choices)
    notes = models.TextField(blank=True, default='')
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'Delivery {self.order.order_number} - {self.delivery_date}'


class OrderStatusHistory(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='status_history')
    status = models.CharField(max_length=30, choices=Order.Status.choices)
    note = models.TextField(blank=True, default='')
    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']
        verbose_name_plural = 'order status histories'

    def __str__(self):
        return f'{self.order.order_number} - {self.status}'
