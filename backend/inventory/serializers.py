from rest_framework import serializers

from .models import Inventory, InventoryTransaction


class InventorySerializer(serializers.ModelSerializer):
    is_low_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = Inventory
        fields = [
            'id', 'name', 'item_type', 'sku', 'quantity', 'unit',
            'low_stock_threshold', 'unit_cost', 'supplier', 'is_active',
            'is_low_stock', 'created_at',
        ]


class InventoryTransactionSerializer(serializers.ModelSerializer):
    inventory_name = serializers.CharField(source='inventory.name', read_only=True)

    class Meta:
        model = InventoryTransaction
        fields = [
            'id', 'inventory', 'inventory_name', 'transaction_type', 'quantity',
            'previous_quantity', 'new_quantity', 'note', 'created_at',
        ]
        read_only_fields = ['previous_quantity', 'new_quantity']


class StockUpdateSerializer(serializers.Serializer):
    quantity = serializers.DecimalField(max_digits=10, decimal_places=2)
    transaction_type = serializers.ChoiceField(choices=InventoryTransaction.TransactionType.choices)
    note = serializers.CharField(required=False, allow_blank=True, default='')
