# API Reference

Base URL: `/api/v1/`

---

## Authentication

### Send OTP
```
POST /api/auth/send-otp/
```

**Request:**
```json
{
  "phone": "+919876543210"
}
```

**Response (200):**
```json
{
  "message": "OTP sent successfully",
  "expires_in": 300
}
```

---

### Verify OTP
```
POST /api/auth/verify-otp/
```

**Request:**
```json
{
  "phone": "+919876543210",
  "otp": "123456"
}
```

**Response (200):**
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "user": {
    "id": "uuid",
    "phone": "+919876543210",
    "email": "user@example.com"
  },
  "expires_in": 900
}
```

---

### Refresh Token
```
POST /api/auth/refresh/
```

**Request:**
```json
{
  "refresh_token": "eyJ..."
}
```

---

### Logout
```
POST /api/auth/logout/
```

**Request:**
```json
{
  "refresh_token": "eyJ..."
}
```

---

## User Profile

### Get Current User
```
GET /api/users/me/
```

**Response (200):**
```json
{
  "id": "uuid",
  "phone": "+919876543210",
  "email": "user@example.com",
  "profile": {
    "full_name": "Ravi Kumar",
    "gender": "M",
    "date_of_birth": "1990-05-15",
    "preferred_language": "en",
    "city": "Hyderabad",
    "state": "Telangana",
    "country": "India"
  }
}
```

---

### Update Profile
```
PATCH /api/users/me/
```

**Request:**
```json
{
  "profile": {
    "full_name": "Ravi Kumar",
    "preferred_language": "te"
  }
}
```

---

### List Family Members
```
GET /api/users/me/family/
```

**Response (200):**
```json
{
  "count": 2,
  "results": [
    {
      "id": "uuid",
      "full_name": "Lakshmi Kumar",
      "relationship": "spouse",
      "gothra": "Kashyapa",
      "nakshatra": "Rohini",
      "rashi": "Vrishabha"
    }
  ]
}
```

---

### Add Family Member
```
POST /api/users/me/family/
```

**Request:**
```json
{
  "full_name": "Karthik Kumar",
  "relationship": "child",
  "gothra": "Kashyapa",
  "nakshatra": "Pushya",
  "rashi": "Mithuna"
}
```

---

## Temples

### List Temples
```
GET /api/temples/
```

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `city` | string | Filter by city |
| `deity` | string | Filter by primary deity |
| `search` | string | Search name/city |
| `page` | int | Page number |
| `page_size` | int | Items per page (default 20) |

**Response (200):**
```json
{
  "count": 45,
  "next": "/api/temples/?page=2",
  "previous": null,
  "results": [
    {
      "id": "uuid",
      "name": "Siddhivinayak Temple",
      "city": "Mumbai",
      "state": "Maharashtra",
      "primary_deity": "Ganesha",
      "latitude": 19.0760,
      "longitude": 72.8777,
      "main_language": "mr",
      "images": [
        {
          "id": "uuid",
          "image": "/media/temples/uuid/cover.jpg",
          "image_type": "COVER"
        }
      ]
    }
  ]
}
```

---

### Get Temple Detail
```
GET /api/temples/{id}/
```

---

### Search Nearby Temples
```
GET /api/temples/nearby/
```

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `lat` | float | Yes | Latitude |
| `lng` | float | Yes | Longitude |
| `radius` | float | No | Radius in km (default 2, max 10) |

**Response (200):**
```json
{
  "count": 5,
  "results": [
    {
      "osm_id": 123456,
      "name": "Madhava Temple",
      "lat": 17.431,
      "lng": 78.381,
      "distance_km": 0.8,
      "deity": "Lord Madhava",
      "addr_city": "Hyderabad"
    }
  ]
}
```

---

### Search Temples by City
```
GET /api/temples/search_city/
```

**Query Parameters:**
| Param | Type | Required | Description |
|-------|------|----------|-------------|
| `city` | string | Yes | City name |
| `state` | string | No | State (default: "India") |

---

### Temple Settings
```
GET /api/temples/{temple_id}/settings/
PATCH /api/temples/{temple_id}/settings/
```

**Response (200):**
```json
{
  "booking_lead_days": 1,
  "max_future_days": 90,
  "offline_quota_percent": 20,
  "temple_url": "https://temple.org",
  "social_links": {
    "facebook": "https://facebook.com/temple",
    "instagram": "https://instagram.com/temple"
  },
  "whatsapp_number": "+919876543210"
}
```

---

## Events

### List Events for Temple
```
GET /api/temples/{temple_id}/events/
```

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `status` | string | Filter by status (PUBLISHED, DRAFT, ARCHIVED) |
| `type` | string | Filter by event type |
| `from_date` | date | Events from this date |

**Response (200):**
```json
{
  "count": 10,
  "results": [
    {
      "id": "uuid",
      "title": "Ganesh Chaturthi",
      "event_type": "FESTIVAL",
      "start_datetime": "2024-09-07T06:00:00Z",
      "end_datetime": "2024-09-07T22:00:00Z",
      "booking_open_at": "2024-08-01T00:00:00Z",
      "booking_close_at": "2024-09-06T18:00:00Z",
      "status": "PUBLISHED",
      "deity": {
        "name": "Ganesha"
      }
    }
  ]
}
```

---

### Get Event Detail
```
GET /api/events/{id}/
```

**Response (200):**
```json
{
  "id": "uuid",
  "temple": {
    "id": "uuid",
    "name": "Siddhivinayak Temple"
  },
  "title": "Ganesh Chaturthi",
  "event_type": "FESTIVAL",
  "description": "Celebration of Lord Ganesha's birthday",
  "deity": {
    "id": "uuid",
    "name": "Ganesha"
  },
  "venue_area": "Main Hall",
  "start_datetime": "2024-09-07T06:00:00Z",
  "end_datetime": "2024-09-07T22:00:00Z",
  "booking_open_at": "2024-08-01T00:00:00Z",
  "booking_close_at": "2024-09-06T18:00:00Z",
  "event_sevas": [
    {
      "seva": {
        "id": "uuid",
        "name": "Pujari Service",
        "default_price": "500.00"
      },
      "price_override": null,
      "booking_required": true
    }
  ],
  "slots": [
    {
      "id": "uuid",
      "date": "2024-09-07",
      "start_time": "06:00:00",
      "end_time": "08:00:00",
      "capacity_total": 100,
      "available_capacity": 45,
      "status": "OPEN"
    }
  ]
}
```

---

## Sevas

### List Sevas for Temple
```
GET /api/temples/{temple_id}/sevas/
```

**Response (200):**
```json
{
  "count": 15,
  "results": [
    {
      "id": "uuid",
      "name": "Gorakshanam",
      "description": "Feeding the cows",
      "default_price": "250.00",
      "currency": "INR",
      "requires_gotra": true,
      "requires_nakshatra": false,
      "prasad_included": true,
      "max_attendees_per_booking": 1,
      "is_online_available": true
    }
  ]
}
```

---

## Slots

### List Slots for Event
```
GET /api/events/{event_id}/slots/
```

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `date` | date | Filter by date |
| `status` | string | OPEN, CLOSED, COMPLETED |

**Response (200):**
```json
{
  "count": 8,
  "results": [
    {
      "id": "uuid",
      "seva": {
        "id": "uuid",
        "name": "Pujari Service"
      },
      "date": "2024-09-07",
      "start_time": "06:00:00",
      "end_time": "08:00:00",
      "capacity_total": 100,
      "capacity_reserved": 55,
      "capacity_held": 5,
      "available_capacity": 40,
      "status": "OPEN"
    }
  ]
}
```

---

## Bookings

### Create Slot Hold
```
POST /api/bookings/hold/
```

**Request:**
```json
{
  "slot_id": "uuid",
  "quantity": 2
}
```

**Response (201):**
```json
{
  "hold_token": "abc123xyz",
  "slot_id": "uuid",
  "quantity": 2,
  "expires_at": "2024-01-15T10:15:00Z",
  "available_capacity": 38
}
```

**Error (409 - Slot Sold Out):**
```json
{
  "error": {
    "code": "SLOT_SOLD_OUT",
    "message": "No available capacity for this slot"
  }
}
```

---

### Confirm Booking
```
POST /api/bookings/
```

**Request:**
```json
{
  "hold_token": "abc123xyz",
  "attendees": [
    {
      "full_name": "Ravi Kumar",
      "gothra": "Kashyapa",
      "nakshatra": "Rohini"
    },
    {
      "full_name": "Lakshmi Kumar",
      "gothra": "Kashyapa",
      "nakshatra": "Rohini"
    }
  ]
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "status": "PENDING_PAYMENT",
  "total_amount": "500.00",
  "currency": "INR",
  "event_slot": {
    "id": "uuid",
    "date": "2024-09-07",
    "start_time": "06:00:00"
  },
  "seva": {
    "id": "uuid",
    "name": "Pujari Service"
  },
  "attendees": [...],
  "payment": {
    "id": "uuid",
    "status": "PENDING",
    "amount": "500.00"
  }
}
```

---

### Get Booking
```
GET /api/bookings/{id}/
```

**Response (200):**
```json
{
  "id": "uuid",
  "status": "CONFIRMED",
  "total_amount": "500.00",
  "currency": "INR",
  "qr_code": "data:image/png;base64,...",
  "event_slot": {
    "date": "2024-09-07",
    "start_time": "06:00:00",
    "event": {
      "title": "Ganesh Chaturthi"
    }
  },
  "temple": {
    "name": "Siddhivinayak Temple"
  },
  "attendees": [
    {
      "full_name": "Ravi Kumar"
    }
  ],
  "created_at": "2024-01-15T10:00:00Z"
}
```

---

### Get Booking QR
```
GET /api/bookings/{id}/qr/
```

**Response (200):**
```json
{
  "qr_code": "data:image/png;base64,...",
  "booking_id": "uuid",
  "expires_at": null
}
```

---

### Cancel Booking
```
POST /api/bookings/{id}/cancel/
```

**Response (200):**
```json
{
  "id": "uuid",
  "status": "CANCELLED",
  "refund_amount": "450.00",
  "message": "Booking cancelled. Refund will be processed in 5-7 business days."
}
```

---

### List User Bookings
```
GET /api/users/me/bookings/
```

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `status` | string | Filter by status |
| `from_date` | date | Bookings from date |

---

## Payments

### Initiate Payment
```
POST /api/payments/initiate/
```

**Request:**
```json
{
  "booking_id": "uuid"
}
```

**Response (200):**
```json
{
  "payment_id": "uuid",
  "payment_url": "/mock-payment?order_id=ORD_xxx",
  "gateway_order_id": "ORD_xxx",
  "amount": "500.00",
  "currency": "INR",
  "expires_at": "2024-01-15T10:30:00Z"
}
```

---

### Payment Webhook
```
POST /api/payments/webhook/
```

**Mock Request:**
```json
{
  "gateway": "mock",
  "order_id": "ORD_xxx",
  "status": "SUCCESS",
  "payment_id": "PAY_xxx"
}
```

---

### Get Payment Status
```
GET /api/bookings/{booking_id}/payment/
```

**Response (200):**
```json
{
  "id": "uuid",
  "status": "SUCCESS",
  "amount": "500.00",
  "paid_at": "2024-01-15T10:20:00Z"
}
```

---

## Donations

### Create Donation
```
POST /api/donations/
```

**Request:**
```json
{
  "campaign_id": "uuid",
  "amount": "1000.00",
  "mode": "ONLINE"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "amount": "1000.00",
  "status": "PENDING",
  "campaign": {
    "name": "Annadanam Fund"
  },
  "payment": {
    "id": "uuid",
    "status": "PENDING"
  }
}
```

---

### Get Donation
```
GET /api/donations/{id}/
```

---

## Checkin

### List Checkin Points
```
GET /api/temples/{temple_id}/checkin-points/
```

**Response (200):**
```json
{
  "count": 3,
  "results": [
    {
      "id": "uuid",
      "name": "MAIN_GATE",
      "description": "Main temple entrance"
    }
  ]
}
```

---

### Record Checkin
```
POST /api/checkin/
```

**Request:**
```json
{
  "booking_id": "uuid",
  "checkin_point": "MAIN_GATE",
  "device_id": "device-123"
}
```

**Response (201):**
```json
{
  "id": "uuid",
  "booking_id": "uuid",
  "checkin_point": "MAIN_GATE",
  "scanned_at": "2024-09-07T06:30:00Z",
  "status": "success"
}
```

---

### Checkin Status
```
GET /api/bookings/{booking_id}/checkin-status/
```

**Response (200):**
```json
{
  "checked_in": true,
  "checked_in_at": "2024-09-07T06:30:00Z",
  "checkin_point": "MAIN_GATE"
}
```

---

## Notifications

### List Notifications
```
GET /api/notifications/
```

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| `status` | string | QUEUED, SENT, FAILED |
| `channel` | string | SMS, WHATSAPP, EMAIL |

**Response (200):**
```json
{
  "count": 5,
  "results": [
    {
      "id": "uuid",
      "channel": "SMS",
      "status": "SENT",
      "template_key": "BOOKING_CONFIRMATION",
      "payload": {
        "seva_name": "Gorakshanam"
      },
      "sent_at": "2024-01-15T10:00:00Z"
    }
  ]
}
```

---

### Mark as Read
```
PATCH /api/notifications/{id}/
```

**Request:**
```json
{
  "status": "READ"
}
```

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `SLOT_SOLD_OUT` | 409 | No capacity available |
| `HOLD_EXPIRED` | 410 | Hold token expired |
| `HOLD_NOT_FOUND` | 404 | Invalid hold token |
| `BOOKING_NOT_FOUND` | 404 | Booking does not exist |
| `PAYMENT_FAILED` | 402 | Payment declined |
| `PAYMENT_TIMEOUT` | 408 | Payment window expired |
| `CANCEL_WINDOW_PASSED` | 403 | Too late to cancel |
| `INVALID_OTP` | 401 | Wrong OTP code |
| `OTP_EXPIRED` | 401 | OTP has expired |
| `ALREADY_CHECKED_IN` | 409 | Booking already used |
| `TEMPLATE_NOT_FOUND` | 404 | Notification template missing |
| `TEMPLE_NOT_FOUND` | 404 | Temple does not exist |
| `EVENT_NOT_FOUND` | 404 | Event does not exist |
| `PERMISSION_DENIED` | 403 | Not authorized for this action |
