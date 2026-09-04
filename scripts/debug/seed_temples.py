import os
import django
from decimal import Decimal

# Set up Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'utsav.settings')
django.setup()

from temples.models import Temple
from catalog.models import Event, Seva, EventSeva
from django.utils import timezone
from datetime import timedelta

def seed():
    print("Seeding temples...")
    
    # 1. Birla Mandir
    birla, _ = Temple.objects.update_or_create(
        name="Birla Mandir",
        defaults={
            "city": "Hyderabad",
            "state": "Telangana",
            "country": "India",
            "primary_deity": "Lord Venkateswara",
            "main_language": "Telugu",
            "timezone": "Asia/Kolkata",
            "is_featured": True,
            "popularity_score": 95
        }
    )
    
    # 2. ISKCON Hyderabad
    iskcon, _ = Temple.objects.update_or_create(
        name="ISKCON Hyderabad",
        defaults={
            "city": "Hyderabad",
            "state": "Telangana",
            "country": "India",
            "primary_deity": "Radha Madanmohan",
            "main_language": "English",
            "timezone": "Asia/Kolkata",
            "is_featured": True,
            "popularity_score": 88
        }
    )

    # 3. Chilkur Balaji Temple
    chilkur, _ = Temple.objects.update_or_create(
        name="Chilkur Balaji Temple",
        defaults={
            "city": "Hyderabad",
            "state": "Telangana",
            "country": "India",
            "primary_deity": "Balaji",
            "main_language": "Telugu",
            "timezone": "Asia/Kolkata",
            "is_featured": False,
            "popularity_score": 82
        }
    )

    print("Seeding sevas...")
    archana, _ = Seva.objects.update_or_create(
        temple=birla,
        name="Archana",
        defaults={
            "default_price": Decimal("50.00"),
            "benefit_tags": ["Peace", "Prosperity"]
        }
    )
    
    abhishekam, _ = Seva.objects.update_or_create(
        temple=birla,
        name="Abhishekam",
        defaults={
            "default_price": Decimal("500.00"),
            "benefit_tags": ["Health", "Protection"]
        }
    )

    print("Seeding events...")
    suprabhatam, _ = Event.objects.update_or_create(
        temple=birla,
        title="Suprabhatam",
        defaults={
            "event_type": "POOJA",
            "start_datetime": timezone.now().replace(hour=5, minute=0, second=0),
            "end_datetime": timezone.now().replace(hour=6, minute=0, second=0),
            "status": "PUBLISHED",
            "benefit_tags": ["Peace"],
            "editorial_description": "A soul-stirring morning ritual to awaken the divine presence within and without."
        }
    )

    print("Linking sevas to events...")
    EventSeva.objects.get_or_create(
        event=suprabhatam,
        seva=archana
    )

    print("Seeding complete!")

if __name__ == "__main__":
    seed()
