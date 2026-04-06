from django.contrib import admin

from .models import Checkin, CheckinPoint


@admin.register(CheckinPoint)
class CheckinPointAdmin(admin.ModelAdmin):
    list_display = ['name', 'temple', 'description']


@admin.register(Checkin)
class CheckinAdmin(admin.ModelAdmin):
    list_display = ['id', 'booking_id', 'checkin_point', 'scanned_by', 'scanned_at']
    list_filter = ['checkin_point']
