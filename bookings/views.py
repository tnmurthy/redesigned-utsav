from django.db import transaction
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from identity.models import OTP
from .models import Booking
from .serializers import (
    BookingClaimPreviewSerializer,
    BookingClaimRequestSerializer,
    BookingListSerializer,
    BookingResponseSerializer,
    ConfirmBookingSerializer,
    CreateBookingSerializer,
    CreateHoldSerializer,
    HoldResponseSerializer,
    QRCodeSerializer,
)
from .services import (
    BookingService,
    BookingStateError,
    GuestBookingNotPermitted,
    HoldExpired,
    SlotSoldOut,
)


def _mask_phone(phone):
    if len(phone) <= 4:
        return '*' * len(phone)
    return '*' * (len(phone) - 4) + phone[-4:]



class BookingConfirmView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        bookings = BookingService.get_user_bookings(
            user=request.user,
            status=request.query_params.get('status'),
        )
        serializer = BookingListSerializer(bookings, many=True)
        return Response(serializer.data)

    def post(self, request):
        if 'hold_token' not in request.data:
            serializer = CreateBookingSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)
            booking = serializer.save(user=request.user)
            response_serializer = BookingResponseSerializer(booking)
            return Response(response_serializer.data, status=status.HTTP_201_CREATED)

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
                guest_phone=serializer.validated_data.get('guest_phone') or None,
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
        except GuestBookingNotPermitted as e:
            return Response(
                {'detail': str(e)},
                status=status.HTTP_403_FORBIDDEN,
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


class BookingClaimView(APIView):
    """Look up and claim an unclaimed guest booking via phone/OTP verification."""

    permission_classes = [permissions.AllowAny]

    def get(self, request, pk):
        try:
            booking = Booking.objects.select_related('temple', 'event_slot__event').get(
                id=pk, user__isnull=True, guest_phone__isnull=False,
            )
        except Booking.DoesNotExist:
            return Response(
                {'detail': 'Booking not found or already claimed.'},
                status=status.HTTP_404_NOT_FOUND,
            )

        preview = BookingClaimPreviewSerializer({
            'id': booking.id,
            'temple_name': booking.temple.name,
            'event_title': booking.event_slot.event.title,
            'slot_date': booking.event_slot.date,
            'status': booking.status,
            'masked_phone': _mask_phone(booking.guest_phone),
        })
        return Response(preview.data)

    def post(self, request, pk):
        from identity.models import User

        request_serializer = BookingClaimRequestSerializer(data=request.data)
        request_serializer.is_valid(raise_exception=True)
        phone = request_serializer.validated_data['phone']
        code = request_serializer.validated_data['code']

        with transaction.atomic():
            booking = Booking.objects.select_for_update().filter(
                id=pk, user__isnull=True, guest_phone=phone,
            ).first()
            if not booking:
                return Response(
                    {'detail': 'Booking not found, already claimed, or phone does not match.'},
                    status=status.HTTP_404_NOT_FOUND,
                )

            otp = OTP.objects.filter(
                phone=phone, code=code, is_used=False, expires_at__gt=timezone.now(),
            ).first()
            if not otp:
                return Response(
                    {'detail': 'Invalid or expired OTP.'},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            otp.is_used = True
            otp.save(update_fields=['is_used'])

            user, created = User.objects.get_or_create(phone=phone)
            if created:
                user.auth_provider = 'otp'
                user.save()

            booking.user = user
            booking.claimed_at = timezone.now()
            booking.save(update_fields=['user', 'claimed_at', 'updated_at'])

        refresh = RefreshToken.for_user(user)
        response_serializer = BookingResponseSerializer(booking)
        return Response({
            'refresh': str(refresh),
            'access': str(refresh.access_token),
            'booking': response_serializer.data,
        })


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
