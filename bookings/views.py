from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Booking
from .serializers import (
    BookingListSerializer,
    BookingResponseSerializer,
    ConfirmBookingSerializer,
    CreateHoldSerializer,
    HoldResponseSerializer,
    QRCodeSerializer,
)
from .services import (
    BookingService,
    BookingStateError,
    HoldExpired,
    SlotSoldOut,
)


class BookingHoldView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = CreateHoldSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            hold = BookingService.create_slot_hold(
                user=request.user,
                slot_id=serializer.validated_data['slot_id'],
                quantity=serializer.validated_data.get('quantity', 1),
            )
        except SlotSoldOut as e:
            return Response(
                {'detail': str(e)},
                status=status.HTTP_409_CONFLICT,
            )

        response_serializer = HoldResponseSerializer(hold)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)


class BookingConfirmView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ConfirmBookingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        attendees_data = serializer.validated_data['attendees']
        attendees = []
        for attendee_data in attendees_data:
            attendees.append({
                'family_member': attendee_data.get('family_member'),
                'full_name': attendee_data['full_name'],
                'gothra': attendee_data.get('gothra', ''),
                'nakshatra': attendee_data.get('nakshatra', ''),
                'rashi': attendee_data.get('rashi', ''),
                'age': attendee_data.get('age'),
                'gender': attendee_data.get('gender', ''),
            })

        try:
            booking = BookingService.confirm_booking(
                user=request.user,
                hold_token=serializer.validated_data['hold_token'],
                attendees=attendees,
                source_channel=serializer.validated_data.get('source_channel', 'APP'),
            )
        except HoldExpired as e:
            return Response(
                {'detail': str(e)},
                status=status.HTTP_410_GONE,
            )
        except SlotSoldOut as e:
            return Response(
                {'detail': str(e)},
                status=status.HTTP_409_CONFLICT,
            )

        response_serializer = BookingResponseSerializer(booking)
        return Response(response_serializer.data, status=status.HTTP_201_CREATED)


class BookingDetailView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        try:
            booking = Booking.objects.filter(user=request.user).select_related(
                'temple', 'event_slot', 'seva'
            ).prefetch_related('attendees').get(id=pk)
        except Booking.DoesNotExist:
            return Response(
                {'detail': 'Booking not found'},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = BookingResponseSerializer(booking)
        return Response(serializer.data)


class BookingQRView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):
        try:
            booking = Booking.objects.filter(user=request.user).get(id=pk)
        except Booking.DoesNotExist:
            return Response(
                {'detail': 'Booking not found'},
                status=status.HTTP_404_NOT_FOUND,
            )

        qr_image = BookingService.generate_qr_code(booking)
        serializer = QRCodeSerializer({
            'booking_id': booking.id,
            'qr_image': qr_image,
        })
        return Response(serializer.data)


class BookingCancelView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            booking = BookingService.cancel_booking(pk, request.user)
        except BookingStateError as e:
            return Response(
                {'detail': str(e)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = BookingResponseSerializer(booking)
        return Response(serializer.data)


class UserBookingsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        status_filter = request.query_params.get('status')
        bookings = BookingService.get_user_bookings(
            user=request.user,
            status=status_filter,
        )
        serializer = BookingListSerializer(bookings, many=True)
        return Response(serializer.data)
