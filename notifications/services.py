import logging
import re
from datetime import timedelta

from django.utils import timezone

from .models import Notification, NotificationTemplate

logger = logging.getLogger(__name__)


class NotificationService:
    def __init__(self):
        self.channels = {
            'SMS': self._send_sms,
            'EMAIL': self._send_email,
            'WHATSAPP': self._send_whatsapp,
            'PUSH': self._send_push
        }

    def send(self, user, template_key, payload, temple_id=None):
        templates = NotificationTemplate.objects.filter(
            temple_id=temple_id,
            key=template_key
        )

        if not templates.exists():
            templates = NotificationTemplate.objects.filter(
                temple_id__isnull=True,
                key=template_key
            )

        if not templates.exists():
            logger.warning(f'No template found for key: {template_key}')
            return []

        notification_ids = []
        for template in templates:
            channel = template.channel
            if channel not in self.channels:
                continue

            rendered_body = self.render_template(template.body, payload)
            subject = self.render_template(template.subject, payload) if template.subject else ''

            notification = Notification.objects.create(
                user=user,
                channel=channel,
                template=template,
                payload=payload,
                status='QUEUED'
            )
            notification_ids.append(str(notification.id))

            channel_method = self.channels[channel]
            channel_method(user, subject, rendered_body)

            notification.status = 'SENT'
            notification.sent_at = timezone.now()
            notification.save(update_fields=['status', 'sent_at'])

        return notification_ids

    def send_booking_confirmation(self, booking):
        from bookings.models import Booking

        try:
            booking_obj = Booking.objects.select_related('temple', 'event_slot', 'seva').get(id=booking)
        except Booking.DoesNotExist:
            booking_obj = booking

        payload = {
            'booking_id': str(booking_obj.id),
            'seva_name': booking_obj.seva.name if booking_obj.seva else booking_obj.event_slot.event.name,
            'temple_name': booking_obj.temple.name,
            'event_date': booking_obj.event_slot.date.strftime('%Y-%m-%d'),
            'event_time': booking_obj.event_slot.start_time.strftime('%H:%M') if booking_obj.event_slot.start_time else '',
            'total_amount': str(booking_obj.total_amount),
        }

        return self.send(booking_obj.user, 'BOOKING_CONFIRMATION', payload, booking_obj.temple_id)

    def send_reminder(self, booking, hours_before):
        from bookings.models import Booking

        try:
            booking_obj = Booking.objects.select_related('temple', 'event_slot', 'seva').get(id=booking)
        except Booking.DoesNotExist:
            booking_obj = booking

        template_key = 'REMINDER_24H' if hours_before >= 24 else 'REMINDER_3H'

        payload = {
            'booking_id': str(booking_obj.id),
            'seva_name': booking_obj.seva.name if booking_obj.seva else booking_obj.event_slot.event.name,
            'temple_name': booking_obj.temple.name,
            'event_date': booking_obj.event_slot.date.strftime('%Y-%m-%d'),
            'event_time': booking_obj.event_slot.start_time.strftime('%H:%M') if booking_obj.event_slot.start_time else '',
            'hours_until': str(hours_before),
        }

        return self.send(booking_obj.user, template_key, payload, booking_obj.temple_id)

    def send_checkin_confirmation(self, checkin):
        from checkin.models import Checkin

        if not isinstance(checkin, Checkin):
            try:
                checkin_obj = Checkin.objects.select_related('checkin_point', 'booking_id').get(id=checkin)
            except Checkin.DoesNotExist:
                return []
        else:
            checkin_obj = checkin

        from bookings.models import Booking
        try:
            booking = Booking.objects.select_related('temple', 'seva').get(id=checkin_obj.booking_id)
        except Booking.DoesNotExist:
            return []

        payload = {
            'booking_id': str(booking.id),
            'seva_name': booking.seva.name if booking.seva else '',
            'temple_name': booking.temple.name,
            'checkin_point': checkin_obj.checkin_point.name,
            'scanned_at': checkin_obj.scanned_at.strftime('%Y-%m-%d %H:%M'),
        }

        return self.send(booking.user, 'CHECKIN_SUCCESS', payload, booking.temple_id)

    def send_payment_success(self, booking):
        from bookings.models import Booking

        try:
            booking_obj = Booking.objects.select_related('temple', 'event_slot', 'seva').get(id=booking)
        except Booking.DoesNotExist:
            booking_obj = booking

        payload = {
            'booking_id': str(booking_obj.id),
            'seva_name': booking_obj.seva.name if booking_obj.seva else booking_obj.event_slot.event.name,
            'temple_name': booking_obj.temple.name,
            'total_amount': str(booking_obj.total_amount),
            'payment_date': timezone.now().strftime('%Y-%m-%d'),
        }

        return self.send(booking_obj.user, 'PAYMENT_SUCCESS', payload, booking_obj.temple_id)

    def send_booking_cancelled(self, booking):
        from bookings.models import Booking

        try:
            booking_obj = Booking.objects.select_related('temple', 'event_slot', 'seva').get(id=booking)
        except Booking.DoesNotExist:
            booking_obj = booking

        payload = {
            'booking_id': str(booking_obj.id),
            'seva_name': booking_obj.seva.name if booking_obj.seva else booking_obj.event_slot.event.name,
            'temple_name': booking_obj.temple.name,
            'event_date': booking_obj.event_slot.date.strftime('%Y-%m-%d') if booking_obj.event_slot else '',
            'cancellation_date': timezone.now().strftime('%Y-%m-%d'),
        }

        return self.send(booking_obj.user, 'BOOKING_CANCELLED', payload, booking_obj.temple_id)

    def _send_sms(self, user, rendered_body):
        logger.info(f'[MOCK SMS] To: {user.phone_number if hasattr(user, "phone_number") else "N/A"} | Body: {rendered_body[:100]}...')

    def _send_email(self, user, subject, body):
        email = user.email if hasattr(user, 'email') else 'N/A'
        logger.info(f'[MOCK EMAIL] To: {email} | Subject: {subject}')

    def _send_whatsapp(self, user, body):
        logger.info(f'[MOCK WHATSAPP] To: {user.phone_number if hasattr(user, "phone_number") else "N/A"} | Body: {body[:100]}...')

    def _send_push(self, user, title, body):
        logger.info(f'[MOCK PUSH] To: {user.id} | Title: {title} | Body: {body[:100]}...')

    def render_template(self, template, payload):
        if not template:
            return ''

        rendered = template
        pattern = re.compile(r'\{\{(\w+)\}\}')

        def replace_match(match):
            key = match.group(1)
            return str(payload.get(key, match.group(0)))

        return pattern.sub(replace_match, template)