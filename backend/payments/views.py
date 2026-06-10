from django.http import FileResponse
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from rinse_rise.permissions import IsAdminUser
from .models import Invoice, Payment
from .serializers import PaymentSerializer, RazorpayVerifySerializer, UPIPaymentSerializer
from .services import create_razorpay_order, verify_razorpay_payment


class PaymentListView(generics.ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = PaymentSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Payment.objects.select_related('order')
        if user.is_admin:
            return qs
        return qs.filter(customer=user)


class RazorpayCreateOrderView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        order_number = request.data.get('order_number')
        payment = Payment.objects.filter(
            order__order_number=order_number,
            customer=request.user,
            method=Payment.PaymentMethod.RAZORPAY,
        ).first()
        if not payment:
            return Response({'error': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)
        razorpay_order = create_razorpay_order(payment)
        if not razorpay_order:
            return Response({
                'error': 'Razorpay not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.',
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        from django.conf import settings
        return Response({
            'razorpay_order_id': razorpay_order['id'],
            'amount': razorpay_order['amount'],
            'currency': razorpay_order['currency'],
            'key_id': settings.RAZORPAY_KEY_ID,
            'payment_id': payment.payment_id,
        })


class RazorpayVerifyView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = RazorpayVerifySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payment = Payment.objects.filter(
            payment_id=serializer.validated_data['payment_id'],
            customer=request.user,
        ).first()
        if not payment:
            return Response({'error': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)
        success = verify_razorpay_payment(
            payment,
            serializer.validated_data['razorpay_payment_id'],
            serializer.validated_data['razorpay_signature'],
        )
        if success:
            return Response({'message': 'Payment verified.', 'status': 'completed'})
        return Response({'error': 'Payment verification failed.'}, status=status.HTTP_400_BAD_REQUEST)


class UPIPaymentView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = UPIPaymentSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payment = Payment.objects.filter(
            order__order_number=serializer.validated_data['order_number'],
            customer=request.user,
        ).first()
        if not payment:
            return Response({'error': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)
        payment.method = Payment.PaymentMethod.UPI
        payment.upi_id = serializer.validated_data['upi_id']
        payment.status = Payment.PaymentStatus.COMPLETED
        payment.paid_at = timezone.now()
        payment.save()
        from .services import generate_invoice
        generate_invoice(payment)
        return Response(PaymentSerializer(payment).data)


class InvoiceDownloadView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, order_number):
        user = request.user
        invoice = Invoice.objects.filter(order__order_number=order_number).select_related('order').first()
        if not invoice:
            return Response({'error': 'Invoice not found.'}, status=status.HTTP_404_NOT_FOUND)
        if not user.is_admin and invoice.order.customer != user:
            return Response({'error': 'Not authorized.'}, status=status.HTTP_403_FORBIDDEN)
        if not invoice.pdf_file:
            from .services import generate_invoice
            generate_invoice(invoice.payment)
            invoice.refresh_from_db()
        return FileResponse(invoice.pdf_file.open('rb'), as_attachment=True, filename=f'{invoice.invoice_number}.pdf')


class RefundPaymentView(APIView):
    permission_classes = [IsAdminUser]

    def post(self, request, payment_id):
        payment = Payment.objects.filter(payment_id=payment_id).select_related('order').first()
        if not payment:
            return Response({'error': 'Payment not found.'}, status=status.HTTP_404_NOT_FOUND)
        if payment.status != Payment.PaymentStatus.COMPLETED:
            return Response({'error': 'Only completed payments can be refunded.'}, status=status.HTTP_400_BAD_REQUEST)
        payment.status = Payment.PaymentStatus.REFUNDED
        payment.save(update_fields=['status', 'updated_at'])
        return Response(PaymentSerializer(payment).data)
