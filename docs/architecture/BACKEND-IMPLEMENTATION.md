# Backend Implementation Guide

## Project Structure

```
redesigned-utsav/
├── utsav/                    # Django project settings
│   ├── settings.py
│   ├── urls.py
│   └── wsgi.py, asgi.py
├── apps/                     # Core domain apps
│   ├── identity/            # User auth, profiles, family
│   ├── temples/             # Temple registry, OSM integration
│   ├── catalog/             # Events, sevas
│   ├── inventory/           # Slots, holds
│   ├── bookings/            # Booking lifecycle
│   ├── payments/           # Payments, donations
│   ├── notifications/      # Notification templates, sending
│   ├── checkin/            # Checkin points, scanning
│   └── ingestion/          # OCR content ingestion
├── docs/                    # Documentation
│   ├── architecture/        # HLD, LLD, Data Flow
│   ├── api/                # API reference
│   ├── processes/          # Sequence diagrams
│   └── user-guides/         # User personas
├── manage.py
└── requirements.txt
```

---

## 1. Setup & Configuration

### 1.1 Environment Variables

```bash
# .env.example
DEBUG=True
SECRET_KEY=your-secret-key-here

# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/utsav_db

# Supabase (Auth + Storage)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_ANON_KEY=xxx
SUPABASE_SERVICE_KEY=xxx

# Notion (Templates)
NOTION_API_KEY=secret_xxx

# Redis (Upstash)
UPSTASH_REDIS_URL=https://xxx.upstash.io
UPSTASH_REDIS_TOKEN=xxx

# OSM (no key needed)
```

### 1.2 requirements.txt Additions

```
Django>=6.0,<7.0
djangorestframework>=3.17,<4.0
django-filter>=25.0,<26.0
dj-database-url>=3.0,<4.0
psycopg2-binary>=2.9,<3.0
Pillow>=10.0,<13.0
requests>=2.31,<3.0
djangorestframework-simplejwt>=5.0,<6.0
phonenumbers>=8.13,<9.0
qrcode>=7.4,<8.0
redis>=5.0,<6.0
celery>=5.3,<6.0
python-dotenv>=1.0,<2.0
```

---

## 2. Core Services Implementation

### 2.1 TempleMapService (temples/services.py)

```python
import math
import requests
from typing import Optional
from decimal import Decimal


class TempleMapService:
    """OpenStreetMap integration for temple discovery"""
    
    NOMINATIM_URL = "https://nominatim.openstreetmap.org"
    OVERPASS_URL = "https://overpass-api.de/api/interpreter"
    USER_AGENT = "UtsavTempleApp/1.0"
    
    def __init__(self):
        self.session = requests.Session()
        self.session.headers.update({"User-Agent": self.USER_AGENT})
    
    def geocode_address(self, city: str, state: str = "India") -> Optional[dict]:
        """Convert city/state to lat/lng using Nominatim"""
        query = f"{city}, {state}"
        params = {"q": query, "format": "json", "limit": 1}
        try:
            resp = self.session.get(
                f"{self.NOMINATIM_URL}/search",
                params=params,
                timeout=10
            )
            resp.raise_for_status()
            data = resp.json()
            if data:
                return {
                    "lat": float(data[0]["lat"]),
                    "lng": float(data[0]["lon"]),
                    "display_name": data[0].get("display_name", "")
                }
        except Exception:
            pass
        return None
    
    def search_osm_temples(
        self, lat: float, lng: float, radius_km: float = 2.0
    ) -> list[dict]:
        """Search for temples near coordinates using Overpass API"""
        radius_m = int(radius_km * 1000)
        query = f"""
        [out:json][timeout:25];
        (
          node["amenity"="place_of_worship"]["religion"="hindu"](around:{radius_m},{lat},{lng});
          way["amenity"="place_of_worship"]["religion"="hindu"](around:{radius_m},{lat},{lng});
        );
        out center;
        """
        try:
            resp = self.session.get(
                self.OVERPASS_URL,
                params={"data": query},
                timeout=30
            )
            resp.raise_for_status()
            data = resp.json()
            temples = []
            for element in data.get("elements", []):
                if element["type"] == "node":
                    t_lat = element["lat"]
                    t_lng = element["lon"]
                elif element["type"] == "way" and "center" in element:
                    t_lat = element["center"]["lat"]
                    t_lng = element["center"]["lon"]
                else:
                    continue
                
                temples.append({
                    "osm_id": element["id"],
                    "osm_type": element["type"],
                    "name": element.get("tags", {}).get("name", "Unknown Temple"),
                    "lat": t_lat,
                    "lng": t_lng,
                    "deity": element.get("tags", {}).get("deity", ""),
                    "addr_city": element.get("tags", {}).get("addr:city", ""),
                    "addr_state": element.get("tags", {}).get("addr:state", ""),
                })
            return temples
        except Exception:
            return []
    
    def find_nearby_temples(
        self, lat: float, lng: float, radius_km: float = 2.0
    ) -> list[dict]:
        """Find temples from OSM within radius, sorted by distance"""
        osm_temples = self.search_osm_temples(lat, lng, radius_km)
        for temple in osm_temples:
            temple["distance_km"] = self._haversine_distance(
                lat, lng, temple["lat"], temple["lng"]
            )
        osm_temples.sort(key=lambda x: x["distance_km"])
        return osm_temples
    
    @staticmethod
    def _haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
        """Calculate distance between two points in km"""
        R = 6371
        phi1, phi2 = math.radians(lat1), math.radians(lat2)
        dphi = math.radians(lat2 - lat1)
        dlambda = math.radians(lon2 - lon1)
        a = math.sin(dphi/2)**2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda/2)**2
        return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
```

### 2.2 BookingService

```python
import uuid
import qrcode
import io
import base64
from datetime import timedelta
from django.utils import timezone
from django.db import transaction


class BookingService:
    """Handles booking lifecycle"""
    
    HOLD_DURATION_MINUTES = 15
    
    @transaction.atomic
    def create_slot_hold(self, user, slot_id: str, quantity: int = 1) -> dict:
        """Create a temporary hold on a slot"""
        from inventory.models import EventSlot, SlotHold
        
        slot = EventSlot.objects.select_for_update().get(id=slot_id)
        
        if slot.available_capacity < quantity:
            raise SlotSoldOutError(
                f"No available capacity. Requested: {quantity}, Available: {slot.available_capacity}"
            )
        
        hold = SlotHold.objects.create(
            event_slot=slot,
            user=user,
            quantity=quantity,
            hold_token=str(uuid.uuid4()),
            status='ACTIVE',
            expires_at=timezone.now() + timedelta(minutes=self.HOLD_DURATION_MINUTES)
        )
        
        slot.capacity_held += quantity
        slot.save()
        
        return {
            'hold_token': hold.hold_token,
            'slot_id': str(slot.id),
            'quantity': quantity,
            'expires_at': hold.expires_at,
            'available_capacity': slot.available_capacity
        }
    
    @transaction.atomic
    def confirm_booking(
        self, user, hold_token: str, attendees: list, source_channel: str = 'APP'
    ) -> dict:
        """Confirm a booking from an active hold"""
        from inventory.models import EventSlot, SlotHold
        from bookings.models import Booking, BookingAttendee
        from payments.models import Payment
        
        hold = SlotHold.objects.select_for_update().get(
            hold_token=hold_token,
            status='ACTIVE'
        )
        
        if hold.expires_at < timezone.now():
            hold.status = 'EXPIRED'
            hold.save()
            raise HoldExpiredError("Slot hold has expired")
        
        slot = hold.event_slot
        
        booking = Booking.objects.create(
            user=user,
            temple=slot.event.temple,
            event_slot=slot,
            seva=slot.seva,
            source_channel=source_channel,
            status='PENDING_PAYMENT',
            total_amount=slot.seva.default_price * hold.quantity
        )
        
        for attendee_data in attendees:
            BookingAttendee.objects.create(
                booking=booking,
                full_name=attendee_data['full_name'],
                gothra=attendee_data.get('gothra', ''),
                nakshatra=attendee_data.get('nakshatra', '')
            )
        
        payment = Payment.objects.create(
            booking_id=str(booking.id),
            user=user,
            temple=booking.temple,
            amount=booking.total_amount,
            status='PENDING'
        )
        
        hold.status = 'CONSUMED'
        hold.save()
        
        slot.capacity_held -= hold.quantity
        slot.save()
        
        return {
            'booking_id': str(booking.id),
            'status': booking.status,
            'total_amount': str(booking.total_amount),
            'payment': {
                'id': str(payment.id),
                'status': payment.status,
                'amount': str(payment.amount)
            }
        }
    
    def generate_qr_code(self, booking) -> str:
        """Generate QR code for booking"""
        import hashlib
        
        secret = "booking-secret-key"  # From settings
        data = f"{booking.id}"
        
        qr = qrcode.QRCode(version=1, box_size=10, border=4)
        qr.add_data(data)
        qr.make(fit=True)
        
        img = qr.make_image(fill_color="black", back_color="white")
        buffer = io.BytesIO()
        img.save(buffer, format='PNG')
        
        return base64.b64encode(buffer.getvalue()).decode()
    
    @transaction.atomic
    def cancel_booking(self, booking_id: str, user) -> dict:
        """Cancel a booking"""
        from bookings.models import Booking
        from inventory.models import EventSlot
        
        booking = Booking.objects.get(id=booking_id, user=user)
        
        if booking.status != 'CONFIRMED':
            raise BookingStateError(f"Cannot cancel booking in status: {booking.status}")
        
        slot = booking.event_slot
        
        if slot.date < timezone.now().date():
            raise CancelWindowPassedError("Cannot cancel past events")
        
        booking.status = 'CANCELLED'
        booking.save()
        
        slot.capacity_reserved -= 1
        slot.save()
        
        return {
            'booking_id': str(booking.id),
            'status': 'CANCELLED',
            'refund_amount': str(booking.total_amount * 0.9)
        }


class SlotSoldOutError(Exception):
    pass


class HoldExpiredError(Exception):
    pass


class BookingStateError(Exception):
    pass


class CancelWindowPassedError(Exception):
    pass
```

### 2.3 PaymentService (Mock)

```python
import uuid
from decimal import Decimal
from django.utils import timezone


class PaymentService:
    """Mock payment gateway for development"""
    
    def initiate_payment(self, booking) -> dict:
        """Create a mock payment"""
        from payments.models import Payment
        
        order_id = f"ORD_{uuid.uuid4().hex[:12].upper()}"
        
        payment = Payment.objects.create(
            booking_id=str(booking.id),
            user=booking.user,
            temple=booking.temple,
            gateway='mock',
            gateway_order_id=order_id,
            amount=booking.total_amount,
            status='PENDING'
        )
        
        return {
            'payment_id': str(payment.id),
            'payment_url': f"/mock-payment?order_id={order_id}",
            'gateway_order_id': order_id,
            'amount': str(payment.amount),
            'currency': 'INR',
            'expires_at': timezone.now() + timezone.timedelta(minutes=30)
        }
    
    def process_webhook(self, gateway: str, order_id: str, status: str, payment_id: str = None) -> dict:
        """Process payment webhook (mock)"""
        from payments.models import Payment
        from bookings.models import Booking
        
        payment = Payment.objects.get(gateway_order_id=order_id)
        
        if status == 'SUCCESS':
            payment.status = 'SUCCESS'
            payment.gateway_payment_id = payment_id or f"PAY_{uuid.uuid4().hex[:12].upper()}"
            payment.paid_at = timezone.now()
            payment.save()
            
            booking = Booking.objects.get(id=payment.booking_id)
            booking.status = 'CONFIRMED'
            booking.save()
            
            return {'status': 'success', 'booking_id': str(booking.id)}
        
        elif status == 'FAILED':
            payment.status = 'FAILED'
            payment.error_message = 'Payment declined'
            payment.save()
            
            return {'status': 'failed', 'payment_id': str(payment.id)}
        
        return {'status': 'unknown'}
```

---

## 3. API Views Implementation

### 3.1 Nearby Temples View

```python
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .services import TempleMapService
from .serializers import NearbyTempleSerializer


class TempleViewSet(viewsets.ModelViewSet):
    
    @action(detail=False, methods=['get'])
    def nearby(self, request):
        """Search temples near user's location using OpenStreetMap."""
        try:
            lat = float(request.query_params.get('lat', 0))
            lng = float(request.query_params.get('lng', 0))
            radius = min(float(request.query_params.get('radius', 2.0)), 10.0)
        except (TypeError, ValueError):
            return Response(
                {'error': 'lat, lng, and radius must be valid numbers'},
                status=400
            )
        
        if not lat or not lng:
            return Response(
                {'error': 'lat and lng are required'},
                status=400
            )
        
        service = TempleMapService()
        temples = service.find_nearby_temples(lat, lng, radius)
        serializer = NearbyTempleSerializer(temples, many=True)
        return Response(serializer.data)
```

### 3.2 Booking Hold View

```python
from rest_framework import status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .services import BookingService, SlotSoldOutError, HoldExpiredError


class BookingHoldView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        service = BookingService()
        
        try:
            slot_id = request.data.get('slot_id')
            quantity = request.data.get('quantity', 1)
            
            result = service.create_slot_hold(
                user=request.user,
                slot_id=slot_id,
                quantity=quantity
            )
            return Response(result, status=status.HTTP_201_CREATED)
        
        except SlotSoldOutError as e:
            return Response(
                {'error': {'code': 'SLOT_SOLD_OUT', 'message': str(e)}},
                status=status.HTTP_409_CONFLICT
            )
        except Exception as e:
            return Response(
                {'error': {'code': 'UNKNOWN', 'message': str(e)}},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
```

---

## 4. Background Tasks (Celery)

### 4.1 Celery Configuration

```python
# utsav/celery.py
from celery import Celery
import os

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'utsav.settings')

app = Celery('utsav')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()


@app.task
def expire_slot_holds():
    """Expire old slot holds every minute"""
    from inventory.models import SlotHold
    from django.utils import timezone
    from django.db import transaction
    
    with transaction.atomic():
        expired = SlotHold.objects.filter(
            status='ACTIVE',
            expires_at__lt=timezone.now()
        ).select_for_update()
        
        for hold in expired:
            hold.status = 'EXPIRED'
            hold.event_slot.capacity_held -= hold.quantity
            hold.event_slot.save()
            hold.save()


@app.task
def send_reminder_notifications():
    """Send 24h and 3h reminders"""
    from bookings.models import Booking
    from notifications.services import NotificationService
    from django.utils import timezone
    from datetime import timedelta
    
    reminder_service = NotificationService()
    
    now = timezone.now()
    
    bookings_24h = Booking.objects.filter(
        status='CONFIRMED',
        event_slot__start_datetime__gte=now,
        event_slot__start_datetime__lte=now + timedelta(hours=25)
    ).exclude(
        notifications__template__key='REMINDER_24H'
    )
    
    for booking in bookings_24h:
        reminder_service.send(booking.user, 'REMINDER_24H', {
            'booking_id': str(booking.id),
            'event_title': booking.event_slot.event.title,
            'event_time': booking.event_slot.start_time
        })
```

### 4.2 Celery Beat Schedule

```python
# utsav/settings.py
CELERY_BEAT_SCHEDULE = {
    'expire-holds-every-minute': {
        'task': 'inventory.tasks.expire_slot_holds',
        'schedule': 60.0,
    },
    'send-reminders': {
        'task': 'notifications.tasks.send_reminder_notifications',
        'schedule': 3600.0,  # Every hour
    },
}
```

---

## 5. Testing

### 5.1 Test Structure

```
tests/
├── __init__.py
├── conftest.py              # pytest fixtures
├── test_identity/
│   ├── test_models.py
│   └── test_views.py
├── test_temples/
│   ├── test_services.py     # OSM service tests
│   └── test_views.py
├── test_bookings/
│   ├── test_services.py     # Booking flow tests
│   └── test_views.py
└── test_payments/
    └── test_mock_gateway.py
```

### 5.2 Example Test

```python
# tests/test_bookings/test_services.py
import pytest
from datetime import timedelta
from django.utils import timezone
from inventory.models import EventSlot, SlotHold
from bookings.services import BookingService, SlotSoldOutError


@pytest.fixture
def event_slot(db):
    from catalog.models import Event, Seva
    from temples.models import Temple
    from django.contrib.auth import get_user_model
    
    temple = Temple.objects.create(name="Test Temple", city="Test City", state="TS")
    user = get_user_model().objects.create_user(phone="+919876543210", password="test")
    
    event = Event.objects.create(
        temple=temple,
        title="Test Event",
        start_datetime=timezone.now() + timedelta(days=7),
        end_datetime=timezone.now() + timedelta(days=7, hours=1),
        status='PUBLISHED'
    )
    
    seva = Seva.objects.create(
        temple=temple,
        name="Test Seva",
        default_price=100.00
    )
    
    slot = EventSlot.objects.create(
        event=event,
        seva=seva,
        date=timezone.now().date() + timedelta(days=7),
        start_time=timezone.now().time(),
        end_time=(timezone.now() + timedelta(hours=1)).time(),
        capacity_total=10,
        capacity_reserved=0,
        capacity_held=0
    )
    
    return slot


def test_create_slot_hold(event_slot):
    from django.contrib.auth import get_user_model
    
    user = get_user_model().objects.get(phone="+919876543210")
    service = BookingService()
    
    result = service.create_slot_hold(user, str(event_slot.id), quantity=1)
    
    assert result['hold_token'] is not None
    assert result['quantity'] == 1
    assert event_slot.capacity_held == 1


def test_slot_sold_out(event_slot):
    from django.contrib.auth import get_user_model
    from inventory.models import SlotHold
    
    user = get_user_model().objects.get(phone="+919876543210")
    
    SlotHold.objects.create(
        event_slot=event_slot,
        user=user,
        quantity=10,
        hold_token='test-token',
        status='ACTIVE',
        expires_at=timezone.now() + timedelta(minutes=15)
    )
    event_slot.capacity_held = 10
    event_slot.save()
    
    service = BookingService()
    
    with pytest.raises(SlotSoldOutError):
        service.create_slot_hold(user, str(event_slot.id), quantity=1)
```

---

## 6. Deployment Checklist

### 6.1 Pre-Deployment

- [ ] All migrations created and tested
- [ ] Environment variables set in production
- [ ] SSL certificates configured
- [ ] Database backups scheduled
- [ ] Redis connection verified
- [ ] OSM rate limiting respected

### 6.2 Production Settings

```python
# production.py
from .settings import *

DEBUG = False

ALLOWED_HOSTS = ['api.templeplatform.com']

DATABASES = {
    'default': dj_database_url.config(
        default=os.environ.get('DATABASE_URL'),
        conn_max_age=600,
        SSL_MODE='require'
    )
}

CACHES = {
    'default': {
        'BACKEND': 'django.core.cache.backends.redis.RedisCache',
        'LOCATION': os.environ.get('UPSTASH_REDIS_URL'),
    }
}

REST_FRAMEWORK['DEFAULT_AUTHENTICATION_CLASSES'] = [
    'rest_framework_simplejwt.authentication.JWTAuthentication',
]

CORS_ALLOWED_ORIGINS = [
    'https://templeplatform.com',
]
```

### 6.3 Docker (Optional)

```dockerfile
# Dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

RUN python manage.py collectstatic --noinput

CMD ["gunicorn", "utsav.wsgi:application", "--bind", "0.0.0.0:8000"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  web:
    build: .
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${UPSTASH_REDIS_URL}
    depends_on:
      - db
  db:
    image: postgres:15
    environment:
      - POSTGRES_DB=utsav
      - POSTGRES_USER=utsav
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
volumes:
  postgres_data:
```
