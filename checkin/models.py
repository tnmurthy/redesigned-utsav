import uuid

from django.db import models

from identity.models import User
from temples.models import Temple


class CheckinPoint(models.Model):
    NAME_CHOICES = [
        ('MAIN_GATE', 'Main Gate'),
        ('HOMA_MANTAPA', 'Homa Mantapa'),
        ('ANNADANAM_HALL', 'Annadanam Hall'),
        ('DARSHAN_QUEUE', 'Darshan Queue'),
        ('OTHER', 'Other'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    temple = models.ForeignKey(Temple, on_delete=models.CASCADE, related_name='checkin_points')
    name = models.CharField(max_length=30, choices=NAME_CHOICES, default='MAIN_GATE')
    description = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'checkin_points'

    def __str__(self):
        return f'{self.name} ({self.temple.name})'


class Checkin(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    # booking_id stored as UUID to avoid circular imports
    booking_id = models.UUIDField(db_index=True)
    checkin_point = models.ForeignKey(
        CheckinPoint, on_delete=models.PROTECT, related_name='checkins'
    )
    scanned_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name='checkins_performed'
    )
    scanned_at = models.DateTimeField(auto_now_add=True)
    device_id = models.CharField(max_length=255, blank=True)

    class Meta:
        db_table = 'checkins'

    def __str__(self):
        return f'Checkin {self.id} at {self.checkin_point}'
