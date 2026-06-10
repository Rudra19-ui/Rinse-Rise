from django.db import transaction
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from rinse_rise.permissions import IsAdminUser
from notifications_app.services import create_notification
from .models import Inventory, InventoryTransaction
from .serializers import InventorySerializer, InventoryTransactionSerializer, StockUpdateSerializer


class InventoryListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = InventorySerializer
    queryset = Inventory.objects.all()
    filterset_fields = ['item_type', 'is_active']


class InventoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = InventorySerializer
    queryset = Inventory.objects.all()


class StockUpdateView(APIView):
    permission_classes = [IsAdminUser]

    @transaction.atomic
    def post(self, request, pk):
        inventory = Inventory.objects.filter(pk=pk).first()
        if not inventory:
            return Response({'error': 'Item not found.'}, status=status.HTTP_404_NOT_FOUND)
        serializer = StockUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        prev_qty = inventory.quantity
        qty = serializer.validated_data['quantity']
        tx_type = serializer.validated_data['transaction_type']
        if tx_type == InventoryTransaction.TransactionType.IN:
            new_qty = prev_qty + qty
        elif tx_type == InventoryTransaction.TransactionType.OUT:
            new_qty = prev_qty - qty
            if new_qty < 0:
                return Response({'error': 'Insufficient stock.'}, status=status.HTTP_400_BAD_REQUEST)
        else:
            new_qty = qty
        inventory.quantity = new_qty
        inventory.save()
        InventoryTransaction.objects.create(
            inventory=inventory,
            transaction_type=tx_type,
            quantity=qty,
            previous_quantity=prev_qty,
            new_quantity=new_qty,
            note=serializer.validated_data.get('note', ''),
            performed_by=request.user,
        )
        if inventory.is_low_stock:
            create_notification(
                recipient=None,
                notification_type='system',
                title='Low Stock Alert',
                message=f'{inventory.name} is running low ({inventory.quantity} {inventory.unit} remaining).',
                is_broadcast=True,
            )
        return Response(InventorySerializer(inventory).data)


class LowStockAlertView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = InventorySerializer

    def get_queryset(self):
        return [item for item in Inventory.objects.filter(is_active=True) if item.is_low_stock]


class InventoryTransactionListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = InventoryTransactionSerializer

    def get_queryset(self):
        qs = InventoryTransaction.objects.select_related('inventory')
        inventory_id = self.request.query_params.get('inventory_id')
        if inventory_id:
            qs = qs.filter(inventory_id=inventory_id)
        return qs
