from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from temples.models import Temple
from .models import Donation, DonationCampaign, Payment

User = get_user_model()


class DonationModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='donor@example.com', password='pass123')
        self.temple = Temple.objects.create(
            name='Donation Temple',
            address_line1='Donor St',
            city='Varanasi',
            state='UP',
        )
        self.campaign = DonationCampaign.objects.create(
            temple=self.temple,
            name='Annadanam Fund',
            category='ANNADANAM',
            min_amount=100,
            suggested_amounts=[100, 500, 1000],
        )

    def test_create_donation_campaign(self):
        self.assertEqual(str(self.campaign), 'Annadanam Fund (Donation Temple)')

    def test_create_donation(self):
        donation = Donation.objects.create(
            user=self.user,
            temple=self.temple,
            campaign=self.campaign,
            amount=500,
            currency='INR',
            receipt_number='RCP-TEST001',
        )
        self.assertEqual(donation.status, 'PENDING')
        self.assertIn('Donation', str(donation))


class DonationAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='api_donor@example.com', password='pass123')
        self.temple = Temple.objects.create(
            name='API Donation Temple',
            address_line1='API Donor St',
            city='Vrindavan',
            state='UP',
        )
        self.campaign = DonationCampaign.objects.create(
            temple=self.temple,
            name='Temple Renovation',
            category='RENOVATION',
        )

    def test_list_campaigns_unauthenticated(self):
        response = self.client.get('/api/campaigns/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_create_donation(self):
        self.client.force_authenticate(user=self.user)
        payload = {
            'temple': str(self.temple.id),
            'campaign': str(self.campaign.id),
            'amount': '1000.00',
            'currency': 'INR',
            'mode': 'ONLINE',
        }
        response = self.client.post('/api/donations/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn('receipt_number', response.data)

    def test_donation_receipt(self):
        self.client.force_authenticate(user=self.user)
        donation = Donation.objects.create(
            user=self.user,
            temple=self.temple,
            campaign=self.campaign,
            amount=500,
            receipt_number='RCP-TEST-API001',
            status='COMPLETED',
        )
        response = self.client.get(f'/api/donations/{donation.id}/receipt/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['receipt_number'], 'RCP-TEST-API001')
