import uuid

from django.db import models

from identity.models import User
from temples.models import Temple


class DonationCampaign(models.Model):
    CATEGORY_CHOICES = [
        ('HUNDI', 'Hundi'),
        ('ANNADANAM', 'Annadanam'),
        ('RENOVATION', 'Renovation'),
        ('GO_SHALA', 'Go Shala'),
        ('OTHER', 'Other'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    temple = models.ForeignKey(
        Temple, on_delete=models.CASCADE, related_name='donation_campaigns'
    )
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='OTHER')
    min_amount = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    suggested_amounts = models.JSONField(default=list, blank=True)
    is_recurring_allowed = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'donation_campaigns'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.temple.name})'


class Donation(models.Model):
    MODE_CHOICES = [
        ('ONLINE', 'Online'),
        ('COUNTER', 'Counter'),
    ]
    STATUS_CHOICES = [
        ('PENDING', 'Pending'),
        ('COMPLETED', 'Completed'),
        ('FAILED', 'Failed'),
        ('REFUNDED', 'Refunded'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.PROTECT, related_name='donations')
    temple = models.ForeignKey(Temple, on_delete=models.PROTECT, related_name='donations')
    campaign = models.ForeignKey(
        DonationCampaign, on_delete=models.PROTECT, related_name='donations'
    )
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='INR')
    mode = models.CharField(max_length=20, choices=MODE_CHOICES, default='ONLINE')
    receipt_number = models.CharField(max_length=100, unique=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'donations'

    def __str__(self):
        return f'Donation {self.id} - {self.amount} {self.currency}'


class Payment(models.Model):
    GATEWAY_CHOICES = [
        ('razorpay', 'Razorpay'),
        ('paytm', 'Paytm'),
        ('stripe', 'Stripe'),
        ('other', 'Other'),
    ]
    STATUS_CHOICES = [
        ('CREATED', 'Created'),
        ('PENDING', 'Pending'),
        ('SUCCESS', 'Success'),
        ('FAILED', 'Failed'),
        ('REFUNDED', 'Refunded'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # booking_id is set as a plain field to avoid circular imports; resolved via app
    booking_id = models.UUIDField(null=True, blank=True, db_index=True)
    donation = models.ForeignKey(
        Donation, on_delete=models.SET_NULL, null=True, blank=True, related_name='payments'
    )
    # Nullable to support payments on guest bookings (no account yet at creation time).
    user = models.ForeignKey(
        User, on_delete=models.PROTECT, null=True, blank=True, related_name='payments'
    )
    temple = models.ForeignKey(Temple, on_delete=models.PROTECT, related_name='payments')
    gateway = models.CharField(max_length=20, choices=GATEWAY_CHOICES)
    gateway_order_id = models.CharField(max_length=255, blank=True)
    gateway_payment_id = models.CharField(max_length=255, blank=True)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    currency = models.CharField(max_length=3, default='INR')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='CREATED')
    error_code = models.CharField(max_length=100, blank=True)
    error_message = models.TextField(blank=True)
    paid_at = models.DateTimeField(null=True, blank=True)
    refunded_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'payments'

    def __str__(self):
        return f'Payment {self.id} - {self.status}'
