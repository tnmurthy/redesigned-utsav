from django.contrib import admin

from .models import EventSlot, SlotHold


@admin.register(EventSlot)
class EventSlotAdmin(admin.ModelAdmin):
    list_display = ['event', 'seva', 'date', 'start_time', 'capacity_total', 'status']
    list_filter = ['status', 'date']
    search_fields = ['event__title']


@admin.register(SlotHold)
class SlotHoldAdmin(admin.ModelAdmin):
    list_display = ['hold_token', 'event_slot', 'user', 'quantity', 'status', 'expires_at']
    list_filter = ['status']
