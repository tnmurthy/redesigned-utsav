from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from .models import Temple, TempleAdmin, TempleSettings

User = get_user_model()


class TempleModelTest(TestCase):
    def test_create_temple(self):
        temple = Temple.objects.create(
            name='Sri Venkateswara Temple',
            address_line1='Tirumala Hills',
            city='Tirupati',
            state='Andhra Pradesh',
            primary_deity='Lord Venkateswara',
        )
        self.assertEqual(str(temple), 'Sri Venkateswara Temple')
        self.assertEqual(temple.country, 'India')
        self.assertEqual(temple.timezone, 'Asia/Kolkata')


class TempleAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='admin@temple.org', password='pass123')
        self.temple = Temple.objects.create(
            name='Test Temple',
            address_line1='123 Main St',
            city='Bangalore',
            state='Karnataka',
        )

    def test_list_temples_unauthenticated(self):
        response = self.client.get('/api/temples/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_list_temples_filter_by_city(self):
        Temple.objects.create(
            name='Chennai Temple',
            address_line1='456 Anna Salai',
            city='Chennai',
            state='Tamil Nadu',
        )
        response = self.client.get('/api/temples/?city=Bangalore')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        results = response.data['results']
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]['name'], 'Test Temple')

    def test_create_temple_requires_auth(self):
        payload = {
            'name': 'New Temple',
            'address_line1': '1 Temple St',
            'city': 'Mumbai',
            'state': 'Maharashtra',
        }
        response = self.client.post('/api/temples/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_create_temple_authenticated(self):
        self.client.force_authenticate(user=self.user)
        payload = {
            'name': 'New Temple',
            'address_line1': '1 Temple St',
            'city': 'Mumbai',
            'state': 'Maharashtra',
            'country': 'India',
            'timezone': 'Asia/Kolkata',
        }
        response = self.client.post('/api/temples/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Temple.objects.count(), 2)

    def test_temple_settings_auto_create(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get(f'/api/temples/{self.temple.id}/settings/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['booking_lead_days'], 1)
