
import os
import sys
import django
from django.conf import settings

# Load env
from dotenv import load_dotenv
os.environ['DJANGO_DEBUG'] = 'True'
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.env'))

# Setup Django
sys.path.insert(0, os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'utsav.settings')
django.setup()

from identity.models import User
from temples.models import Temple, TempleAdmin
from catalog.models import Event
from rest_framework.test import APIRequestFactory, force_authenticate
from temples.views import TempleViewSet
from catalog.views import EventViewSet

def test_rbac():
    print("Testing RBAC Standardized Implementation...")
    
    # 1. Setup Data
    User.objects.all().delete()
    Temple.objects.all().delete()
    
    superadmin = User.objects.create_superuser(email='super@admin.com', password='password')
    temple_admin_user = User.objects.create_user(email='admin@temple.com', password='password')
    regular_user = User.objects.create_user(email='user@test.com', password='password')
    
    temple = Temple.objects.create(name='Test Temple', address_line1='123 Test St', city='Hyderabad', state='TS')
    other_temple = Temple.objects.create(name='Other Temple', address_line1='456 Test St', city='Hyderabad', state='TS')
    
    TempleAdmin.objects.create(user=temple_admin_user, temple=temple, role='MANAGER')
    
    factory = APIRequestFactory()
    
    # 2. Test Temple Update
    print("Checking Temple Update Permissions...")
    view = TempleViewSet.as_view({'patch': 'partial_update'})
    
    # Temple Admin for this temple - Should PASS
    request = factory.patch(f'/api/temples/{temple.id}/', {'name': 'Updated Name'})
    force_authenticate(request, user=temple_admin_user)
    response = view(request, pk=temple.id)
    assert response.status_code == 200
    print("  ✅ Temple Admin (Self) - Pass")
    
    # Temple Admin for other temple - Should FAIL
    request = factory.patch(f'/api/temples/{other_temple.id}/', {'name': 'Illegal Update'})
    force_authenticate(request, user=temple_admin_user)
    response = view(request, pk=other_temple.id)
    assert response.status_code == 403
    print("  ✅ Temple Admin (Other) - Forbidden")
    
    # Regular User - Should FAIL
    request = factory.patch(f'/api/temples/{temple.id}/', {'name': 'Illegal Update'})
    force_authenticate(request, user=regular_user)
    response = view(request, pk=temple.id)
    assert response.status_code == 403
    print("  ✅ Regular User - Forbidden")
    
    # Super Admin - Should PASS
    request = factory.patch(f'/api/temples/{temple.id}/', {'name': 'Super Update'})
    force_authenticate(request, user=superadmin)
    response = view(request, pk=temple.id)
    assert response.status_code == 200
    print("  ✅ Super Admin - Pass")
    
    # 3. Test Event Creation
    print("Checking Event Creation Permissions...")
    view = EventViewSet.as_view({'post': 'create'})
    
    event_data = {
        'title': 'Test Event',
        'temple': temple.id,
        'start_datetime': '2026-06-02T10:00:00Z',
        'end_datetime': '2026-06-02T12:00:00Z',
        'status': 'PUBLISHED'
    }
    
    # Temple Admin for this temple - Should PASS
    request = factory.post('/api/events/', event_data)
    force_authenticate(request, user=temple_admin_user)
    response = view(request)
    # Use 201 for Created
    assert response.status_code == 201
    print("  ✅ Temple Admin (Creation) - Pass")
    
    # Temple Admin for other temple - Should FAIL
    other_event_data = event_data.copy()
    other_event_data['temple'] = other_temple.id
    request = factory.post('/api/events/', other_event_data)
    force_authenticate(request, user=temple_admin_user)
    response = view(request)
    assert response.status_code == 403
    print("  ✅ Temple Admin (Creation for Other) - Forbidden")
    
    print("\n🎉 RBAC Standardized Verification Successful!")

if __name__ == "__main__":
    test_rbac()
