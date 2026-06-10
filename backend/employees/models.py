from django.conf import settings
from django.db import models


class Employee(models.Model):
    class EmployeeType(models.TextChoices):
        WORKER = 'worker', 'Laundry Worker'
        PICKUP_AGENT = 'pickup_agent', 'Pickup Agent'
        DELIVERY_AGENT = 'delivery_agent', 'Delivery Agent'
        MANAGER = 'manager', 'Manager'

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='employee_profile'
    )
    employee_type = models.CharField(max_length=20, choices=EmployeeType.choices)
    employee_id = models.CharField(max_length=20, unique=True)
    is_available = models.BooleanField(default=True)
    current_latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    current_longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    hire_date = models.DateField()
    salary = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.user.get_full_name()} ({self.get_employee_type_display()})'
