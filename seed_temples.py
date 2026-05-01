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
    birla, _ = Temple.objects.get_or_create(
        name="Birla Mandir",
        city="Hyderabad",
        state="Telangana",
        defaults={
            "country": "India",
            "primary_deity": "Lord Venkateswara",
            "main_language": "Telugu",
            "timezone": "Asia/Kolkata"
        }
    )
    
    # 2. ISKCON Hyderabad
    iskcon, _ = Temple.objects.get_or_create(
        name="ISKCON Hyderabad",
        city="Hyderabad",
        state="Telangana",
        defaults={
            "country": "India",
            "primary_deity": "Radha Madanmohan",
            "main_language": "English",
            "timezone": "Asia/Kolkata"
        }
    )

    # 3. Chilkur Balaji Temple
    chilkur, _ = Temple.objects.get_or_create(
        name="Chilkur Balaji Temple",
        city="Hyderabad",
        state="Telangana",
        defaults={
            "country": "India",
            "primary_deity": "Balaji",
            "main_language": "Telugu",
            "timezone": "Asia/Kolkata"
        }
    )

    print("Seeding sevas...")
    archana, _ = Seva.objects.get_or_create(
        temple=birla,
        name="Archana",
        defaults={"default_price": Decimal("50.00")}
    )
    
    abhishekam, _ = Seva.objects.get_or_create(
        temple=birla,
        name="Abhishekam",
        defaults={"default_price": Decimal("500.00")}
    )

    print("Seeding events...")
    suprabhatam, _ = Event.objects.get_or_create(
        temple=birla,
        title="Suprabhatam",
        defaults={
            "event_type": "POOJA",
            "start_datetime": timezone.now().replace(hour=5, minute=0, second=0),
            "end_datetime": timezone.now().replace(hour=6, minute=0, second=0),
            "status": "PUBLISHED"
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
