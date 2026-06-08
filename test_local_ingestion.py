import os
import sys
import django
from django.core.files import File

# Setup Django environment
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "utsav.settings")
django.setup()

from identity.models import User
from temples.models import Temple
from ingestion.models import IngestedAsset, IngestedEvent, IngestedSeva

def test_ingestion_with_image(image_filename):
    print(f"\n--- Testing OCR Ingestion Flow with {image_filename} ---")
    
    # 1. Setup a mock Temple and Admin User
    user, _ = User.objects.get_or_create(
        phone="+919876543210", 
        defaults={"is_staff": True, "is_superuser": True}
    )
    temple, _ = Temple.objects.get_or_create(
        name="Digital Sanctuary Temple", 
        defaults={"osm_id": 111111}
    )
    
    image_dir = "user pictures for ocr and to be updated in temple events list"
    image_path = os.path.join(image_dir, image_filename)
    
    if not os.path.exists(image_path):
        print(f"❌ Error: Could not find image at {image_path}")
        print("Please check the filename and try again.")
        return

    # 2. Simulate User Uploading the Poster
    print("1. Simulating Poster Upload...")
    with open(image_path, 'rb') as f:
        asset = IngestedAsset.objects.create(
            temple=temple,
            uploaded_by=user,
            status='REVIEW_PENDING',
            source_type='POSTER'
        )
        asset.image.save(image_filename, File(f), save=True)
    
    print(f"   ✅ Created IngestedAsset (ID: {asset.id})")
    
    # 3. Simulate the Background AI OCR & LLM Extraction
    # In production, this would be done by Google Vision + LLM.
    print("2. Simulating AI OCR & LLM Extraction...")
    event = IngestedEvent.objects.create(
        ingested_asset=asset,
        raw_text="Extracted raw text from the image...",
        suggested_title="Special Abhishekam Festival",
        suggested_type="FESTIVAL",
        suggested_dates=["2026-08-15T08:00:00Z"],
        confidence_score=0.92
    )
    print(f"   ✅ Mocked Event Found: '{event.suggested_title}' (Confidence: {event.confidence_score})")

    seva = IngestedSeva.objects.create(
        ingested_asset=asset,
        raw_text="Archana ticket 501 Rs",
        suggested_name="Special Archana",
        suggested_price=501.00,
        confidence_score=0.88
    )
    print(f"   ✅ Mocked Seva Found: '{seva.suggested_name}' for ₹{seva.suggested_price}")
    
    print("\n--- Success! Next Steps ---")
    print("The real image is now in the database along with mocked AI suggestions.")
    print("In the final application:")
    print("1. Temple Admin opens the 'Admin OCR Review' UI.")
    print("2. They see the image side-by-side with these suggestions.")
    print("3. They click 'Apply', which converts these suggestions into live Catalog Events.")

if __name__ == "__main__":
    # Pick one of the images from your directory
    test_image = "PXL_20251116_071211437.jpg"
    test_ingestion_with_image(test_image)
