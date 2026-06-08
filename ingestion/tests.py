from django.test import TestCase
from django.contrib.auth import get_user_model
from temples.models import Temple
from catalog.models import Event, Seva
from ingestion.models import IngestedAsset, IngestedEvent, IngestedSeva
from django.core.files.uploadedfile import SimpleUploadedFile

User = get_user_model()

class IngestionWorkflowTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(phone='+1234567890', password='testpassword')
        self.temple = Temple.objects.create(name="Test Temple", osm_id=123)
        
        # Create a mock image file
        self.mock_image = SimpleUploadedFile(
            "test_poster.jpg",
            b"file_content",
            content_type="image/jpeg"
        )
        
        # Create Ingested Asset
        self.asset = IngestedAsset.objects.create(
            temple=self.temple,
            uploaded_by=self.user,
            image=self.mock_image,
            status='REVIEW_PENDING'
        )

    def test_ingested_asset_creation(self):
        """Test that an ingested asset is correctly stored."""
        self.assertEqual(self.asset.status, 'REVIEW_PENDING')
        self.assertEqual(self.asset.temple, self.temple)

    def test_ingested_event_creation(self):
        """Test the creation of mocked OCR extraction for an event."""
        ingested_event = IngestedEvent.objects.create(
            ingested_asset=self.asset,
            raw_text="Annual Brahmotsavam 2026",
            suggested_title="Brahmotsavam",
            suggested_type="FESTIVAL",
            confidence_score=0.95
        )
        self.assertEqual(ingested_event.suggested_title, "Brahmotsavam")
        self.assertEqual(ingested_event.ingested_asset, self.asset)
        self.assertTrue(self.asset.ingested_events.exists())

    def test_ingested_seva_creation(self):
        """Test the creation of mocked OCR extraction for a seva."""
        ingested_seva = IngestedSeva.objects.create(
            ingested_asset=self.asset,
            raw_text="Archana - 500 INR",
            suggested_name="Archana",
            suggested_price=500.00,
            confidence_score=0.88
        )
        self.assertEqual(ingested_seva.suggested_price, 500.00)
        self.assertEqual(ingested_seva.ingested_asset, self.asset)

    def test_apply_workflow_mock(self):
        """Test the logical translation from Ingested to Catalog models (Workflow test)."""
        ingested_seva = IngestedSeva.objects.create(
            ingested_asset=self.asset,
            suggested_name="Special Archana",
            suggested_price=1000.00,
            confidence_score=0.90
        )
        
        # Mocking the apply view logic
        self.asset.status = 'APPROVED'
        self.asset.save()
        
        new_seva = Seva.objects.create(
            temple=self.asset.temple,
            name=ingested_seva.suggested_name,
            default_price=ingested_seva.suggested_price
        )
        
        self.assertEqual(new_seva.name, "Special Archana")
        self.assertEqual(new_seva.default_price, 1000.00)
        self.assertEqual(new_seva.temple, self.temple)
