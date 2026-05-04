from rest_framework import serializers

from .models import Event, EventSeva, Seva


class SevaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Seva
        fields = [
            'id', 'temple', 'name', 'description', 'default_price', 'currency',
            'requires_gotra', 'requires_nakshatra', 'prasad_included',
            'max_attendees_per_booking', 'is_online_available', 'is_counter_available',
            'benefit_tags', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class EventSevaSerializer(serializers.ModelSerializer):
    seva_detail = SevaSerializer(source='seva', read_only=True)

    class Meta:
        model = EventSeva
        fields = [
            'id', 'seva', 'seva_detail', 'price_override',
            'capacity_override', 'booking_required',
        ]
        read_only_fields = ['id']


class EventSerializer(serializers.ModelSerializer):
    event_sevas = EventSevaSerializer(many=True, read_only=True)

    class Meta:
        model = Event
        fields = [
            'id', 'temple', 'title', 'event_type', 'description', 'deity',
            'venue_area', 'is_recurring', 'recurrence_rule',
            'start_datetime', 'end_datetime', 'booking_open_at', 'booking_close_at',
            'max_capacity_default', 'status', 'benefit_tags', 'editorial_description',
            'created_at', 'updated_at', 'event_sevas',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
