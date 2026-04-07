import uuid

from django.db import models

from identity.models import User
from temples.models import Temple


class IngestedAsset(models.Model):
    SOURCE_TYPE_CHOICES = [
        ('BOARD', 'Board'),
        ('POSTER', 'Poster'),
        ('PDF', 'PDF'),
    ]
    STATUS_CHOICES = [
        ('UPLOADED', 'Uploaded'),
        ('PROCESSING', 'Processing'),
        ('REVIEW_PENDING', 'Review Pending'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    temple = models.ForeignKey(Temple, on_delete=models.CASCADE, related_name='ingested_assets')
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    image = models.ImageField(upload_to='ingestion/')
    source_type = models.CharField(max_length=20, choices=SOURCE_TYPE_CHOICES, default='POSTER')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='UPLOADED')
    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'ingested_assets'

    def __str__(self):
        return f'Asset {self.id} - {self.status}'


class IngestedEvent(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    ingested_asset = models.ForeignKey(
        IngestedAsset, on_delete=models.CASCADE, related_name='ingested_events'
    )
    raw_text = models.TextField(blank=True)
    suggested_title = models.CharField(max_length=255, blank=True)
    suggested_type = models.CharField(max_length=30, blank=True)
    suggested_dates = models.JSONField(default=list, blank=True)
    suggested_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    confidence_score = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'ingested_events'

    def __str__(self):
        return f'{self.suggested_title or "Untitled"} (confidence: {self.confidence_score})'


class IngestedSeva(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    ingested_asset = models.ForeignKey(
        IngestedAsset, on_delete=models.CASCADE, related_name='ingested_sevas'
    )
    raw_text = models.TextField(blank=True)
    suggested_name = models.CharField(max_length=255, blank=True)
    suggested_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    suggested_description = models.TextField(blank=True)
    confidence_score = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'ingested_sevas'

    def __str__(self):
        return f'{self.suggested_name or "Untitled Seva"} (confidence: {self.confidence_score})'
