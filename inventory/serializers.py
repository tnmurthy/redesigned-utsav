from rest_framework import serializers

from .models import EventSlot, SlotHold


class EventSlotSerializer(serializers.ModelSerializer):
    available_capacity = serializers.ReadOnlyField()

    class Meta:
        model = EventSlot
        fields = [
            'id', 'event', 'seva', 'date', 'start_time', 'end_time',
            'capacity_total', 'capacity_reserved', 'capacity_held',
            'available_capacity', 'waitlist_capacity', 'status',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class SlotHoldSerializer(serializers.ModelSerializer):
    class Meta:
        model = SlotHold
        fields = [
            'id', 'event_slot', 'user', 'quantity', 'hold_token',
            'status', 'expires_at', 'created_at',
        ]
        read_only_fields = ['id', 'hold_token', 'status', 'created_at']
