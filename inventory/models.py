import uuid

from django.db import models

from catalog.models import Event, Seva
from identity.models import User


class EventSlot(models.Model):
    STATUS_CHOICES = [
        ('OPEN', 'Open'),
        ('CLOSED', 'Closed'),
        ('COMPLETED', 'Completed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='slots')
    seva = models.ForeignKey(
        Seva, on_delete=models.SET_NULL, null=True, blank=True, related_name='slots'
    )
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    capacity_total = models.PositiveIntegerField()
    capacity_reserved = models.PositiveIntegerField(default=0)
    capacity_held = models.PositiveIntegerField(default=0)
    waitlist_capacity = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='OPEN')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'event_slots'

    def __str__(self):
        return f'{self.event.title} - {self.date} {self.start_time}'

    @property
    def available_capacity(self):
        return self.capacity_total - self.capacity_reserved - self.capacity_held


class SlotHold(models.Model):
    STATUS_CHOICES = [
        ('ACTIVE', 'Active'),
        ('EXPIRED', 'Expired'),
        ('CONSUMED', 'Consumed'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event_slot = models.ForeignKey(EventSlot, on_delete=models.CASCADE, related_name='holds')
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='slot_holds')
    quantity = models.PositiveIntegerField(default=1)
    hold_token = models.CharField(max_length=100, unique=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ACTIVE')
    expires_at = models.DateTimeField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'slot_holds'

    def __str__(self):
        return f'Hold {self.hold_token} by {self.user}'
