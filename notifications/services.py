import logging
import re
import importlib
from datetime import timedelta
from abc import ABC, abstractmethod
from typing import Dict, Any, List

from django.utils import timezone
from django.conf import settings
from django.utils.module_loading import import_string
from django.core.exceptions import ImproperlyConfigured

from .models import Notification, NotificationTemplate

logger = logging.getLogger(__name__)


# ==========================================
# 1. Base Abstract Interface (Immutable Context)
# ==========================================
class BaseNotificationProvider(ABC):
    """Abstract base class that enforces strict immutability for providers."""
    
    def __init__(self, options: Dict[str, Any]):
        # Store configuration immutably to prevent side-channel mutations
        self._options = dict(options)

    @property
    def options(self) -> Dict[str, Any]:
        return self._options

    @abstractmethod
    def send(self, recipient: str, subject: str, body: str, payload: Dict[str, Any] = None) -> bool:
        """Dispatches notification via provider.
        
        Args:
            recipient: Phone number, email address, or device push token
            subject: Header/Subject line of the message (if supported)
            body: Rendered template text body
            payload: Optional metadata dict for custom parameters
            
        Returns:
            bool: True if sent successfully, False otherwise
        """
        pass


# ==========================================
# 2. Dynamic Provider Registry
# ==========================================
class NotificationProviderRegistry:
    """Registry that dynamically loads and holds instances of pluggable providers."""

    def __init__(self):
        self._providers: Dict[str, BaseNotificationProvider] = {}
        self._initialize_providers()

    def _initialize_providers(self):
        config = getattr(settings, 'NOTIFICATION_PROVIDERS', {})
        for channel, provider_cfg in config.items():
            backend_path = provider_cfg.get('BACKEND')
            options = provider_cfg.get('OPTIONS', {})

            if not backend_path:
                raise ImproperlyConfigured(f"No backend path specified for channel: {channel}")

            try:
                provider_class = import_string(backend_path)
                if not issubclass(provider_class, BaseNotificationProvider):
                    raise ImproperlyConfigured(
                        f"Provider {backend_path} must inherit from BaseNotificationProvider"
                    )
                self._providers[channel] = provider_class(options)
            except ImportError as e:
                raise ImproperlyConfigured(
                    f"Error loading notification provider '{backend_path}': {e}"
                )

    def get_provider(self, channel: str) -> BaseNotificationProvider:
        provider = self._providers.get(channel)
        if not provider:
            logger.warning(f"No provider configured for channel: {channel}. Falling back to Mock provider.")
            fallback_classes = {
                'SMS': 'notifications.providers.MockSMSProvider',
                'EMAIL': 'notifications.providers.MockEmailProvider',
                'WHATSAPP': 'notifications.providers.MockWhatsAppProvider',
                'PUSH': 'notifications.providers.MockPushProvider'
            }
            backend_path = fallback_classes.get(channel)
            if not backend_path:
                raise ImproperlyConfigured(f"No active provider or mock fallback for channel: {channel}")
            try:
                provider_class = import_string(backend_path)
                return provider_class({})
            except ImportError as e:
                raise ImproperlyConfigured(f"Failed to import fallback mock provider: {e}")
        return provider


class NotificationService:
    def __init__(self):
        self.registry = NotificationProviderRegistry()

    def _get_recipient_for_channel(self, user, channel: str) -> str:
        """Determines target routing criteria based on user properties."""
        if channel in ['SMS', 'WHATSAPP']:
            return getattr(user, 'phone', '') or ''
        if channel == 'EMAIL':
            return getattr(user, 'email', '') or ''
        if channel == 'PUSH':
            # Returns FCM token or User Device Identifier
            return getattr(user, 'fcm_token', '') or str(user.id)
        return ''

    def send(self, user, template_key, payload, temple_id=None, options=None):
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
            try:
                provider = self.registry.get_provider(channel)
            except ImproperlyConfigured as e:
                logger.error(f"Failed to fetch provider for channel {channel}: {e}")
                continue

            rendered_body = self.render_template(template.body, payload)
            subject = self.render_template(template.subject, payload) if template.subject else ''

            # Create standard record
            notification = Notification.objects.create(
                user=user,
                channel=channel,
                template=template,
                payload=payload,
                status='QUEUED'
            )
            notification_ids.append(str(notification.id))

            # Fetch destination address based on channel type
            recipient = self._get_recipient_for_channel(user, channel)
            if not recipient:
                logger.warning(f"No valid recipient address found for user {user.id} on channel {channel}")
                notification.status = 'FAILED'
                notification.save(update_fields=['status'])
                continue

            channel_options = None
            if options:
                if channel in options:
                    channel_options = options[channel]
                else:
                    channel_options = options
            
            # Dispatch via pluggable provider
            import inspect
            sig = inspect.signature(provider.send)
            send_kwargs = {
                'recipient': recipient,
                'subject': subject,
                'body': rendered_body,
                'payload': payload
            }
            if 'options' in sig.parameters or any(p.kind == inspect.Parameter.VAR_KEYWORD for p in sig.parameters.values()):
                send_kwargs['options'] = channel_options

            success = provider.send(**send_kwargs)

            if success:
                notification.status = 'SENT'
                notification.sent_at = timezone.now()
            else:
                notification.status = 'FAILED'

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
            'seva_name': self._booking_display_name(booking_obj),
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
            'seva_name': self._booking_display_name(booking_obj),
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
                checkin_obj = Checkin.objects.select_related('checkin_point').get(id=checkin)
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
            'seva_name': self._booking_display_name(booking_obj),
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
            'seva_name': self._booking_display_name(booking_obj),
            'temple_name': booking_obj.temple.name,
            'event_date': booking_obj.event_slot.date.strftime('%Y-%m-%d') if booking_obj.event_slot else '',
            'cancellation_date': timezone.now().strftime('%Y-%m-%d'),
        }

        return self.send(booking_obj.user, 'BOOKING_CANCELLED', payload, booking_obj.temple_id)

    def _send_sms(self, user, subject, body, options=None):
        logger.info(f'[MOCK SMS] To: {getattr(user, "phone", "N/A")} | Body: {body[:100]}... | Options: {options}')

    def _send_email(self, user, subject, body, options=None):
        email = getattr(user, 'email', 'N/A')
        logger.info(f'[MOCK EMAIL] To: {email} | Subject: {subject} | Options: {options}')

    def _send_whatsapp(self, user, subject, body, options=None):
        logger.info(f'[MOCK WHATSAPP] To: {getattr(user, "phone", "N/A")} | Body: {body[:100]}... | Options: {options}')

    def _send_push(self, user, title, body, options=None):
        logger.info(f'[MOCK PUSH] To: {user.id} | Title: {title} | Body: {body[:100]}... | Options: {options}')

    def render_template(self, template, payload):
        if not template:
            return ''

        rendered = template
        pattern = re.compile(r'\{\{(\w+)\}\}')

        def replace_match(match):
            key = match.group(1)
            return str(payload.get(key, match.group(0)))

        return pattern.sub(replace_match, template)

    @staticmethod
    def _booking_display_name(booking):
        if booking.seva:
            return booking.seva.name
        if booking.event_slot and booking.event_slot.event:
            return booking.event_slot.event.title
        return ''
