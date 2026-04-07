from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from catalog.models import Event, Seva
from inventory.models import EventSlot
from temples.models import Temple
from .models import Booking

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
