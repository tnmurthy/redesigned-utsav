from rest_framework import serializers

from .models import Notification, NotificationTemplate


class NotificationTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = NotificationTemplate
        fields = [
            'id', 'temple', 'channel', 'key', 'language',
            'subject', 'body', 'created_at',
        ]
        read_only_fields = ['id', 'created_at']


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = [
            'id', 'user', 'channel', 'template', 'payload',
            'status', 'error_message', 'sent_at', 'created_at',
        ]
        read_only_fields = ['id', 'status', 'sent_at', 'created_at']
