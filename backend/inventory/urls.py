from django.urls import path

from .views import (
    InventoryDetailView,
    InventoryListCreateView,
    InventoryTransactionListView,
    LowStockAlertView,
    StockUpdateView,
)

urlpatterns = [
    path('', InventoryListCreateView.as_view(), name='inventory_list'),
    path('low-stock/', LowStockAlertView.as_view(), name='low_stock'),
    path('transactions/', InventoryTransactionListView.as_view(), name='inventory_transactions'),
    path('<int:pk>/', InventoryDetailView.as_view(), name='inventory_detail'),
    path('<int:pk>/stock/', StockUpdateView.as_view(), name='stock_update'),
]
