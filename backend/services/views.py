from rest_framework import generics
from rest_framework.permissions import AllowAny

from rinse_rise.permissions import IsAdminUser
from .models import BusinessSettings, ClothCategory, PromoCode, Service
from .serializers import (
    BusinessSettingsSerializer,
    ClothCategorySerializer,
    PromoCodeSerializer,
    ServiceSerializer,
)


class ServiceListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ServiceSerializer
    queryset = Service.objects.filter(is_active=True)


class ServiceAdminView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = ServiceSerializer
    queryset = Service.objects.all()


class ServiceDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = ServiceSerializer
    queryset = Service.objects.all()


class ClothCategoryListView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = ClothCategorySerializer
    queryset = ClothCategory.objects.filter(is_active=True)


class BusinessSettingsView(generics.RetrieveUpdateAPIView):
    serializer_class = BusinessSettingsSerializer

    def get_object(self):
        return BusinessSettings.get_settings()

    def get_permissions(self):
        if self.request.method == 'GET':
            return [AllowAny()]
        return [IsAdminUser()]


class PromoCodeListView(generics.ListCreateAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = PromoCodeSerializer
    queryset = PromoCode.objects.all()


class PromoCodeDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = PromoCodeSerializer
    queryset = PromoCode.objects.all()
