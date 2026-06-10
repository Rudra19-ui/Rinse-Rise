from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .views import (
    AddressDetailView,
    AddressListCreateView,
    BlockCustomerView,
    CustomerDetailView,
    CustomerExportView,
    CustomerListView,
    FCMTokenView,
    ForgotPasswordView,
    LogoutView,
    ProfileView,
    RegisterView,
    ResetPasswordView,
    SendOTPView,
    VerifyOTPView,
)

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('otp/send/', SendOTPView.as_view(), name='send_otp'),
    path('otp/verify/', VerifyOTPView.as_view(), name='verify_otp'),
    path('password/forgot/', ForgotPasswordView.as_view(), name='forgot_password'),
    path('password/reset/', ResetPasswordView.as_view(), name='reset_password'),
    path('profile/', ProfileView.as_view(), name='profile'),
    path('addresses/', AddressListCreateView.as_view(), name='address_list'),
    path('addresses/<int:pk>/', AddressDetailView.as_view(), name='address_detail'),
    path('fcm-token/', FCMTokenView.as_view(), name='fcm_token'),
    path('customers/', CustomerListView.as_view(), name='customer_list'),
    path('customers/export/', CustomerExportView.as_view(), name='customer_export'),
    path('customers/<int:pk>/', CustomerDetailView.as_view(), name='customer_detail'),
    path('customers/<int:pk>/block/', BlockCustomerView.as_view(), name='block_customer'),
]
