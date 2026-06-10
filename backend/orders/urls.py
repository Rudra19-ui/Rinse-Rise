from django.urls import path

from .views import (
    AssignAgentView,
    OrderCancelView,
    OrderDetailView,
    OrderListCreateView,
    OrderStatusUpdateView,
    OrderTrackingView,
)

urlpatterns = [
    path('', OrderListCreateView.as_view(), name='order_list'),
    path('<str:order_number>/', OrderDetailView.as_view(), name='order_detail'),
    path('<str:order_number>/cancel/', OrderCancelView.as_view(), name='order_cancel'),
    path('<str:order_number>/status/', OrderStatusUpdateView.as_view(), name='order_status'),
    path('<str:order_number>/assign-agent/', AssignAgentView.as_view(), name='assign_agent'),
    path('<str:order_number>/tracking/', OrderTrackingView.as_view(), name='order_tracking'),
]
