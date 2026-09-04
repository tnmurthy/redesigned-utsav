# Data Flow Architecture

## 1. System Data Flow Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              EXTERNAL SYSTEMS                                │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐  ┌───────────┐             │
│  │  OpenStreet│  │  Payment  │  │    SMS    │  │   Email   │             │
│  │   Maps    │  │  Gateway  │  │   Gateway │  │  Provider │             │
│  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘  └─────┬─────┘             │
└────────┼──────────────┼──────────────┼──────────────┼─────────────────────┘
         │              │              │              │
         ▼              ▼              ▼              ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              API GATEWAY                                    │
│                         Django REST Framework                                │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │  Identity   │  │  Temples    │  │  Bookings   │  │  Payments   │       │
│  │   Module    │  │   Module    │  │   Module    │  │   Module    │       │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐       │
│  │  Catalog    │  │  Inventory  │  │  Checkin    │  │Notification │       │
│  │   Module    │  │   Module    │  │   Module    │  │   Module    │       │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘       │
└─────────────────────────────────────────────────────────────────────────────┘
         │                                    │
         ▼                                    ▼
┌─────────────────┐                  ┌─────────────────┐
│   PostgreSQL    │                  │     Redis       │
│   (Primary DB)  │                  │   (Upstash)     │
└─────────────────┘                  └─────────────────┘
         │                                    │
         ▼                                    ▼
┌─────────────────┐                  ┌─────────────────┐
│   Supabase     │                  │   File Storage  │
│  (Auth + UGC)  │                  │   (Images)      │
└─────────────────┘                  └─────────────────┘
```

---

## 2. API Request/Response Flow

### 2.1 Standard API Flow

```
Client Request
      │
      ▼
┌─────────────┐
│ Middleware  │  → CORS, CSRF, Auth
└─────────────┘
      │
      ▼
┌─────────────┐
│ Permissions │  → IsAuthenticated, IsOwner, IsAdmin
└─────────────┘
      │
      ▼
┌─────────────┐
│   Throttling│  → Rate limiting per user
└─────────────┘
      │
      ▼
┌─────────────┐
│   Views/    │  → Business logic
│  ViewSets   │
└─────────────┘
      │
      ▼
┌─────────────┐
│ Serializers │  → Validation, Transformation
└─────────────┘
      │
      ▼
┌─────────────┐
│    Models   │  → ORM queries
└─────────────┘
      │
      ▼
┌─────────────┐
│    Database │
└─────────────┘
      │
      ▼
Response ←─┘
```

### 2.2 Error Response Format

```json
{
  "error": {
    "code": "SLOT_SOLD_OUT",
    "message": "No available capacity for this slot",
    "details": {
      "slot_id": "uuid",
      "available": 0,
      "requested": 1
    }
  }
}
```

---

## 3. Authentication Flow

### 3.1 JWT Token Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         AUTHENTICATION FLOW                              │
└─────────────────────────────────────────────────────────────────────────┘

1. Registration:
   
   Phone/Email → Generate OTP → Store in Redis (5 min TTL) → Send OTP
                                                              │
   User enters OTP ────────────────────────────────────────────┘
                          │
                          ▼
   Verify OTP → Create User → Generate JWT Pair → Store Refresh Token
                              │
                              ▼
   Return: { access_token, refresh_token, user }

2. API Requests:
   
   Request + Bearer Token ──→ Validate Access Token ──→ Success → Proceed
                             │
                             └── Expired? ─→ 401 → Refresh Token
                                                │
                                                ▼
                                    Validate Refresh Token
                                                │
                                                ▼
                              New Access Token ←────────────────┘

3. Logout:
   
   Invalidate Refresh Token → Blacklist in Redis
```

### 3.2 Token Storage

| Token | Storage | Expiry | HttpOnly |
|-------|---------|--------|----------|
| Access | Memory/State | 15 min | No |
| Refresh | Cookie | 7 days | Yes |

---

## 4. Booking Data Flow

### 4.1 Slot Hold Flow (Redis + DB)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                        SLOT HOLD LIFECYCLE                               │
└─────────────────────────────────────────────────────────────────────────┘

1. HOLD CREATION:
   
   User selects slot
         │
         ▼
   API: POST /bookings/hold/
         │
         ▼
   ┌─────────────────────────────────────────────────────────────┐
   │ TRANSACTION                                                   │
   │  1. SELECT ... WHERE id = slot_id FOR UPDATE (row lock)     │
   │  2. available = capacity_total - reserved - held            │
   │  3. IF available > 0:                                        │
   │     - INSERT slot_holds (status=ACTIVE, expires_at=now+15m) │
   │     - UPDATE event_slots SET capacity_held = held + 1        │
   │  4. COMMIT                                                   │
   └─────────────────────────────────────────────────────────────┘
         │
         ├── Success → Return { hold_token, expires_at }
         │
         └── Failure (no capacity) → 409 SLOT_SOLD_OUT

2. HOLD MONITORING (Background Job):
   
   Every 1 minute:
   
   SELECT * FROM slot_holds 
   WHERE status = 'ACTIVE' AND expires_at < NOW()
         │
         ▼
   For each expired hold:
   ┌──────────────────────────────────────┐
   │ TRANSACTION                           │
   │  - UPDATE slot_holds SET status = 'EXPIRED'
   │  - UPDATE event_slots SET capacity_held = held - 1
   │  - DELETE slot_holds (optional archive)
   └──────────────────────────────────────┘

3. HOLD CONSUMPTION (Booking Confirmation):
   
   User submits hold_token + payment
         │
         ▼
   ┌─────────────────────────────────────────────────────────────┐
   │ TRANSACTION                                                   │
   │  1. SELECT hold WHERE token = hold_token AND status = 'ACTIVE'│
   │  2. IF NOT FOUND → 410 HOLD_EXPIRED                         │
   │  3. Process payment (mock)                                    │
   │  4. IF payment.success:                                       │
   │     - INSERT bookings (status = CONFIRMED)                   │
   │     - UPDATE slot_holds SET status = 'CONSUMED'              │
   │     - UPDATE event_slots SET held - 1, reserved + 1          │
   │  5. ELSE → Payment failure handling                          │
   └─────────────────────────────────────────────────────────────┘
```

### 4.2 Booking State Machine

```
                    ┌───────────────┐
                    │   INITIATED   │
                    └───────┬───────┘
                            │
                            ▼ Payment initiated
                    ┌───────────────┐
        ┌───────────│PENDING_PAYMENT├───────────┐
        │           └───────────────┘           │
        │ Payment failed                        │ Payment success
        ▼                                      ▼
┌───────────────┐                      ┌───────────────┐
│    FAILED     │                      │   CONFIRMED   │
└───────────────┘                      └───────┬───────┘
                                               │
                          ┌────────────────────┼────────────────────┐
                          │                    │                    │
                          ▼                    ▼                    ▼
                 ┌───────────────┐    ┌───────────────┐    ┌───────────────┐
                 │  CHECKED_IN   │    │   CANCELLED   │    │    EXPIRED    │
                 │   (future)    │    │               │    │  (auto cron)  │
                 └───────────────┘    └───────────────┘    └───────────────┘
```

---

## 5. Payment Data Flow

### 5.1 Mock Payment Gateway Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         PAYMENT FLOW (MOCK)                              │
└─────────────────────────────────────────────────────────────────────────┘

1. INITIATE PAYMENT:
   
   POST /payments/initiate/
   {
     booking_id: "uuid",
     amount: 500.00,
     currency: "INR"
   }
         │
         ▼
   Generate: gateway_order_id = "ORD_" + timestamp + random
   Create Payment record: { status: "PENDING" }
         │
         ▼
   Return: { 
     payment_url: "/mock-payment?order_id=ORD_xxx",
     gateway_order_id: "ORD_xxx"
   }

2. MOCK PAYMENT PAGE:
   
   User sees: "Pay ₹500 for Booking"
   User clicks: "Pay Now" (simulates success)
         │
         ▼
   POST /payments/webhook/
   {
     gateway: "mock",
     order_id: "ORD_xxx",
     status: "SUCCESS",
     payment_id: "PAY_xxx"
   }
         │
         ▼
   Validate webhook signature (mock)
         │
         ▼
   Update Payment: status = "SUCCESS", paid_at = NOW()

3. BOOKING CONFIRMATION:
   
   Webhook handler triggers:
   - Update Booking status = "CONFIRMED"
   - Generate QR code (booking_id + hash)
   - Queue notification

4. FAILED PAYMENT:
   
   If user cancels or payment fails:
   - Update Payment: status = "FAILED", error_code = "USER_CANCELLED"
   - Booking remains PENDING_PAYMENT (retry allowed for 30 min)
   - After 30 min: Booking auto-expires via cron
```

---

## 6. Notification Data Flow

### 6.1 Notification Pipeline

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      NOTIFICATION PIPELINE                               │
└─────────────────────────────────────────────────────────────────────────┘

1. TRIGGER (Event occurs):
   
   Booking confirmed ──┐
   Payment received ───┼──→ NotificationService.create()
   Checkin completed ──┤
   Reminder (cron) ────┘
         │
         ▼
   ┌─────────────────────────────────────────────────────────────┐
   │ 1. Load NotificationTemplate by (temple_id, channel, key)  │
   │ 2. Render template with payload (variables)                 │
   │ 3. Create Notification record (status: QUEUED)             │
   │ 4. Push to channel-specific queue                          │
   └─────────────────────────────────────────────────────────────┘
         │
         ▼
   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
   │ SMS Queue   │  │WhatsApp Queue│ │ Email Queue │
   └─────────────┘  └─────────────┘  └─────────────┘
         │                │                │
         ▼                ▼                ▼
   ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
   │ 2Factor/etc │  │ Twilio/     │  │  SendGrid   │
   │             │  │ WhatsApp BIZ│  │             │
   └─────────────┘  └─────────────┘  └─────────────┘
         │                │                │
         └────────────────┼────────────────┘
                          │
                          ▼
               ┌─────────────────────┐
               │  Update status:     │
               │  SENT / FAILED      │
               │  (with error_msg)   │
               └─────────────────────┘

2. NOTIFICATION TEMPLATE EXAMPLE:
   
   Template Key: BOOKING_CONFIRMATION
   Channel: SMS
   
   Body: "Namaste! Your booking for {{seva_name}} at {{temple_name}} 
          on {{event_date}} at {{event_time}} is confirmed. 
          Booking ID: {{booking_id}}. Show this SMS at entry."
   
   Payload:
   {
     "seva_name": "Gorakshanam",
     "temple_name": "Siddhivinayak Temple",
     "event_date": "2024-01-15",
     "event_time": "10:00 AM",
     "booking_id": "BK-12345"
   }
```

---

## 7. Checkin Data Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         CHECKIN FLOW                                     │
└─────────────────────────────────────────────────────────────────────────┘

1. QR CODE GENERATION:
   
   Booking confirmed ──→ Generate QR containing:
                        {
                          booking_id: "uuid",
                          hash: HMAC(booking_id, secret)
                        }
         │
         ▼
   Store QR metadata in Booking record
         │
         ▼
   Return QR as base64 image

2. CHECKIN PROCESS:
   
   Staff scans QR with mobile device
         │
         ▼
   POST /checkin/
   {
     booking_id: "uuid",
     checkin_point: "MAIN_GATE",
     device_id: "device-uuid"
   }
         │
         ▼
   ┌─────────────────────────────────────────────────────────────┐
   │ 1. Validate booking_id exists                               │
   │ 2. Check booking.status = "CONFIRMED"                      │
   │ 3. Check NOT already checked_in (idemptency)                │
   │ 4. Create Checkin record                                    │
   │ 5. Update Booking.status = "CHECKED_IN" (optional)         │
   │ 6. Queue confirmation notification                          │
   └─────────────────────────────────────────────────────────────┘
         │
         ├── Success → Return { status: "checked_in", time: "..." }
         │
         └── Already checked in → Return { status: "already_checked_in" }
         └── Invalid booking → Return 404
         └── Not confirmed → Return 400
```

---

## 8. OSM Temple Discovery Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    TEMPLE DISCOVERY FLOW (OSM)                          │
└─────────────────────────────────────────────────────────────────────────┘

1. USER LOCATION INPUT:
   
   Option A: GPS coordinates (lat/lng)
   Option B: City name search
   
2. GPS-BASED SEARCH (2km radius):
   
   GET /temples/nearby/?lat=17.43&lng=78.38&radius=2
         │
         ▼
   ┌─────────────────────────────────────────────────────────────┐
   │ 1. Query Overpass API:                                      │
   │    node["amenity"="place_of_worship"]["religion"="hindu"]   │
   │       (around:2000m, 17.43, 78.38)                          │
   │    way["amenity"="place_of_worship"]["religion"="hindu"]   │
   │       (around:2000m, 17.43, 78.38)                          │
   │                                                             │
   │ 2. For each result:                                         │
   │    - Calculate distance (Haversine)                         │
   │    - Match to DB temple by osm_id if exists                 │
   │    - Enrich with DB temple data if matched                  │
   │                                                             │
   │ 3. Sort by distance ascending                               │
   │ 4. Return [{osm_id, name, lat, lng, distance, temple_db_id}]
   └─────────────────────────────────────────────────────────────┘

3. CITY-BASED SEARCH:
   
   GET /temples/search_city/?city=Hyderabad
         │
         ▼
   ┌─────────────────────────────────────────────────────────────┐
   │ 1. Nominatim geocoding:                                     │
   │    "Hyderabad, India" → { lat: 17.38, lng: 78.48 }          │
   │                                                             │
   │ 2. Use coordinates for Overpass query (radius=5km)           │
   │ 3. Same processing as GPS search                            │
   └─────────────────────────────────────────────────────────────┘

4. RESPONSE FORMAT:
   
   [
     {
       "osm_id": 123456,
       "osm_type": "node",
       "name": "Madhava Temple",
       "lat": 17.431,
       "lng": 78.381,
       "distance_km": 0.8,
       "deity": "Lord Madhava",
       "addr_city": "Hyderabad",
       "in_database": true,
       "temple_id": "uuid"  // if matched to DB
     },
     ...
   ]
```

---

## 9. File Upload Flow (Images)

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         FILE UPLOAD FLOW                                │
└─────────────────────────────────────────────────────────────────────────┘

1. UPLOAD REQUEST:
   
   POST /temples/{id}/images/
   Content-Type: multipart/form-data
   File: [image]
         │
         ▼
   ┌─────────────────────────────────────────────────────────────┐
   │ 1. Validate file type (jpg, png, webp)                     │
   │ 2. Validate file size (< 5MB)                               │
   │ 3. Generate unique filename: {uuid}_{timestamp}_{orig}      │
   │ 4. Upload to Supabase Storage:                              │
   │    bucket: "temple-images"                                   │
   │    path: "temples/{temple_id}/{filename}"                    │
   │ 5. Create TempleImage record                                 │
   │ 6. Return { id, url, image_type }                           │
   └─────────────────────────────────────────────────────────────┘

2. IMAGE ACCESS:
   
   GET /media/temples/uuid/image.jpg
         │
         ▼
   CloudFront/CDN → Supabase Storage (cached)
```

---

## 10. Caching Strategy (Redis)

| Data Type | Cache Key Pattern | TTL | Invalidation |
|-----------|-------------------|-----|-------------|
| User Session | `session:{user_id}` | 24h | Logout |
| Slot Availability | `slot:{slot_id}:avail` | 30s | Booking, Cancellation |
| Temple Details | `temple:{temple_id}` | 1h | Update temple |
| Template | `template:{temple_id}:{channel}:{key}` | 1h | Update template |

---

## 11. Database Transaction Patterns

### 11.1 Booking Creation (Serializable)

```python
with transaction.atomic():
    # Lock the slot row
    slot = EventSlot.objects.select_for_update().get(id=slot_id)
    
    # Check capacity
    if slot.available_capacity < quantity:
        raise SlotSoldOut()
    
    # Create booking
    booking = Booking.objects.create(...)
    
    # Update slot
    slot.capacity_reserved += quantity
    slot.save()
```

### 11.2 Slot Hold Expiry (Background)

```python
# Celery task every minute
def expire_holds():
    with transaction.atomic():
        expired = SlotHold.objects.filter(
            status='ACTIVE',
            expires_at__lt=now()
        ).select_for_update()
        
        for hold in expired:
            hold.status = 'EXPIRED'
            hold.event_slot.capacity_held -= hold.quantity
            hold.event_slot.save()
            hold.save()
```
