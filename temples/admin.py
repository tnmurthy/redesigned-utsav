from django.contrib import admin

from .models import Deity, Temple, TempleAdmin, TempleImage, TempleSettings


@admin.register(Temple)
class TempleModelAdmin(admin.ModelAdmin):
    list_display = ['name', 'city', 'state', 'primary_deity']
    search_fields = ['name', 'city', 'primary_deity']
    list_filter = ['city', 'state']


@admin.register(TempleSettings)
class TempleSettingsAdmin(admin.ModelAdmin):
    list_display = ['temple', 'booking_lead_days', 'max_future_days']


@admin.register(Deity)
class DeityAdmin(admin.ModelAdmin):
    list_display = ['name', 'temple']
    search_fields = ['name', 'temple__name']


@admin.register(TempleImage)
class TempleImageAdmin(admin.ModelAdmin):
    list_display = ['temple', 'image_type', 'created_at']


@admin.register(TempleAdmin)
class TempleAdminRoleAdmin(admin.ModelAdmin):
    list_display = ['user', 'temple', 'role', 'created_at']
    list_filter = ['role']
