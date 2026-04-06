from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient

from .models import FamilyMember, UserProfile

User = get_user_model()


class UserModelTest(TestCase):
    def test_create_user_with_email(self):
        user = User.objects.create_user(email='test@example.com', password='pass123')
        self.assertEqual(user.email, 'test@example.com')
        self.assertTrue(user.is_active)
        self.assertFalse(user.is_staff)

    def test_create_user_with_phone(self):
        user = User.objects.create_user(phone='+919876543210', password='pass123')
        self.assertEqual(user.phone, '+919876543210')

    def test_create_user_requires_phone_or_email(self):
        with self.assertRaises(ValueError):
            User.objects.create_user(password='pass123')

    def test_create_superuser(self):
        user = User.objects.create_superuser(email='admin@example.com', password='admin123')
        self.assertTrue(user.is_staff)
        self.assertTrue(user.is_superuser)

    def test_user_str(self):
        user = User.objects.create_user(email='dev@temple.org', password='pass')
        self.assertEqual(str(user), 'dev@temple.org')


class FamilyMemberModelTest(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(email='parent@example.com', password='pass123')

    def test_create_family_member(self):
        member = FamilyMember.objects.create(
            user=self.user,
            full_name='Spouse Name',
            relationship='spouse',
            gothra='Bharadwaja',
            nakshatra='Rohini',
            rashi='Vrishabha',
        )
        self.assertEqual(str(member), 'Spouse Name (spouse)')
        self.assertEqual(member.user, self.user)


class MeAPITest(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(email='me@example.com', password='pass123')

    def test_me_requires_authentication(self):
        response = self.client.get('/api/me/')
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_me_returns_user(self):
        self.client.force_authenticate(user=self.user)
        response = self.client.get('/api/me/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['email'], 'me@example.com')

    def test_family_member_crud(self):
        self.client.force_authenticate(user=self.user)
        payload = {
            'full_name': 'Child Name',
            'relationship': 'child',
            'gothra': 'Kasyapa',
        }
        response = self.client.post('/api/family-members/', payload, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(FamilyMember.objects.filter(user=self.user).count(), 1)

        member_id = response.data['id']
        response = self.client.get(f'/api/family-members/{member_id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['full_name'], 'Child Name')
