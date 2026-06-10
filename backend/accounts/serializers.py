import random
import string
import uuid
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import serializers

from .models import Address, CustomerProfile, OTPVerification

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    profile_photo = serializers.SerializerMethodField()
    wallet_balance = serializers.SerializerMethodField()
    loyalty_points = serializers.SerializerMethodField()
    referral_code = serializers.SerializerMethodField()
    total_orders = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'phone', 'role',
            'profile_photo', 'wallet_balance', 'loyalty_points', 'referral_code',
            'total_orders', 'is_blocked', 'date_joined',
        ]
        read_only_fields = ['id', 'role', 'date_joined', 'is_blocked']

    def get_profile_photo(self, obj):
        if hasattr(obj, 'profile') and obj.profile.profile_photo:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.profile.profile_photo.url)
            return obj.profile.profile_photo.url
        return None

    def get_wallet_balance(self, obj):
        if hasattr(obj, 'profile'):
            return str(obj.profile.wallet_balance)
        return '0.00'

    def get_loyalty_points(self, obj):
        if hasattr(obj, 'profile'):
            return obj.profile.loyalty_points
        return 0

    def get_referral_code(self, obj):
        if hasattr(obj, 'profile'):
            return obj.profile.referral_code
        return None

    def get_total_orders(self, obj):
        if hasattr(obj, 'profile'):
            return obj.profile.total_orders
        return 0


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    phone = serializers.CharField(max_length=15)
    referral_code = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            'username', 'email', 'password', 'password_confirm',
            'first_name', 'last_name', 'phone', 'referral_code',
        ]

    def validate_phone(self, value):
        phone = ''.join(c for c in value if c.isdigit())
        if len(phone) != 10:
            raise serializers.ValidationError('Enter a valid 10-digit phone number.')
        return phone

    def validate(self, data):
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError({'password_confirm': 'Passwords do not match.'})
        if User.objects.filter(phone=data['phone']).exists():
            raise serializers.ValidationError({'phone': 'Phone number already registered.'})
        if User.objects.filter(email__iexact=data['email']).exists():
            raise serializers.ValidationError({'email': 'Email already registered.'})
        if User.objects.filter(username__iexact=data['username']).exists():
            raise serializers.ValidationError({'username': 'Username already taken.'})
        return data

    def create(self, validated_data):
        validated_data.pop('password_confirm')
        referral_code = validated_data.pop('referral_code', '') or ''
        password = validated_data.pop('password')
        user = User(**validated_data, role=User.Role.CUSTOMER)
        user.set_password(password)
        user.save()
        referred_by = None
        if referral_code:
            referred_by = User.objects.filter(profile__referral_code=referral_code).first()
        CustomerProfile.objects.create(
            user=user,
            referral_code=''.join(random.choices(string.ascii_uppercase + string.digits, k=8)),
            referred_by=referred_by,
        )
        return user


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            'id', 'label', 'full_name', 'phone', 'address_line1', 'address_line2',
            'city', 'state', 'postal_code', 'country', 'latitude', 'longitude',
            'is_default', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']

    def create(self, validated_data):
        validated_data['customer'] = self.context['request'].user
        return super().create(validated_data)


class ProfileUpdateSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(required=False)
    last_name = serializers.CharField(required=False)
    email = serializers.EmailField(required=False)
    phone = serializers.CharField(required=False)
    profile_photo = serializers.ImageField(required=False)
    date_of_birth = serializers.DateField(required=False)

    class Meta:
        model = CustomerProfile
        fields = ['profile_photo', 'date_of_birth']

    def update(self, instance, validated_data):
        user = instance.user
        user_fields = ['first_name', 'last_name', 'email', 'phone']
        for field in user_fields:
            if field in self.initial_data:
                setattr(user, field, self.initial_data[field])
        user.save()
        return super().update(instance, validated_data)


class SendOTPSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=15)

    def validate_phone(self, value):
        if not value.isdigit() or len(value) != 10:
            raise serializers.ValidationError('Enter a valid 10-digit phone number.')
        return value


class VerifyOTPSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=15)
    otp = serializers.CharField(max_length=6)


class ForgotPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()


class ResetPasswordSerializer(serializers.Serializer):
    email = serializers.EmailField()
    otp = serializers.CharField(max_length=6)
    new_password = serializers.CharField(min_length=8)
    new_password_confirm = serializers.CharField(min_length=8)

    def validate(self, data):
        if data['new_password'] != data['new_password_confirm']:
            raise serializers.ValidationError({'new_password_confirm': 'Passwords do not match.'})
        return data


class FCMTokenSerializer(serializers.Serializer):
    fcm_token = serializers.CharField(max_length=512)


class CustomerDetailSerializer(UserSerializer):
    addresses = AddressSerializer(many=True, read_only=True, source='addresses.all')
    orders = serializers.SerializerMethodField()
    payments = serializers.SerializerMethodField()
    support_tickets = serializers.SerializerMethodField()

    class Meta(UserSerializer.Meta):
        fields = UserSerializer.Meta.fields + ['addresses', 'orders', 'payments', 'support_tickets']

    def get_orders(self, obj):
        from orders.serializers import OrderListSerializer
        orders = obj.orders.select_related('service').order_by('-created_at')[:20]
        return OrderListSerializer(orders, many=True, context=self.context).data

    def get_payments(self, obj):
        from payments.serializers import PaymentSerializer
        payments = obj.payments.select_related('order').order_by('-created_at')[:20]
        return PaymentSerializer(payments, many=True).data

    def get_support_tickets(self, obj):
        from support.serializers import SupportTicketSerializer
        tickets = obj.support_tickets.order_by('-created_at')[:10]
        return SupportTicketSerializer(tickets, many=True, context=self.context).data
