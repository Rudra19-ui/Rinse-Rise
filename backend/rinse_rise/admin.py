from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from accounts.models import Address, CustomerProfile, OTPVerification, User
from employees.models import Employee
from inventory.models import Inventory, InventoryTransaction
from notifications_app.models import Notification
from orders.models import DeliverySchedule, Order, OrderItem, OrderStatusHistory, PickupSchedule
from payments.models import Invoice, Payment
from reviews.models import Review
from services.models import BusinessSettings, ClothCategory, PromoCode, Service


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'phone', 'role', 'is_blocked', 'is_active']
    list_filter = ['role', 'is_blocked', 'is_active']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Rinse & Rise', {'fields': ('role', 'phone', 'is_blocked', 'fcm_token')}),
    )


@admin.register(CustomerProfile)
class CustomerProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'wallet_balance', 'loyalty_points', 'total_orders']


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ['customer', 'label', 'city', 'is_default']


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ['name', 'service_type', 'price_per_kg', 'is_active']


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ['order_number', 'customer', 'service', 'status', 'total_amount', 'created_at']
    list_filter = ['status', 'service']
    search_fields = ['order_number', 'customer__username']


admin.site.register(OrderItem)
admin.site.register(PickupSchedule)
admin.site.register(DeliverySchedule)
admin.site.register(OrderStatusHistory)
admin.site.register(Employee)
admin.site.register(Inventory)
admin.site.register(InventoryTransaction)
admin.site.register(Notification)
admin.site.register(Payment)
admin.site.register(Invoice)
admin.site.register(Review)
admin.site.register(ClothCategory)
admin.site.register(BusinessSettings)
admin.site.register(PromoCode)
admin.site.register(OTPVerification)
