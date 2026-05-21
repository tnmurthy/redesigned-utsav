from django.test import TestCase, override_settings
from django.core.exceptions import ImproperlyConfigured
from identity.models import User
from temples.models import Temple
from notifications.models import Notification, NotificationTemplate
from notifications.services import NotificationService, NotificationProviderRegistry, BaseNotificationProvider
from typing import Dict, Any

class DummyCustomProvider(BaseNotificationProvider):
    def send(self, recipient: str, subject: str, body: str, payload: Dict[str, Any] = None, options: Dict[str, Any] = None) -> bool:
        return True

class NotificationProviderTestCase(TestCase):
    def setUp(self):
        # Create a user with contact details
        self.user = User.objects.create_user(
            phone="+919876543210",
            email="testdevotee@example.com",
            password="testpassword"
        )
        # Create a dummy temple
        self.temple = Temple.objects.create(
            name="Test Temple",
            address_line1="123 Main St",
            city="Bangalore",
            state="Karnataka",
            latitude=12.9716,
            longitude=77.5946
        )
        # Create notification template
        self.template = NotificationTemplate.objects.create(
            channel="SMS",
            key="BOOKING_CONFIRMATION",
            subject="Booking Confirmed",
            body="Hello {{name}}, your booking for {{seva}} at {{temple}} is confirmed.",
            temple=self.temple
        )

    def test_provider_registry_loading(self):
        """Test that registry correctly loads providers from settings."""
        registry = NotificationProviderRegistry()
        sms_provider = registry.get_provider("SMS")
        self.assertIsNotNone(sms_provider)
        self.assertEqual(sms_provider.options, {})

    @override_settings(NOTIFICATION_PROVIDERS={
        'SMS': {
            'BACKEND': 'notifications.tests.DummyCustomProvider',
            'OPTIONS': {'api_key': 'secret_key'}
        }
    })
    def test_custom_provider_loading(self):
        """Test custom provider loading and options retrieval."""
        registry = NotificationProviderRegistry()
        sms_provider = registry.get_provider("SMS")
        self.assertIsInstance(sms_provider, DummyCustomProvider)
        self.assertEqual(sms_provider.options.get('api_key'), 'secret_key')

    def test_missing_provider_fallback(self):
        """Test fallback to mock provider when provider configuration is missing for a channel."""
        registry = NotificationProviderRegistry()
        # EMAIL is not in override_settings (or default to mock), it should fallback to MockEmailProvider
        email_provider = registry.get_provider("EMAIL")
        self.assertIsNotNone(email_provider)

    def test_notification_service_send(self):
        """Test sending a notification through the NotificationService."""
        service = NotificationService()
        payload = {
            'name': 'Devotee',
            'seva': 'Archana',
            'temple': 'Test Temple'
        }
        
        notification_ids = service.send(
            user=self.user,
            template_key="BOOKING_CONFIRMATION",
            payload=payload,
            temple_id=self.temple.id
        )
        
        self.assertEqual(len(notification_ids), 1)
        notification = Notification.objects.get(id=notification_ids[0])
        self.assertEqual(notification.status, 'SENT')
        self.assertEqual(notification.channel, 'SMS')

    def test_invalid_recipient_fails_cleanly(self):
        """Test that if recipient is empty, notification fails cleanly."""
        user_no_contact = User(phone=None, email=None)
        user_no_contact.save()
        
        service = NotificationService()
        payload = {
            'name': 'Devotee',
            'seva': 'Archana',
            'temple': 'Test Temple'
        }
        
        notification_ids = service.send(
            user=user_no_contact,
            template_key="BOOKING_CONFIRMATION",
            payload=payload,
            temple_id=self.temple.id
        )
        
        self.assertEqual(len(notification_ids), 1)
        notification = Notification.objects.get(id=notification_ids[0])
        self.assertEqual(notification.status, 'FAILED')

    @override_settings(NOTIFICATION_PROVIDERS={
        'SMS': {
            'BACKEND': 'notifications.tests.DummyCustomProvider',
            'OPTIONS': {'api_key': 'secret_key'}
        }
    })
    def test_option_overrides_propagation(self):
        """Test that options passed to send() are propagated to the provider's send method."""
        from unittest.mock import patch
        service = NotificationService()
        
        payload = {
            'name': 'Devotee',
            'seva': 'Archana',
            'temple': 'Test Temple'
        }
        
        with patch.object(DummyCustomProvider, 'send', return_value=True) as mock_send:
            service.send(
                user=self.user,
                template_key="BOOKING_CONFIRMATION",
                payload=payload,
                temple_id=self.temple.id,
                options={'SMS': {'custom_override': 'value'}}
            )
            
            mock_send.assert_called_once()
            called_kwargs = mock_send.call_args[1]
            self.assertEqual(called_kwargs.get('options'), {'custom_override': 'value'})

    @override_settings(NOTIFICATION_PROVIDERS={
        'SMS': {
            'BACKEND': 'notifications.tests.DummyCustomProvider',
            'OPTIONS': {'api_key': 'secret_key'}
        }
    })
    def test_flat_option_overrides_propagation(self):
        """Test that flat options dictionary is passed to provider if channel key is not present."""
        from unittest.mock import patch
        service = NotificationService()
        
        payload = {
            'name': 'Devotee',
            'seva': 'Archana',
            'temple': 'Test Temple'
        }
        
        with patch.object(DummyCustomProvider, 'send', return_value=True) as mock_send:
            service.send(
                user=self.user,
                template_key="BOOKING_CONFIRMATION",
                payload=payload,
                temple_id=self.temple.id,
                options={'api_key': 'overridden_key'}
            )
            
            mock_send.assert_called_once()
            called_kwargs = mock_send.call_args[1]
            self.assertEqual(called_kwargs.get('options'), {'api_key': 'overridden_key'})

    def test_template_rendering_success(self):
        """Test template rendering with variable replacement."""
        service = NotificationService()
        template_str = "Namaste {{name}}! Welcome to {{temple}}."
        payload = {'name': 'Sanjay', 'temple': 'Kailasa'}
        rendered = service.render_template(template_str, payload)
        self.assertEqual(rendered, "Namaste Sanjay! Welcome to Kailasa.")

    def test_template_rendering_missing_keys(self):
        """Test template rendering when some keys are missing from the payload."""
        service = NotificationService()
        template_str = "Namaste {{name}}! Welcome to {{temple}}."
        payload = {'name': 'Sanjay'}
        rendered = service.render_template(template_str, payload)
        self.assertEqual(rendered, "Namaste Sanjay! Welcome to {{temple}}.")

    def test_template_rendering_empty(self):
        """Test template rendering with an empty template."""
        service = NotificationService()
        rendered = service.render_template("", {'name': 'Sanjay'})
        self.assertEqual(rendered, "")

    def test_mock_dispatcher_calls(self):
        """Test that default mock providers are called with the correct args."""
        from unittest.mock import patch
        from notifications.providers import MockSMSProvider
        service = NotificationService()
        
        payload = {
            'name': 'Devotee',
            'seva': 'Archana',
            'temple': 'Test Temple'
        }
        
        with patch.object(MockSMSProvider, 'send', return_value=True) as mock_send:
            service.send(
                user=self.user,
                template_key="BOOKING_CONFIRMATION",
                payload=payload,
                temple_id=self.temple.id
            )
            
            mock_send.assert_called_once()
            args, kwargs = mock_send.call_args
            self.assertEqual(kwargs.get('recipient'), self.user.phone)
            self.assertEqual(kwargs.get('subject'), "Booking Confirmed")
            self.assertIn("Hello Devotee, your booking for Archana at Test Temple is confirmed.", kwargs.get('body'))

