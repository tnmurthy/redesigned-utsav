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
        user = validated_data.pop('user', None) or self.context['request'].user
        booking = Booking.objects.create(user=user, **validated_data)
        for attendee_data in attendees_data:
            BookingAttendee.objects.create(booking=booking, **attendee_data)
        return booking

class CreateHoldSerializer(serializers.Serializer):
    slot_id = serializers.UUIDField()
    quantity = serializers.IntegerField(min_value=1, default=1)


class HoldResponseSerializer(serializers.Serializer):
    hold_token = serializers.CharField()
    expires_at = serializers.DateTimeField()
    quantity = serializers.IntegerField()
    event_slot = serializers.UUIDField(source='event_slot_id')


class BookingResponseSerializer(serializers.ModelSerializer):
    attendees = BookingAttendeeSerializer(many=True, read_only=True)
    temple_name = serializers.CharField(source='temple.name', read_only=True)
    event_title = serializers.CharField(source='event_slot.event.title', read_only=True)
    slot_date = serializers.DateField(source='event_slot.date', read_only=True)
    slot_start_time = serializers.TimeField(source='event_slot.start_time', read_only=True)
    seva_name = serializers.CharField(source='seva.name', read_only=True, allow_null=True)

    class Meta:
        model = Booking
        fields = [
            'id', 'user', 'temple', 'temple_name', 'event_slot', 'event_title',
            'slot_date', 'slot_start_time', 'seva', 'seva_name', 'source_channel',
            'status', 'total_amount', 'currency', 'created_at', 'updated_at', 'attendees',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class BookingListSerializer(serializers.ModelSerializer):
    temple_name = serializers.CharField(source='temple.name', read_only=True)
    event_title = serializers.CharField(source='event_slot.event.title', read_only=True)
    slot_date = serializers.DateField(source='event_slot.date', read_only=True)
    slot_start_time = serializers.TimeField(source='event_slot.start_time', read_only=True)
    attendee_count = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            'id', 'temple_name', 'event_title', 'slot_date', 'slot_start_time',
            'status', 'total_amount', 'currency', 'created_at', 'attendee_count',
        ]
        read_only_fields = ['id', 'created_at']

    def get_attendee_count(self, obj):
        return obj.attendees.count()


class QRCodeSerializer(serializers.Serializer):
    booking_id = serializers.UUIDField()
    qr_image = serializers.CharField()


class ConfirmBookingSerializer(serializers.Serializer):
    hold_token = serializers.CharField()
    attendees = BookingAttendeeSerializer(many=True)
    source_channel = serializers.ChoiceField(
        choices=Booking.SOURCE_CHANNEL_CHOICES,
        default='APP'
    )
    # Only honored for COUNTER/KIOSK bookings created by temple staff on behalf
    # of a walk-in devotee without an account (see BookingCounterConfirmView).
    guest_phone = serializers.CharField(max_length=20, required=False, allow_blank=True)


class BookingClaimPreviewSerializer(serializers.Serializer):
    id = serializers.UUIDField()
    temple_name = serializers.CharField()
    event_title = serializers.CharField()
    slot_date = serializers.DateField()
    status = serializers.CharField()
    masked_phone = serializers.CharField()


class BookingClaimRequestSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=20)
    code = serializers.CharField(max_length=6)
