from django.contrib import admin

from .models import Notification, NotificationTemplate


@admin.register(NotificationTemplate)
class NotificationTemplateAdmin(admin.ModelAdmin):
    list_display = ['key', 'channel', 'language', 'temple']
    list_filter = ['channel', 'key', 'language']


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ['user', 'channel', 'status', 'sent_at', 'created_at']
    list_filter = ['status', 'channel']
