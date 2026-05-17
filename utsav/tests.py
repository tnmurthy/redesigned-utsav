from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.test import TestCase
from django.utils import timezone
from datetime import timedelta
from rest_framework import status
from rest_framework.test import APIClient

from bookings.models import Booking
from catalog.models import Event, Seva
from checkin.models import Checkin, CheckinPoint
from inventory.models import EventSlot
from payments.models import Donation, DonationCampaign, Payment
from temples.models import Temple


User = get_user_model()


class HealthAPITest(TestCase):
    def test_health_endpoint_is_public(self):
        response = APIClient().get('/api/health/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['status'], 'ok')


class DiscoveryHomeAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.temple = Temple.objects.create(
            name='Discovery Temple',
            address_line1='Discovery St',
            city='Hyderabad',
            state='Telangana',
            primary_deity='Sri Rama',
            is_featured=True,
            popularity_score='77.00',
        )
        now = timezone.now()
        self.today_event = Event.objects.create(
            temple=self.temple,
            title='Today Puja',
            start_datetime=now,
            end_datetime=now,
            status='PUBLISHED',
        )
        self.upcoming_event = Event.objects.create(
            temple=self.temple,
            title='Upcoming Puja',
            start_datetime=now + timedelta(days=2),
            end_datetime=now + timedelta(days=2, hours=1),
            status='PUBLISHED',
        )
        EventSlot.objects.create(
            event=self.today_event,
            date=now.date(),
            start_time='18:00',
            end_time='19:00',
            capacity_total=20,
            capacity_reserved=5,
        )
        DonationCampaign.objects.create(
            temple=self.temple,
            name='Discovery Annadanam',
            category='ANNADANAM',
            min_amount='101.00',
            suggested_amounts=[101, 501],
        )

    def test_discovery_home_is_public(self):
        response = self.client.get('/api/discovery/home/?city=Hyderabad')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['featured_temples']), 1)
        self.assertEqual(response.data['today_events'][0]['title'], 'Today Puja')
        self.assertEqual(response.data['today_events'][0]['available_capacity'], 15)
        self.assertEqual(response.data['upcoming_events'][0]['title'], 'Upcoming Puja')
        self.assertEqual(response.data['donation_campaigns'][0]['name'], 'Discovery Annadanam')


class AdminAnalyticsAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_superuser(
            email='admin@example.com',
            password='pass123',
        )
        self.user = User.objects.create_user(email='devotee@example.com', password='pass123')
        self.temple = Temple.objects.create(
            name='Analytics Temple',
            address_line1='Stats St',
            city='Hyderabad',
            state='Telangana',
        )
        now = timezone.now()
        self.event = Event.objects.create(
            temple=self.temple,
            title='Analytics Puja',
            start_datetime=now,
            end_datetime=now,
            status='PUBLISHED',
        )
        self.slot = EventSlot.objects.create(
            event=self.event,
            date=now.date(),
            start_time='07:00',
            end_time='08:00',
            capacity_total=10,
            capacity_reserved=1,
        )
        self.booking = Booking.objects.create(
            user=self.user,
            temple=self.temple,
            event_slot=self.slot,
            status='CONFIRMED',
            total_amount='251.00',
        )
        self.campaign = DonationCampaign.objects.create(
            temple=self.temple,
            name='Annadanam',
        )
        self.donation = Donation.objects.create(
            user=self.user,
            temple=self.temple,
            campaign=self.campaign,
            amount='501.00',
            receipt_number='RCP-ANALYTICS',
            status='COMPLETED',
        )
        Payment.objects.create(
            donation=self.donation,
            user=self.user,
            temple=self.temple,
            gateway='razorpay',
            amount='501.00',
            status='SUCCESS',
        )
        self.point = CheckinPoint.objects.create(temple=self.temple)
        Checkin.objects.create(
            booking_id=self.booking.id,
            checkin_point=self.point,
            scanned_by=self.admin,
        )

    def test_admin_analytics_requires_staff(self):
        response = self.client.get('/api/admin/analytics/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_admin_analytics_returns_summary(self):
        self.client.force_authenticate(user=self.admin)
        response = self.client.get('/api/admin/analytics/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['catalog']['temples'], 1)
        self.assertEqual(response.data['bookings']['confirmed'], 1)
        self.assertEqual(response.data['bookings']['checked_in'], 1)
        self.assertEqual(response.data['donations']['completed'], 1)
        self.assertEqual(response.data['payments']['successful'], 1)


class SeedDemoDataCommandTest(TestCase):
    def test_seed_demo_data_is_idempotent(self):
        call_command('seed_demo_data')
        call_command('seed_demo_data')

        self.assertEqual(Temple.objects.filter(is_featured=True).count(), 2)
        self.assertEqual(Event.objects.filter(status='PUBLISHED').count(), 6)
        self.assertEqual(Seva.objects.count(), 6)
        self.assertEqual(DonationCampaign.objects.count(), 4)
        self.assertTrue(User.objects.filter(email='admin@redesigned-utsav.local').exists())
