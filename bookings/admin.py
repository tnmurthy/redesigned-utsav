from django.contrib import admin

from .models import Booking, BookingAttendee, BookingAuditLog


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'temple', 'status', 'total_amount', 'created_at']
    list_filter = ['status', 'source_channel']
    search_fields = ['user__email', 'temple__name']


admin.site.register(BookingAttendee)
admin.site.register(BookingAuditLog)
