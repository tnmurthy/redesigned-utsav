from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Booking, BookingAuditLog
from .serializers import (
    BookingAuditLogSerializer,
    BookingSerializer,
    CreateBookingSerializer,
)


class BookingViewSet(viewsets.ModelViewSet):
    """Manage devotee bookings."""

    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (
            Booking.objects.filter(user=self.request.user)
            .select_related('temple', 'event_slot', 'seva')
            .prefetch_related('attendees')
        )

    def get_serializer_class(self):
        if self.action == 'create':
            return CreateBookingSerializer
        return BookingSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        booking = serializer.instance
        response_serializer = BookingSerializer(booking)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=['post'])
    def cancel(self, request, pk=None):
        booking = self.get_object()
        if booking.status not in ('INITIATED', 'PENDING_PAYMENT', 'CONFIRMED'):
            return Response(
                {'detail': f'Cannot cancel a booking with status {booking.status}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        booking.status = 'CANCELLED'
        booking.save(update_fields=['status', 'updated_at'])
        BookingAuditLog.objects.create(
            booking=booking,
            action='STATUS_CHANGE',
            performed_by=str(request.user.id),
            metadata={'new_status': 'CANCELLED'},
        )
        serializer = BookingSerializer(booking)
        return Response(serializer.data)
