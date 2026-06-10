import io
import os

import razorpay
from django.conf import settings
from django.utils import timezone
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas

from services.models import BusinessSettings
from .models import Invoice, Payment


def get_razorpay_client():
    if settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET:
        return razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
    return None


def create_payment_for_order(order, method='cash'):
    payment = Payment.objects.create(
        order=order,
        customer=order.customer,
        amount=order.total_amount,
        method=method,
        status=Payment.PaymentStatus.PENDING if method == 'razorpay' else Payment.PaymentStatus.COMPLETED,
        paid_at=timezone.now() if method != 'razorpay' else None,
    )
    if method != 'razorpay':
        generate_invoice(payment)
    return payment


def create_razorpay_order(payment):
    client = get_razorpay_client()
    if not client:
        return None
    razorpay_order = client.order.create({
        'amount': int(payment.amount * 100),
        'currency': 'INR',
        'receipt': payment.payment_id,
    })
    payment.razorpay_order_id = razorpay_order['id']
    payment.save(update_fields=['razorpay_order_id'])
    return razorpay_order


def verify_razorpay_payment(payment, razorpay_payment_id, razorpay_signature):
    client = get_razorpay_client()
    if not client:
        return False
    try:
        client.utility.verify_payment_signature({
            'razorpay_order_id': payment.razorpay_order_id,
            'razorpay_payment_id': razorpay_payment_id,
            'razorpay_signature': razorpay_signature,
        })
        payment.razorpay_payment_id = razorpay_payment_id
        payment.razorpay_signature = razorpay_signature
        payment.status = Payment.PaymentStatus.COMPLETED
        payment.paid_at = timezone.now()
        payment.save()
        generate_invoice(payment)
        return True
    except Exception:
        payment.status = Payment.PaymentStatus.FAILED
        payment.save()
        return False


def generate_invoice(payment):
    if hasattr(payment, 'invoice'):
        return payment.invoice
    invoice = Invoice.objects.create(order=payment.order, payment=payment)
    buffer = io.BytesIO()
    p = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    business = BusinessSettings.get_settings()
    order = payment.order

    p.setFont('Helvetica-Bold', 18)
    p.drawString(1 * inch, height - 1 * inch, business.business_name)
    p.setFont('Helvetica', 10)
    p.drawString(1 * inch, height - 1.2 * inch, business.tagline)
    p.drawString(1 * inch, height - 1.5 * inch, f'Invoice: {invoice.invoice_number}')
    p.drawString(1 * inch, height - 1.7 * inch, f'Order: {order.order_number}')
    p.drawString(1 * inch, height - 1.9 * inch, f'Date: {invoice.issued_at.strftime("%Y-%m-%d")}')

    y = height - 2.5 * inch
    p.setFont('Helvetica-Bold', 12)
    p.drawString(1 * inch, y, 'Items')
    y -= 0.3 * inch
    p.setFont('Helvetica', 10)
    for item in order.items.all():
        p.drawString(1 * inch, y, f'{item.category.name} x{item.quantity}')
        p.drawString(5 * inch, y, f'Rs. {item.total_price}')
        y -= 0.25 * inch

    y -= 0.3 * inch
    p.drawString(1 * inch, y, f'Subtotal: Rs. {order.subtotal}')
    y -= 0.2 * inch
    p.drawString(1 * inch, y, f'Discount: Rs. {order.discount}')
    y -= 0.2 * inch
    p.drawString(1 * inch, y, f'Tax: Rs. {order.tax}')
    y -= 0.2 * inch
    p.setFont('Helvetica-Bold', 12)
    p.drawString(1 * inch, y, f'Total: Rs. {order.total_amount}')
    p.showPage()
    p.save()

    from django.core.files.base import ContentFile
    buffer.seek(0)
    invoice.pdf_file.save(f'{invoice.invoice_number}.pdf', ContentFile(buffer.read()))
    return invoice
