from django.urls import path

from .views import (
    InvoiceDownloadView,
    PaymentListView,
    RazorpayCreateOrderView,
    RazorpayVerifyView,
    RefundPaymentView,
    UPIPaymentView,
)

urlpatterns = [
    path('', PaymentListView.as_view(), name='payment_list'),
    path('razorpay/create/', RazorpayCreateOrderView.as_view(), name='razorpay_create'),
    path('razorpay/verify/', RazorpayVerifyView.as_view(), name='razorpay_verify'),
    path('upi/', UPIPaymentView.as_view(), name='upi_payment'),
    path('invoice/<str:order_number>/', InvoiceDownloadView.as_view(), name='invoice_download'),
    path('<str:payment_id>/refund/', RefundPaymentView.as_view(), name='payment_refund'),
]
