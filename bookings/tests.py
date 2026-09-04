from datetime import timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from catalog.models import Event, Seva
from identity.models import OTP
from inventory.models import EventSlot
from temples.models import Temple, TempleAdmin
from .models import Booking
from .services import BookingService, GuestBookingNotPermitted

User = get_user_model()


class BookingModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='booker@example.com', password='pass123')
        self.temple = Temple.objects.create(
            name='Booking Temple',
            address_line1='Book St',
            city='Delhi',
            state='Delhi',
        )
        now = timezone.now()
        self.event = Event.objects.create(
            temple=self.temple,
            title='Diwali Puja',
            start_datetime=now,
            end_datetime=now,
        )
        self.slot = EventSlot.objects.create(
            event=self.event,
            date=timezone.now().date(),
            start_time='18:00',
            end_time='20:00',
            capacity_total=200,
        )

    def test_create_booking(self):
        booking = Booking.objects.create(
            user=self.user,
            temple=self.temple,
            event_slot=self.slot,
            total_amount=500,
            currency='INR',
        )
        self.assertEqual(booking.status, 'INITIATED')
        self.assertIn('Booking', str(booking))


class BookingAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='api_booker@example.com', password='pass123')
        self.temple = Temple.objects.create(
            name='API Booking Temple',
            address_line1='APIBook St',
            city='Mumbai',
            state='Maharashtra',
        )
        now = timezone.now()
        self.event = Event.objects.create(
            temple=self.temple,
            title='Ganesh Puja',
            start_datetime=now,
            end_datetime=now,
        )
        self.slot = EventSlot.objects.create(
            event=self.event,
            date=timezone.now().date(),
            start_time='09:00',
            end_time='10:00',
            capacity_total=50,
        )

    def test_list_bookings_requires_auth(self):
        response = self.client.get('/api/bookings/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_create_and_cancel_booking(self):
        self.client.force_authenticate(user=self.user)
        payload = {
            'temple': str(self.temple.id),
            'event_slot': str(self.slot.id),
            'total_amount': '251.00',
            'currency': 'INR',
            'attendees': [
                {'full_name': 'Devotee One', 'gender': 'M'},
            ],
        }
        response = self.client.post('/api/bookings/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        booking_id = response.data['id']

        cancel_response = self.client.post(f'/api/bookings/{booking_id}/cancel/')
        self.assertEqual(cancel_response.status_code, status.HTTP_200_OK)
        self.assertEqual(cancel_response.data['status'], 'CANCELLED')

    def test_cannot_cancel_already_cancelled(self):
        self.client.force_authenticate(user=self.user)
        booking = Booking.objects.create(
            user=self.user,
            temple=self.temple,
            event_slot=self.slot,
            total_amount=100,
            status='CANCELLED',
        )
        response = self.client.post(f'/api/bookings/{booking.id}/cancel/')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class GuestBookingClaimTest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.staff = User.objects.create_user(email='counter@example.com', password='pass123')
        self.devotee = User.objects.create_user(email='not_staff@example.com', password='pass123')
        self.temple = Temple.objects.create(
            name='Guest Booking Temple',
            address_line1='Guest St',
            city='Pune',
            state='Maharashtra',
        )
        TempleAdmin.objects.create(user=self.staff, temple=self.temple, role='COUNTER')
        now = timezone.now()
        self.event = Event.objects.create(
            temple=self.temple,
            title='Abhishekam',
            start_datetime=now,
            end_datetime=now,
        )
        self.slot = EventSlot.objects.create(
            event=self.event,
            date=timezone.now().date(),
            start_time='07:00',
            end_time='08:00',
            capacity_total=50,
        )

    def _confirm_guest_booking(self, staff_user):
        hold = BookingService.create_slot_hold(user=staff_user, slot_id=self.slot.id, quantity=1)
        return BookingService.confirm_booking(
            user=staff_user,
            hold_token=hold.hold_token,
            attendees=[{'full_name': 'Walk-in Devotee'}],
            source_channel='COUNTER',
            guest_phone='+919876543210',
        )

    def test_non_staff_cannot_create_guest_booking(self):
        with self.assertRaises(GuestBookingNotPermitted):
            self._confirm_guest_booking(self.devotee)

    def test_staff_can_create_guest_booking(self):
        booking = self._confirm_guest_booking(self.staff)
        self.assertIsNone(booking.user)
        self.assertEqual(booking.guest_phone, '+919876543210')
        self.assertEqual(booking.status, 'CONFIRMED')

    def test_claim_preview_for_unclaimed_booking(self):
        booking = self._confirm_guest_booking(self.staff)
        response = self.client.get(f'/api/bookings/{booking.id}/claim/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['masked_phone'], '*********3210')
        self.assertEqual(response.data['temple_name'], self.temple.name)

    def test_claim_preview_404_for_non_guest_booking(self):
        booking = Booking.objects.create(
            user=self.devotee, temple=self.temple, event_slot=self.slot, total_amount=100,
        )
        response = self.client.get(f'/api/bookings/{booking.id}/claim/')
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_claim_with_valid_otp_attaches_user_and_returns_tokens(self):
        booking = self._confirm_guest_booking(self.staff)
        OTP.objects.create(
            phone='+919876543210', code='123456',
            expires_at=timezone.now() + timedelta(minutes=10),
        )
        response = self.client.post(
            f'/api/bookings/{booking.id}/claim/',
            {'phone': '+919876543210', 'code': '123456'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        booking.refresh_from_db()
        self.assertIsNotNone(booking.user)
        self.assertIsNotNone(booking.claimed_at)
        self.assertEqual(booking.user.phone, '+919876543210')

    def test_claim_with_wrong_otp_fails(self):
        booking = self._confirm_guest_booking(self.staff)
        OTP.objects.create(
            phone='+919876543210', code='123456',
            expires_at=timezone.now() + timedelta(minutes=10),
        )
        response = self.client.post(
            f'/api/bookings/{booking.id}/claim/',
            {'phone': '+919876543210', 'code': '000000'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        booking.refresh_from_db()
        self.assertIsNone(booking.user)

    def test_claim_already_claimed_booking_fails(self):
        booking = self._confirm_guest_booking(self.staff)
        booking.user = self.devotee
        booking.save(update_fields=['user'])
        OTP.objects.create(
            phone='+919876543210', code='123456',
            expires_at=timezone.now() + timedelta(minutes=10),
        )
        response = self.client.post(
            f'/api/bookings/{booking.id}/claim/',
            {'phone': '+919876543210', 'code': '123456'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)
