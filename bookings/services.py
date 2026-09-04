import base64
import io
import uuid
from datetime import timedelta

import qrcode
from django.db import models, transaction
from django.utils import timezone

from inventory.models import EventSlot, SlotHold


class SlotSoldOut(Exception):
    pass


class HoldExpired(Exception):
    pass


class BookingStateError(Exception):
    pass


class GuestBookingNotPermitted(Exception):
    pass


class CancelWindowPassed(Exception):
    pass


class BookingService:
    HOLD_DURATION_MINUTES = 10

    @classmethod
    def create_slot_hold(cls, user, slot_id, quantity=1):
        with transaction.atomic():
            slot = EventSlot.objects.select_for_update().get(id=slot_id)

            if slot.available_capacity < quantity:
                raise SlotSoldOut(
                    f'Only {slot.available_capacity} spots available, requested {quantity}'
                )

            slot.capacity_held += quantity
            slot.save(update_fields=['capacity_held', 'updated_at'])

            hold_token = uuid.uuid4().hex
            expires_at = timezone.now() + timedelta(minutes=cls.HOLD_DURATION_MINUTES)

            hold = SlotHold.objects.create(
                event_slot=slot,
                user=user,
                quantity=quantity,
                hold_token=hold_token,
                expires_at=expires_at,
            )

            return hold

    @classmethod
    def confirm_booking(cls, user, hold_token, attendees, source_channel='APP', guest_phone=None):
        with transaction.atomic():
            hold = SlotHold.objects.select_for_update().filter(
                hold_token=hold_token,
                status='ACTIVE'
            ).first()

            if not hold:
                raise HoldExpired('Hold not found or already used')

            if hold.expires_at < timezone.now():
                hold.status = 'EXPIRED'
                hold.save(update_fields=['status'])
                EventSlot.objects.filter(id=hold.event_slot_id).update(
                    capacity_held=models.F('capacity_held') - hold.quantity
                )
                raise HoldExpired('Hold has expired')

            slot = EventSlot.objects.select_for_update().get(id=hold.event_slot_id)

            if guest_phone:
                if source_channel not in ('COUNTER', 'KIOSK'):
                    raise GuestBookingNotPermitted(
                        'Guest bookings are only permitted for COUNTER or KIOSK channels.'
                    )
                from temples.models import TempleAdmin
                is_counter_staff = user.is_superuser or TempleAdmin.objects.filter(
                    user=user, temple=slot.event.temple
                ).exists()
                if not is_counter_staff:
                    raise GuestBookingNotPermitted(
                        'Only temple staff may create a guest booking for this temple.'
                    )

            slot.capacity_held -= hold.quantity
            slot.capacity_reserved += hold.quantity
            slot.save(update_fields=['capacity_held', 'capacity_reserved', 'updated_at'])

            hold.status = 'CONSUMED'
            hold.save(update_fields=['status'])

            from bookings.models import Booking, BookingAttendee
            from payments.models import Payment

            total_amount = cls._calculate_total(slot, hold.quantity)
            booking_user = None if guest_phone else user

            booking = Booking.objects.create(
                user=booking_user,
                guest_phone=guest_phone or None,
                temple=slot.event.temple,
                event_slot=slot,
                seva=slot.seva,
                source_channel=source_channel,
                status='CONFIRMED',
                total_amount=total_amount,
            )

            for attendee_data in attendees:
                BookingAttendee.objects.create(booking=booking, **attendee_data)

            Payment.objects.create(
                booking_id=booking.id,
                user=booking_user,
                temple=slot.event.temple,
                gateway='razorpay',
                amount=total_amount,
                status='PENDING',
            )

            # Guest bookings have no account to notify yet; skip until claimed.
            if booking_user is not None:
                # Trigger Notification (NT-02: Booking Confirmation Pattern)
                try:
                    from notifications.services import NotificationService
                    ns = NotificationService()
                    ns.send(
                        user=booking_user,
                        template_key='BOOKING_CONFIRMATION',
                        payload={
                            'booking_id': str(booking.id),
                            'event': slot.event.title,
                            'amount': float(total_amount)
                        },
                        temple_id=slot.event.temple_id
                    )
                except Exception as e:
                    import logging
                    logging.error(f"Failed to queue BOOKING_CONFIRMATION notification: {e}")

            return booking

    @classmethod
    def _calculate_total(cls, slot, quantity):
        from decimal import Decimal
        from catalog.models import EventSeva

        base_price = Decimal('0.00')

        if slot.seva:
            event_seva = EventSeva.objects.filter(
                event=slot.event, seva=slot.seva
            ).first()
            if event_seva and event_seva.price_override:
                base_price = event_seva.price_override
            elif slot.seva.default_price:
                base_price = slot.seva.default_price
        return base_price * quantity

    @classmethod
    def cancel_booking(cls, booking_id, user):
        from bookings.models import Booking, BookingAuditLog
        from bookings.models import Booking

        with transaction.atomic():
            booking = Booking.objects.select_for_update().filter(
                id=booking_id,
                user=user
            ).first()

            if not booking:
                raise BookingStateError('Booking not found')

            if booking.status == 'CANCELLED':
                raise BookingStateError('Booking is already cancelled')

            if booking.status not in ('INITIATED', 'PENDING_PAYMENT', 'CONFIRMED'):
                raise BookingStateError(
                    f'Cannot cancel booking with status {booking.status}'
                )

            slot = EventSlot.objects.select_for_update().get(id=booking.event_slot_id)

            attendee_count = booking.attendees.count() or 1
            slot.capacity_reserved = max(0, slot.capacity_reserved - attendee_count)
            slot.save(update_fields=['capacity_reserved', 'updated_at'])

            booking.status = 'CANCELLED'
            booking.save(update_fields=['status', 'updated_at'])

            BookingAuditLog.objects.create(
                booking=booking,
                action='STATUS_CHANGE',
                performed_by=str(user.id),
                metadata={'new_status': 'CANCELLED'},
            )

            # Trigger Notification (NT-02: Booking Cancellation Pattern)
            try:
                from notifications.services import NotificationService
                ns = NotificationService()
                ns.send(
                    user=user,
                    template_key='BOOKING_CANCELLED',
                    payload={
                        'booking_id': str(booking.id),
                        'event': slot.event.title,
                    },
                    temple_id=slot.event.temple_id
                )
            except Exception as e:
                import logging
                logging.error(f"Failed to queue BOOKING_CANCELLED notification: {e}")

            return booking

    @classmethod
    def generate_qr_code(cls, booking):
        qr_data = f'BOOKING:{booking.id}:{booking.user_id}'

        qr = qrcode.QRCode(version=1, box_size=10, border=4)
        qr.add_data(qr_data)
        qr.make(fit=True)

        img = qr.make_image(fill_color='black', back_color='white')

        buffer = io.BytesIO()
        img.save(buffer, format='PNG')
        buffer.seek(0)

        return base64.b64encode(buffer.getvalue()).decode('utf-8')

    @classmethod
    def get_user_bookings(cls, user, status=None):
        from bookings.models import Booking
        queryset = Booking.objects.filter(user=user).select_related(
            'temple', 'event_slot', 'seva'
        ).prefetch_related('attendees')

        if status:
            queryset = queryset.filter(status=status)

        return queryset
