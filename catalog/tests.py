from django.contrib.auth import get_user_model
from django.test import TestCase
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APIClient

from temples.models import Temple
from .models import Event, Seva

User = get_user_model()


class CatalogModelTest(TestCase):
    def setUp(self):
        self.temple = Temple.objects.create(
            name='Catalog Temple',
            address_line1='Test St',
            city='Hyderabad',
            state='Telangana',
        )

    def test_create_event(self):
        now = timezone.now()
        event = Event.objects.create(
            temple=self.temple,
            title='Ganesh Chaturthi',
            event_type='FESTIVAL',
            start_datetime=now,
            end_datetime=now,
        )
        self.assertEqual(str(event), 'Ganesh Chaturthi (Catalog Temple)')
        self.assertEqual(event.status, 'DRAFT')

    def test_create_seva(self):
        seva = Seva.objects.create(
            temple=self.temple,
            name='Abhishekam',
            default_price=108,
            currency='INR',
        )
        self.assertEqual(str(seva), 'Abhishekam (Catalog Temple)')

    def test_event_default_status_draft(self):
        now = timezone.now()
        event = Event.objects.create(
            temple=self.temple,
            title='Test Event',
            start_datetime=now,
            end_datetime=now,
        )
        self.assertEqual(event.status, 'DRAFT')


class CatalogAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='catalog@temple.org', password='pass123')
        self.temple = Temple.objects.create(
            name='API Temple',
            address_line1='API St',
            city='Pune',
            state='Maharashtra',
        )
        now = timezone.now()
        self.event = Event.objects.create(
            temple=self.temple,
            title='Navaratri',
            event_type='FESTIVAL',
            start_datetime=now,
            end_datetime=now,
            status='PUBLISHED',
        )

    def test_list_events(self):
        response = self.client.get('/api/events/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_list_sevas_for_temple(self):
        Seva.objects.create(
            temple=self.temple,
            name='Archana',
            default_price=51,
        )
        response = self.client.get(f'/api/sevas/?temple_pk={self.temple.id}')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
