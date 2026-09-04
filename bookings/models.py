import uuid

from django.db import models

from catalog.models import Seva
from identity.models import FamilyMember, User
from inventory.models import EventSlot
from temples.models import Temple


class Booking(models.Model):
    SOURCE_CHANNEL_CHOICES = [
        ('APP', 'App'),
        ('WEB', 'Web'),
        ('COUNTER', 'Counter'),
        ('KIOSK', 'Kiosk'),
        ('WHATSAPP', 'WhatsApp'),
    ]
    STATUS_CHOICES = [
        ('INITIATED', 'Initiated'),
        ('PENDING_PAYMENT', 'Pending Payment'),
        ('CONFIRMED', 'Confirmed'),
        ('CANCELLED', 'Cancelled'),
        ('EXPIRED', 'Expired'),
        ('FAILED', 'Failed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User, on_delete=models.PROTECT, null=True, blank=True, related_name='bookings'
    )
    # Set for guest bookings (e.g. made by counter staff for a walk-in devotee)
    # created without an account; cleared once claimed via phone/OTP verification.
    guest_phone = models.CharField(max_length=20, null=True, blank=True)
    claimed_at = models.DateTimeField(null=True, blank=True)
    temple = models.ForeignKey(Temple, on_delete=models.PROTECT, related_name='bookings')
    event_slot = models.ForeignKey(
        EventSlot, on_delete=models.PROTECT, related_name='bookings'
    )
    seva = models.ForeignKey(
        Seva, on_delete=models.PROTECT, null=True, blank=True, related_name='bookings'
    )
    source_channel = models.CharField(
        max_length=20, choices=SOURCE_CHANNEL_CHOICES, default='APP'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='INITIATED')
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='INR')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'bookings'
        ordering = ['-created_at']

    def __str__(self):
        return f'Booking {self.id} - {self.status}'


class BookingAttendee(models.Model):
    GENDER_CHOICES = [
        ('M', 'Male'),
        ('F', 'Female'),
        ('O', 'Other'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='attendees')
    family_member = models.ForeignKey(
        FamilyMember, on_delete=models.SET_NULL, null=True, blank=True
    )
    full_name = models.CharField(max_length=255)
    gothra = models.CharField(max_length=100, blank=True)
    nakshatra = models.CharField(max_length=100, blank=True)
    rashi = models.CharField(max_length=100, blank=True)
    age = models.PositiveIntegerField(null=True, blank=True)
    gender = models.CharField(max_length=1, choices=GENDER_CHOICES, blank=True)

    class Meta:
        db_table = 'booking_attendees'

    def __str__(self):
        return f'{self.full_name} for booking {self.booking_id}'


class BookingAuditLog(models.Model):
    ACTION_CHOICES = [
        ('STATUS_CHANGE', 'Status Change'),
        ('DETAILS_UPDATE', 'Details Update'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    booking = models.ForeignKey(Booking, on_delete=models.CASCADE, related_name='audit_logs')
    action = models.CharField(max_length=30, choices=ACTION_CHOICES)
    performed_by = models.CharField(max_length=255)
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'booking_audit_logs'

    def __str__(self):
        return f'{self.action} on booking {self.booking_id}'
