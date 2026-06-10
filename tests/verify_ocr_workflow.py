
import os
import sys
import django
import json

# Setup Django
sys.path.insert(0, os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'utsav.settings')
os.environ['DJANGO_DEBUG'] = 'True'
from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), '.env'))
django.setup()

from identity.models import User
from temples.models import Temple, TempleAdmin
from catalog.models import Event, Seva
from ingestion.models import IngestedAsset, IngestedEvent
from rest_framework.test import APIRequestFactory, force_authenticate
from ingestion.views import IngestedAssetViewSet, IngestedEventViewSet

def test_ocr_workflow():
    print("Testing OCR Review-to-Publish Workflow...")
    
    # 1. Cleanup & Setup
    User.objects.all().delete()
    Temple.objects.all().delete()
    IngestedAsset.objects.all().delete()
    
    admin_user = User.objects.create_user(email='admin@temple.com', password='password')
    temple = Temple.objects.create(name='Review Temple', address_line1='123 Road', city='Hyd', state='TS')
    TempleAdmin.objects.create(user=admin_user, temple=temple, role='MANAGER')
    
    factory = APIRequestFactory()
    
    # 2. Simulate Ingested Asset (Uploaded by System/AI)
    asset = IngestedAsset.objects.create(
        temple=temple,
        status='REVIEW_PENDING',
        source_type='POSTER'
    )
    ingested_ev = IngestedEvent.objects.create(
        ingested_asset=asset,
        raw_text="Festival on 2026-10-10",
        suggested_title="Wrong Title",
        suggested_dates=["2026-10-10T09:00:00Z"]
    )
    print(f"  ✅ Asset and initial event suggestion created (ID: {asset.id})")
    
    # 3. Step 1: Admin reviews and EDITS the suggestion
    print("  Admin editing the OCR suggestion...")
    view_edit = IngestedEventViewSet.as_view({'patch': 'partial_update'})
    request = factory.patch(f'/api/ingestion/events/{ingested_ev.id}/', {'suggested_title': 'Corrected Festival Title'})
    force_authenticate(request, user=admin_user)
    response = view_edit(request, pk=ingested_ev.id)
    assert response.status_code == 200
    assert response.data['suggested_title'] == 'Corrected Festival Title'
    print("  ✅ Suggestion successfully corrected.")
    
    # 4. Step 2: Admin APPLIES the reviewed asset
    print("  Admin applying the reviewed asset...")
    view_apply = IngestedAssetViewSet.as_view({'post': 'apply'})
    # Overriding dates during apply
    request = factory.post(f'/api/ingestion/assets/{asset.id}/apply/', {
        'start_datetime': '2026-06-15T10:00:00Z',
        'end_datetime': '2026-06-15T12:00:00Z'
    })
    force_authenticate(request, user=admin_user)
    response = view_apply(request, pk=asset.id)
    
    assert response.status_code == 200
    assert response.data['status'] == 'APPROVED'
    print("  ✅ Asset successfully applied.")
    
    # 5. Step 3: Verify the Catalog Event
    event = Event.objects.get(id=response.data['created_events'][0])
    assert event.title == 'Corrected Festival Title'
    assert event.status == 'DRAFT'
    # Check overridden date
    import datetime
    assert event.start_datetime.isoformat() == '2026-06-15T10:00:00+00:00'
    print(f"  ✅ Verified Catalog Event: {event.title} at {event.start_datetime}")
    
    print("\n🎉 OCR Workflow Verification Successful!")

if __name__ == "__main__":
    test_ocr_workflow()
