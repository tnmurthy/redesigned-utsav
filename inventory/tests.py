import secrets
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from catalog.models import Event
from temples.models import Temple
from .models import EventSlot, SlotHold
from .services import expire_slot_holds

User = get_user_model()


class InventoryModelTest(TestCase):
    def setUp(self):
        self.temple = Temple.objects.create(
            name='Inventory Temple',
            address_line1='Inv St',
            city='Kochi',
            state='Kerala',
        )
        now = timezone.now()
        self.event = Event.objects.create(
            temple=self.temple,
            title='Vishu',
            start_datetime=now,
            end_datetime=now,
        )

    def test_create_slot(self):
        slot = EventSlot.objects.create(
            event=self.event,
            date=timezone.now().date(),
            start_time='08:00',
            end_time='09:00',
            capacity_total=50,
        )
        self.assertEqual(slot.available_capacity, 50)
        self.assertEqual(slot.status, 'OPEN')

    def test_available_capacity_calculation(self):
        slot = EventSlot.objects.create(
            event=self.event,
            date=timezone.now().date(),
            start_time='10:00',
            end_time='11:00',
            capacity_total=100,
            capacity_reserved=20,
            capacity_held=5,
        )
        self.assertEqual(slot.available_capacity, 75)


class SlotHoldsAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='devotee@temple.org', password='pass123')
        self.temple = Temple.objects.create(
            name='Hold Temple',
            address_line1='Hold St',
            city='Mysore',
            state='Karnataka',
        )
        now = timezone.now()
        self.event = Event.objects.create(
            temple=self.temple,
            title='Hold Event',
            start_datetime=now,
            end_datetime=now,
        )
        self.slot = EventSlot.objects.create(
            event=self.event,
            date=timezone.now().date(),
            start_time='07:00',
            end_time='08:00',
            capacity_total=10,
        )

    def test_create_hold_on_slot(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(
            f'/api/slots/{self.slot.id}/holds/',
            {'quantity': 2},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('hold_token', response.data)
        self.slot.refresh_from_db()
        self.assertEqual(self.slot.capacity_held, 2)

    def test_hold_insufficient_capacity(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.post(
            f'/api/slots/{self.slot.id}/holds/',
            {'quantity': 100},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)


class ExpireSlotHoldsServiceTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='hold_expiry@temple.org', password='pass123')
        self.temple = Temple.objects.create(
            name='Expiry Temple',
            address_line1='Expiry St',
            city='Mysore',
            state='Karnataka',
        )
        now = timezone.now()
        self.event = Event.objects.create(
            temple=self.temple,
            title='Expiry Event',
            start_datetime=now,
            end_datetime=now,
        )
        self.slot = EventSlot.objects.create(
            event=self.event,
            date=timezone.now().date(),
            start_time='07:00',
            end_time='08:00',
            capacity_total=10,
            capacity_held=2,
        )

    def test_expire_slot_holds_releases_capacity(self):
        hold = SlotHold.objects.create(
            event_slot=self.slot,
            user=self.user,
            quantity=2,
            hold_token='expired-token',
            expires_at=timezone.now() - timedelta(minutes=1),
        )

        result = expire_slot_holds()

        hold.refresh_from_db()
        self.slot.refresh_from_db()
        self.assertEqual(result['expired_holds'], 1)
        self.assertEqual(result['released_capacity'], 2)
        self.assertEqual(hold.status, 'EXPIRED')
        self.assertEqual(self.slot.capacity_held, 0)
