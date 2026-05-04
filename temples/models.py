import uuid

from django.db import models

from identity.models import User


class Temple(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    osm_id = models.BigIntegerField(null=True, blank=True, help_text="OpenStreetMap node/way ID")
    name = models.CharField(max_length=255)
    legal_trust_name = models.CharField(max_length=255, blank=True)
    description = models.TextField(blank=True)
    address_line1 = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    country = models.CharField(max_length=100, default='India')
    pincode = models.CharField(max_length=20, blank=True)
    latitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    longitude = models.DecimalField(max_digits=9, decimal_places=6, null=True, blank=True)
    primary_deity = models.CharField(max_length=255, blank=True)
    main_language = models.CharField(max_length=50, default='en')
    contact_phone = models.CharField(max_length=20, blank=True)
    contact_email = models.EmailField(blank=True)
    timezone = models.CharField(max_length=50, default='Asia/Kolkata')
    is_featured = models.BooleanField(default=False, help_text="Highlight this temple in discovery results")
    popularity_score = models.DecimalField(max_digits=5, decimal_places=2, default=0, help_text="Internal score for sorting relevance")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'temples'
        ordering = ['name']

    def __str__(self):
        return self.name


class TempleSettings(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    temple = models.OneToOneField(Temple, on_delete=models.CASCADE, related_name='settings')
    booking_lead_days = models.PositiveIntegerField(default=1)
    max_future_days = models.PositiveIntegerField(default=90)
    offline_quota_percent = models.PositiveIntegerField(default=20)
    temple_url = models.URLField(blank=True)
    social_links = models.JSONField(default=dict, blank=True)
    whatsapp_number = models.CharField(max_length=20, blank=True)

    class Meta:
        db_table = 'temple_settings'
        verbose_name_plural = 'temple settings'

    def __str__(self):
        return f'Settings for {self.temple.name}'


class Deity(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    temple = models.ForeignKey(Temple, on_delete=models.CASCADE, related_name='deities')
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)

    class Meta:
        db_table = 'deities'
        verbose_name_plural = 'deities'

    def __str__(self):
        return f'{self.name} ({self.temple.name})'


class TempleImage(models.Model):
    IMAGE_TYPE_CHOICES = [
        ('COVER', 'Cover'),
        ('GALLERY', 'Gallery'),
        ('FLOORPLAN', 'Floor Plan'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    temple = models.ForeignKey(Temple, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='temples/')
    image_type = models.CharField(max_length=20, choices=IMAGE_TYPE_CHOICES, default='GALLERY')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'temple_images'

    def __str__(self):
        return f'{self.temple.name} - {self.image_type}'


class TempleAdmin(models.Model):
    ROLE_CHOICES = [
        ('OWNER', 'Owner'),
        ('MANAGER', 'Manager'),
        ('COUNTER', 'Counter'),
        ('VOLUNTEER_ADMIN', 'Volunteer Admin'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='temple_admin_roles')
    temple = models.ForeignKey(Temple, on_delete=models.CASCADE, related_name='admins')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = 'temple_admins'
        unique_together = ('user', 'temple')

    def __str__(self):
        return f'{self.user} - {self.temple.name} ({self.role})'
