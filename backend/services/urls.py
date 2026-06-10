from django.urls import path

from .views import (
    BusinessSettingsView,
    ClothCategoryListView,
    PromoCodeDetailView,
    PromoCodeListView,
    ServiceAdminView,
    ServiceDetailView,
    ServiceListView,
)

urlpatterns = [
    path('', ServiceListView.as_view(), name='service_list'),
    path('admin/', ServiceAdminView.as_view(), name='service_admin'),
    path('admin/<int:pk>/', ServiceDetailView.as_view(), name='service_detail'),
    path('categories/', ClothCategoryListView.as_view(), name='cloth_categories'),
    path('settings/', BusinessSettingsView.as_view(), name='business_settings'),
    path('promo-codes/', PromoCodeListView.as_view(), name='promo_codes'),
    path('promo-codes/<int:pk>/', PromoCodeDetailView.as_view(), name='promo_code_detail'),
]
