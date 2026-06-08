from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Checkin, CheckinPoint
from .serializers import CheckinPointSerializer, CheckinSerializer


class CheckinPointViewSet(viewsets.ModelViewSet):
    """Manage check-in points for a temple."""

    serializer_class = CheckinPointSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = CheckinPoint.objects.select_related('temple')
        temple_id = self.kwargs.get('temple_pk')
        if temple_id:
            qs = qs.filter(temple_id=temple_id)
        return qs


class CheckinViewSet(viewsets.ModelViewSet):
    """Record and retrieve check-ins."""

    serializer_class = CheckinSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Checkin.objects.select_related('checkin_point', 'scanned_by')

    def perform_create(self, serializer):
        serializer.save(scanned_by=self.request.user)

    @action(detail=False, methods=['post'])
    def scan(self, request):
        """Validate a booking code and record attendance."""
        booking_id = request.data.get('booking_id')
        checkin_point_id = request.data.get('checkin_point_id')
        device_id = request.data.get('device_id', '')

        if not booking_id or not checkin_point_id:
            return Response(
                {'detail': 'booking_id and checkin_point_id are required.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # 1. Check if booking exists
        from bookings.models import Booking
        try:
            booking = Booking.objects.get(id=booking_id)
        except (Booking.DoesNotExist, ValueError):
            return Response(
                {'detail': 'Booking not found.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        # 2. Validate booking status
        if booking.status != 'CONFIRMED':
            return Response(
                {'detail': f'Cannot check in. Booking status is {booking.status}.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # 3. Check for duplicate check-in
        if Checkin.objects.filter(booking_id=booking_id).exists():
            return Response(
                {'detail': 'Booking has already been checked in.'},
                status=status.HTTP_409_CONFLICT,
            )

        # 4. Record the check-in
        checkin = Checkin.objects.create(
            booking_id=booking_id,
            checkin_point_id=checkin_point_id,
            scanned_by=request.user,
            device_id=device_id,
        )
        
        # 5. Mark booking as CONSUMED
        booking.status = 'COMPLETED'
        booking.save(update_fields=['status', 'updated_at'])
        
        serializer = CheckinSerializer(checkin)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
