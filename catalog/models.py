import uuid

from django.db import models

from temples.models import Deity, Temple


class Event(models.Model):
    EVENT_TYPE_CHOICES = [
        ('FESTIVAL', 'Festival'),
        ('DAILY_SEVA', 'Daily Seva'),
        ('HOMAM', 'Homam'),
        ('ANNADANAM', 'Annadanam'),
        ('LECTURE', 'Lecture'),
        ('ECLIPSE_SPECIAL', 'Eclipse Special'),
        ('OTHER', 'Other'),
    ]
    STATUS_CHOICES = [
        ('DRAFT', 'Draft'),
        ('PUBLISHED', 'Published'),
        ('ARCHIVED', 'Archived'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    temple = models.ForeignKey(Temple, on_delete=models.CASCADE, related_name='events')
    title = models.CharField(max_length=255)
    event_type = models.CharField(max_length=30, choices=EVENT_TYPE_CHOICES, default='OTHER')
    description = models.TextField(blank=True)
    deity = models.ForeignKey(
        Deity, on_delete=models.SET_NULL, null=True, blank=True, related_name='events'
    )
    venue_area = models.CharField(max_length=255, blank=True)
    is_recurring = models.BooleanField(default=False)
    recurrence_rule = models.CharField(max_length=500, blank=True)
    start_datetime = models.DateTimeField()
    end_datetime = models.DateTimeField()
    booking_open_at = models.DateTimeField(null=True, blank=True)
    booking_close_at = models.DateTimeField(null=True, blank=True)
    max_capacity_default = models.PositiveIntegerField(null=True, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    benefit_tags = models.JSONField(default=list, blank=True, help_text="List of semantic benefits e.g. ['Health', 'Wealth']")
    editorial_description = models.TextField(blank=True, help_text="Rich content description for premium display")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'events'
        ordering = ['-start_datetime']

    def __str__(self):
        return f'{self.title} ({self.temple.name})'


class Seva(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    temple = models.ForeignKey(Temple, on_delete=models.CASCADE, related_name='sevas')
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    default_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    currency = models.CharField(max_length=3, default='INR')
    requires_gotra = models.BooleanField(default=False)
    requires_nakshatra = models.BooleanField(default=False)
    prasad_included = models.BooleanField(default=False)
    max_attendees_per_booking = models.PositiveIntegerField(default=1)
    is_online_available = models.BooleanField(default=True)
    is_counter_available = models.BooleanField(default=True)
    benefit_tags = models.JSONField(default=list, blank=True, help_text="List of semantic benefits e.g. ['Family', 'Peace']")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'sevas'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.temple.name})'


class EventSeva(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='event_sevas')
    seva = models.ForeignKey(Seva, on_delete=models.CASCADE, related_name='event_sevas')
    price_override = models.DecimalField(
        max_digits=10, decimal_places=2, null=True, blank=True
    )
    capacity_override = models.PositiveIntegerField(null=True, blank=True)
    booking_required = models.BooleanField(default=True)

    class Meta:
        db_table = 'event_sevas'
        unique_together = ('event', 'seva')

    def __str__(self):
        return f'{self.event.title} - {self.seva.name}'


class EventAlias(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='aliases')
    alias_text = models.CharField(max_length=255, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'event_aliases'
        unique_together = ('event', 'alias_text')

    def __str__(self):
        return f'{self.alias_text} -> {self.event.title}'


class SevaAlias(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    seva = models.ForeignKey(Seva, on_delete=models.CASCADE, related_name='aliases')
    alias_text = models.CharField(max_length=255, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'seva_aliases'
        unique_together = ('seva', 'alias_text')

    def __str__(self):
        return f'{self.alias_text} -> {self.seva.name}'
