import uuid
from datetime import timedelta

from django.db import transaction
from django.utils import timezone

from bookings.models import Booking
from .models import Donation, Payment


class PaymentService:
    @staticmethod
    def initiate_payment(booking) -> dict:
        order_id = f'ORD_{uuid.uuid4().hex[:12].upper()}'
        expires_at = timezone.now() + timedelta(minutes=15)

        payment = Payment.objects.create(
            booking_id=booking.id,
            user=booking.user,
            temple=booking.temple,
            gateway='razorpay',
            gateway_order_id=order_id,
            amount=booking.total_amount,
            currency=booking.currency,
            status='PENDING',
        )

        payment_url = f'/payments/mock/?order_id={order_id}&payment_id={payment.id}'

        return {
            'payment_id': payment.id,
            'payment_url': payment_url,
            'gateway_order_id': order_id,
            'amount': payment.amount,
            'currency': payment.currency,
            'expires_at': expires_at,
        }

    @staticmethod
    @transaction.atomic
    def process_mock_payment(order_id: str, status: str, payment_id: str = None) -> dict:
        payment = Payment.objects.select_for_update().filter(
            gateway_order_id=order_id
        ).first()

        if not payment:
            return {'success': False, 'error': 'Payment not found'}

        if status == 'SUCCESS':
            payment.status = 'SUCCESS'
            payment.gateway_payment_id = payment_id or uuid.uuid4().hex
            payment.paid_at = timezone.now()
            payment.save()

            Booking.objects.filter(id=payment.booking_id).update(status='CONFIRMED')

            return {
                'success': True,
                'payment_id': str(payment.id),
                'booking_id': str(payment.booking_id),
                'status': 'SUCCESS',
            }
        else:
            payment.status = 'FAILED'
            payment.error_code = 'PAYMENT_FAILED'
            payment.error_message = 'Mock payment failed'
            payment.save()

            return {
                'success': False,
                'payment_id': str(payment.id),
                'status': 'FAILED',
                'error': 'Payment failed',
            }

    @staticmethod
    def get_payment_status(booking_id: str) -> dict:
        payment = Payment.objects.filter(booking_id=booking_id).first()

        if not payment:
            return {'found': False}

        return {
            'found': True,
            'payment_id': str(payment.id),
            'status': payment.status,
            'amount': str(payment.amount),
            'currency': payment.currency,
            'gateway': payment.gateway,
            'gateway_order_id': payment.gateway_order_id,
            'paid_at': payment.paid_at,
        }

    @staticmethod
    def initiate_donation_payment(donation) -> dict:
        order_id = f'DON_{uuid.uuid4().hex[:12].upper()}'
        expires_at = timezone.now() + timedelta(minutes=15)

        payment = Payment.objects.create(
            donation=donation,
            user=donation.user,
            temple=donation.temple,
            gateway='razorpay',
            gateway_order_id=order_id,
            amount=donation.amount,
            currency=donation.currency,
            status='PENDING',
        )

        payment_url = f'/payments/mock/?order_id={order_id}&payment_id={payment.id}&type=donation'

        return {
            'payment_id': payment.id,
            'payment_url': payment_url,
            'gateway_order_id': order_id,
            'amount': payment.amount,
            'currency': payment.currency,
            'expires_at': expires_at,
        }
