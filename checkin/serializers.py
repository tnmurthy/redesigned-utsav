from rest_framework import serializers

from .models import Checkin, CheckinPoint


class CheckinPointSerializer(serializers.ModelSerializer):
    class Meta:
        model = CheckinPoint
        fields = ['id', 'temple', 'name', 'description', 'created_at']
        read_only_fields = ['id', 'created_at']


class CheckinSerializer(serializers.ModelSerializer):
    class Meta:
        model = Checkin
        fields = [
            'id', 'booking_id', 'checkin_point', 'scanned_by',
            'scanned_at', 'device_id',
        ]
        read_only_fields = ['id', 'scanned_at']
