from rest_framework import serializers

from .models import Booking, BookingAttendee, BookingAuditLog


class BookingAttendeeSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookingAttendee
        fields = [
            'id', 'family_member', 'full_name', 'gothra',
            'nakshatra', 'rashi', 'age', 'gender',
        ]
        read_only_fields = ['id']


class BookingAuditLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookingAuditLog
        fields = ['id', 'action', 'performed_by', 'metadata', 'created_at']
        read_only_fields = ['id', 'created_at']


class BookingSerializer(serializers.ModelSerializer):
    attendees = BookingAttendeeSerializer(many=True, read_only=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'user', 'temple', 'event_slot', 'seva',
            'source_channel', 'status', 'total_amount', 'currency',
            'created_at', 'updated_at', 'attendees',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class CreateBookingSerializer(serializers.ModelSerializer):
    attendees = BookingAttendeeSerializer(many=True)

    class Meta:
        model = Booking
        fields = [
            'temple', 'event_slot', 'seva', 'source_channel',
            'total_amount', 'currency', 'attendees',
        ]

    def create(self, validated_data):
        attendees_data = validated_data.pop('attendees', [])
        booking = Booking.objects.create(**validated_data)
        for attendee_data in attendees_data:
            BookingAttendee.objects.create(booking=booking, **attendee_data)
        return booking
