import uuid

from django.db import models

from identity.models import User
from temples.models import Temple


class NotificationTemplate(models.Model):
    CHANNEL_CHOICES = [
        ('SMS', 'SMS'),
        ('WHATSAPP', 'WhatsApp'),
        ('EMAIL', 'Email'),
        ('PUSH', 'Push'),
    ]
    KEY_CHOICES = [
        ('BOOKING_CONFIRMATION', 'Booking Confirmation'),
        ('REMINDER_24H', 'Reminder 24H'),
        ('THANK_YOU', 'Thank You'),
        ('DONATION_RECEIPT', 'Donation Receipt'),
        ('BOOKING_CANCELLED', 'Booking Cancelled'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    temple = models.ForeignKey(
        Temple,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='notification_templates',
    )
    channel = models.CharField(max_length=20, choices=CHANNEL_CHOICES)
    key = models.CharField(max_length=50, choices=KEY_CHOICES)
    language = models.CharField(max_length=10, default='en')
    subject = models.CharField(max_length=255, blank=True)
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notification_templates'
        unique_together = ('temple', 'channel', 'key', 'language')

    def __str__(self):
        return f'{self.key} ({self.channel})'


class Notification(models.Model):
    STATUS_CHOICES = [
        ('QUEUED', 'Queued'),
        ('SENT', 'Sent'),
        ('FAILED', 'Failed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    channel = models.CharField(max_length=20)
    template = models.ForeignKey(
        NotificationTemplate, on_delete=models.SET_NULL, null=True, blank=True
    )
    payload = models.JSONField(default=dict, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='QUEUED')
    error_message = models.TextField(blank=True)
    sent_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'notifications'

    def __str__(self):
        return f'Notification to {self.user} via {self.channel} - {self.status}'
