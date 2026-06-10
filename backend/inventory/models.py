from django.conf import settings
from django.db import models


class Inventory(models.Model):
    class ItemType(models.TextChoices):
        DETERGENT = 'detergent', 'Detergent'
        PACKAGING = 'packaging', 'Packaging'
        HANGERS = 'hangers', 'Hangers'
        CHEMICALS = 'chemicals', 'Chemicals'
        OTHER = 'other', 'Other'

    class Unit(models.TextChoices):
        KG = 'kg', 'Kilograms'
        LITERS = 'liters', 'Liters'
        PIECES = 'pieces', 'Pieces'
        BOXES = 'boxes', 'Boxes'

    name = models.CharField(max_length=200)
    item_type = models.CharField(max_length=20, choices=ItemType.choices)
    sku = models.CharField(max_length=50, unique=True)
    quantity = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    unit = models.CharField(max_length=20, choices=Unit.choices, default=Unit.PIECES)
    low_stock_threshold = models.DecimalField(max_digits=10, decimal_places=2, default=10)
    unit_cost = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    supplier = models.CharField(max_length=200, blank=True, default='')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = 'inventory items'
        ordering = ['name']

    @property
    def is_low_stock(self):
        return self.quantity <= self.low_stock_threshold

    def __str__(self):
        return f'{self.name} ({self.quantity} {self.unit})'


class InventoryTransaction(models.Model):
    class TransactionType(models.TextChoices):
        IN = 'in', 'Stock In'
        OUT = 'out', 'Stock Out'
        ADJUSTMENT = 'adjustment', 'Adjustment'

    inventory = models.ForeignKey(Inventory, on_delete=models.CASCADE, related_name='transactions')
    transaction_type = models.CharField(max_length=20, choices=TransactionType.choices)
    quantity = models.DecimalField(max_digits=10, decimal_places=2)
    previous_quantity = models.DecimalField(max_digits=10, decimal_places=2)
    new_quantity = models.DecimalField(max_digits=10, decimal_places=2)
    note = models.TextField(blank=True, default='')
    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.transaction_type} {self.quantity} - {self.inventory.name}'
