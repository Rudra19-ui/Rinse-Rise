from rest_framework import serializers

from .models import BusinessSettings, ClothCategory, PromoCode, Service


class ServiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Service
        fields = '__all__'


class ClothCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = ClothCategory
        fields = '__all__'


class BusinessSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = BusinessSettings
        fields = '__all__'


class PromoCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromoCode
        fields = '__all__'
