import csv
import random
from datetime import timedelta
from io import StringIO

from django.contrib.auth import get_user_model
from django.db.models import Q
from django.http import HttpResponse
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.utils.encoding import force_bytes
from django.utils.http import urlsafe_base64_encode
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from rinse_rise.permissions import IsAdminUser
from .models import Address, CustomerProfile, OTPVerification
from .serializers import (
    AddressSerializer,
    FCMTokenSerializer,
    ForgotPasswordSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    ResetPasswordSerializer,
    SendOTPSerializer,
    CustomerDetailSerializer,
    UserSerializer,
    VerifyOTPSerializer,
)

User = get_user_model()


def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


class RegisterView(generics.CreateAPIView):
    permission_classes = [AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        tokens = get_tokens_for_user(user)
        return Response({
            'user': UserSerializer(user, context={'request': request}).data,
            'tokens': tokens,
            'message': 'Registration successful.',
        }, status=status.HTTP_201_CREATED)


class SendOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = SendOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone = serializer.validated_data['phone']
        otp = str(random.randint(100000, 999999))
        OTPVerification.objects.filter(phone=phone, is_verified=False).delete()
        OTPVerification.objects.create(
            phone=phone,
            otp=otp,
            purpose='login',
            expires_at=timezone.now() + timedelta(minutes=10),
        )
        # In production, send via SMS gateway. For dev, return OTP in response when DEBUG.
        from django.conf import settings
        response_data = {'message': 'OTP sent successfully.', 'phone': phone}
        if settings.DEBUG:
            response_data['otp'] = otp
        return Response(response_data)


class VerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyOTPSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        phone = serializer.validated_data['phone']
        otp = serializer.validated_data['otp']
        otp_record = OTPVerification.objects.filter(
            phone=phone, otp=otp, is_verified=False,
            expires_at__gt=timezone.now(),
        ).first()
        if not otp_record:
            return Response({'error': 'Invalid or expired OTP.'}, status=status.HTTP_400_BAD_REQUEST)
        otp_record.is_verified = True
        otp_record.save()
        user, created = User.objects.get_or_create(
            phone=phone,
            defaults={
                'username': f'user_{phone}',
                'role': User.Role.CUSTOMER,
            },
        )
        if created:
            CustomerProfile.objects.create(
                user=user,
                referral_code=f'RR{phone[-4:]}{random.randint(1000, 9999)}',
            )
        if user.is_blocked:
            return Response({'error': 'Your account has been blocked.'}, status=status.HTTP_403_FORBIDDEN)
        tokens = get_tokens_for_user(user)
        return Response({
            'user': UserSerializer(user, context={'request': request}).data,
            'tokens': tokens,
            'is_new_user': created,
        })


class ProfileView(generics.RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = UserSerializer

    def get_object(self):
        return self.request.user

    def patch(self, request, *args, **kwargs):
        user = request.user
        profile, _ = CustomerProfile.objects.get_or_create(
            user=user,
            defaults={'referral_code': f'RR{random.randint(10000, 99999)}'},
        )
        profile_serializer = ProfileUpdateSerializer(profile, data=request.data, partial=True)
        profile_serializer.is_valid(raise_exception=True)
        profile_serializer.save()
        user.refresh_from_db()
        return Response(UserSerializer(user, context={'request': request}).data)


class AddressListCreateView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = AddressSerializer

    def get_queryset(self):
        return Address.objects.filter(customer=self.request.user)


class AddressDetailView(generics.RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = AddressSerializer

    def get_queryset(self):
        return Address.objects.filter(customer=self.request.user)


class ForgotPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ForgotPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        user = User.objects.filter(email=email).first()
        if not user:
            return Response({'message': 'If the email exists, a reset OTP has been sent.'})
        otp = str(random.randint(100000, 999999))
        OTPVerification.objects.filter(phone=email, purpose='reset').delete()
        OTPVerification.objects.create(
            phone=email,
            otp=otp,
            purpose='reset',
            expires_at=timezone.now() + timedelta(minutes=15),
        )
        send_mail(
            'Rinse & Rise - Password Reset OTP',
            f'Your password reset OTP is: {otp}. Valid for 15 minutes.',
            None,
            [email],
            fail_silently=True,
        )
        from django.conf import settings
        response_data = {'message': 'If the email exists, a reset OTP has been sent.'}
        if settings.DEBUG:
            response_data['otp'] = otp
        return Response(response_data)


class ResetPasswordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResetPasswordSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data['email']
        otp = serializer.validated_data['otp']
        otp_record = OTPVerification.objects.filter(
            phone=email, otp=otp, purpose='reset', is_verified=False,
            expires_at__gt=timezone.now(),
        ).first()
        if not otp_record:
            return Response({'error': 'Invalid or expired OTP.'}, status=status.HTTP_400_BAD_REQUEST)
        user = User.objects.filter(email=email).first()
        if not user:
            return Response({'error': 'User not found.'}, status=status.HTTP_404_NOT_FOUND)
        user.set_password(serializer.validated_data['new_password'])
        user.save()
        otp_record.is_verified = True
        otp_record.save()
        return Response({'message': 'Password reset successful.'})


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
        except Exception:
            pass
        request.user.fcm_token = ''
        request.user.save(update_fields=['fcm_token'])
        return Response({'message': 'Logged out successfully.'})


class FCMTokenView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = FCMTokenSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        request.user.fcm_token = serializer.validated_data['fcm_token']
        request.user.save(update_fields=['fcm_token'])
        return Response({'message': 'FCM token updated.'})


class CustomerListView(generics.ListAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = UserSerializer

    def get_queryset(self):
        qs = User.objects.filter(role=User.Role.CUSTOMER).select_related('profile')
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(
                Q(username__icontains=search)
                | Q(email__icontains=search)
                | Q(phone__icontains=search)
                | Q(first_name__icontains=search)
                | Q(last_name__icontains=search)
            )
        blocked = self.request.query_params.get('blocked')
        if blocked == 'true':
            qs = qs.filter(is_blocked=True)
        elif blocked == 'false':
            qs = qs.filter(is_blocked=False)
        return qs


class CustomerDetailView(generics.RetrieveAPIView):
    permission_classes = [IsAdminUser]
    serializer_class = CustomerDetailSerializer

    def get_queryset(self):
        return User.objects.filter(role=User.Role.CUSTOMER).select_related('profile').prefetch_related(
            'addresses', 'orders__service', 'payments__order', 'support_tickets'
        )


class CustomerExportView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        customers = User.objects.filter(role=User.Role.CUSTOMER).select_related('profile')
        buffer = StringIO()
        writer = csv.writer(buffer)
        writer.writerow([
            'ID', 'Username', 'Email', 'Phone', 'Name', 'Wallet', 'Loyalty Points',
            'Total Orders', 'Blocked', 'Joined',
        ])
        for c in customers:
            profile = getattr(c, 'profile', None)
            writer.writerow([
                c.id, c.username, c.email, c.phone or '',
                c.get_full_name(), profile.wallet_balance if profile else 0,
                profile.loyalty_points if profile else 0,
                profile.total_orders if profile else 0,
                c.is_blocked, c.date_joined.isoformat(),
            ])
        response = HttpResponse(buffer.getvalue(), content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="customers_export.csv"'
        return response


class BlockCustomerView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, pk):
        user = User.objects.filter(pk=pk, role=User.Role.CUSTOMER).first()
        if not user:
            return Response({'error': 'Customer not found.'}, status=status.HTTP_404_NOT_FOUND)
        user.is_blocked = not user.is_blocked
        user.save(update_fields=['is_blocked'])
        action = 'blocked' if user.is_blocked else 'unblocked'
        return Response({
            'message': f'Customer {action} successfully.',
            'is_blocked': user.is_blocked,
        })
