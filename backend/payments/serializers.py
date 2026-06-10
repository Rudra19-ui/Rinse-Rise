from rest_framework import serializers

from .models import Invoice, Payment


class PaymentSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(source='order.order_number', read_only=True)

    class Meta:
        model = Payment
        fields = [
            'id', 'payment_id', 'order_number', 'amount', 'method', 'status',
            'razorpay_order_id', 'paid_at', 'created_at',
        ]
        read_only_fields = ['payment_id', 'status', 'razorpay_order_id']


class RazorpayVerifySerializer(serializers.Serializer):
    payment_id = serializers.CharField()
    razorpay_payment_id = serializers.CharField()
    razorpay_signature = serializers.CharField()


class UPIPaymentSerializer(serializers.Serializer):
    order_number = serializers.CharField()
    upi_id = serializers.CharField()
