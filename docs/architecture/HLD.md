# Temple Event Participation Platform - High Level Design (HLD)

## 1. Platform Overview

**Purpose:** A multi-temple event participation platform enabling devotees to discover temples, book sevas/events, make donations, and check-in at temples.

**Target Users:**
- **Devotees** - Browse temples, book events, donate, receive notifications
- **Temple Administrators** - Manage events, sevas, view analytics, handle counter bookings
- **Counter Staff** - Book slots on behalf of devotees without smartphone access
- **System Administrators** - Manage platform-wide settings

---

## 2. System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FRONTEND                                  │
│              Next.js (React 19 + TypeScript)                    │
│                   + Tailwind CSS + Supabase                      │
└─────────────────────────────────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│                        BACKEND                                   │
│              Django 6.0 + Django REST Framework                   │
│                   Python 3.11+                                    │
└─────────────────────────────────────────────────────────────────┘
                                 │
                    ┌────────────┴────────────┐
                    ▼                         ▼
           ┌─────────────┐           ┌─────────────┐
           │  PostgreSQL │           │  Supabase    │
           │  (Primary)  │           │  (Auth/UGC) │
           └─────────────┘           └─────────────┘
```

---

## 3. Technology Stack

### Backend
| Component | Technology |
|-----------|------------|
| Framework | Django 6.0 + Django REST Framework 3.17 |
| Database | PostgreSQL 15+ |
| Cache | Redis (Upstash) |
| Task Queue | Celery (future) |
| Auth | JWT via djangorestframework-simplejwt |
| Maps | OpenStreetMap (Nominatim + Overpass API) |

### Frontend
| Component | Technology |
|-----------|------------|
| Framework | Next.js 16.2 (App Router) |
| UI | React 19 + Tailwind CSS 4 |
| Auth | Supabase SSR |
| State | React Context + Server Components |
| Forms | React Hook Form |

### Infrastructure
| Component | Technology |
|-----------|------------|
| Hosting | Vercel (frontend) + Railway/Render (backend) |
| Database | Supabase (PostgreSQL) |
| File Storage | Supabase Storage |
| Maps | OpenStreetMap (free) |
| Notifications | Notion (templates) + external providers |

---

## 4. Domain Model

### Core Entities

```
User
├── UserProfile (1:1) - extended profile
├── FamilyMember (1:N) - family members for group bookings
└── TempleAdmin (1:N) - admin roles across temples

Temple
├── TempleSettings (1:1)
├── Deity (1:N)
├── TempleImage (1:N)
├── TempleAdmin (1:N) - staff managing this temple
├── Event (1:N)
├── Seva (1:N)
├── DonationCampaign (1:N)
├── CheckinPoint (1:N)
└── IngestedAsset (1:N) - OCR processed content

Event
├── EventSeva (1:N) - sevas offered at this event
└── EventSlot (1:N) - available time slots

Seva
├── EventSeva (1:N)
├── EventSlot (1:N)
└── Booking (1:N)

EventSlot
├── Booking (1:N)
└── SlotHold (1:N) - temporary holds during checkout

Booking
├── BookingAttendee (1:N)
├── BookingAuditLog (1:N)
└── Payment (1:N via booking_id)

DonationCampaign
└── Donation (1:N)

Donation
└── Payment (1:N via donation_id)

NotificationTemplate
└── Notification (1:N)
```

---

## 5. Key Modules

### 5.1 Identity Module
**Purpose:** User authentication and profile management

**Features:**
- Phone + email registration
- OTP verification (mock for development)
- JWT token authentication
- Family member management
- User profile with astrological details

### 5.2 Temple Module
**Purpose:** Temple registry and discovery

**Features:**
- Temple CRUD operations
- OpenStreetMap integration for nearby search
- Geocoding (city → coordinates)
- Nearby temple discovery (2km radius)
- Temple admin assignment
- Deity and image management

### 5.3 Catalog Module
**Purpose:** Events and sevas management

**Features:**
- Event creation with types (Festival, Homam, Annadanam, etc.)
- Recurring event support (RRULE)
- Seva definitions with pricing
- Event-specific pricing overrides
- Booking windows (open/close dates)

### 5.4 Inventory Module
**Purpose:** Slot and capacity management

**Features:**
- Event slots (date + time + capacity)
- Real-time availability tracking
- Slot holds (15-minute expiry)
- Waitlist support
- Capacity reserved vs held tracking

### 5.5 Bookings Module
**Purpose:** Booking lifecycle management

**Features:**
- Booking creation from slot holds
- Multi-attendee support
- Booking status workflow (Initiated → Pending Payment → Confirmed)
- QR code generation
- Booking audit logging
- Source channel tracking (APP, WEB, COUNTER, KIOSK)

### 5.6 Payments Module
**Purpose:** Payment and donation processing

**Features:**
- Payment initiation and webhook handling
- Multiple gateway support (Razorpay, Paytm, Stripe)
- Donation campaigns with suggested amounts
- Receipt number generation
- Refund handling

### 5.7 Checkin Module
**Purpose:** Event attendance verification

**Features:**
- Checkin point setup (Main Gate, Homa Mantapa, etc.)
- QR code scanning
- Device-based checkin tracking
- Attendance without booking (walk-in)

### 5.8 Notifications Module
**Purpose:** Multi-channel notifications

**Features:**
- Template-based messaging
- Multi-channel (SMS, WhatsApp, Email, Push)
- Notification queue
- Delivery status tracking

### 5.9 Ingestion Module
**Purpose:** OCR-based content ingestion

**Features:**
- Image upload (boards, posters, PDFs)
- OCR text extraction
- AI-suggested event/seva details
- Confidence scoring
- Review workflow

---

## 6. Data Flow

### 6.1 Temple Discovery Flow
```
User Location → OSM Nearby Search → Filter DB Temples → Return Results with Distance
```

### 6.2 Booking Flow
```
1. User browses temple events
2. User selects slot
3. System creates SlotHold (15 min expiry)
4. User fills attendee details
5. User initiates payment
6. Payment gateway (mock) → Success
7. SlotHold → Consumed
8. Booking created with CONFIRMED status
9. QR code generated
10. Notification sent
```

### 6.3 Checkin Flow
```
1. Devotee arrives at temple
2. Staff scans booking QR
3. System validates booking status
4. Checkin record created
5. Attendance confirmed
```

---

## 7. Security Considerations

- **RLS (Row Level Security)** on Supabase tables
- **JWT tokens** with short expiry + refresh tokens
- **Phone OTP** for verification (mock in dev)
- **HTTPS** enforced on all endpoints
- **Input validation** via DRF serializers
- **SQL injection** prevented via Django ORM
- **CSRF** protection on session auth

---

## 8. Scalability Notes

- **Read replicas** for temple/event listing queries
- **Redis cache** for slot availability (reduce DB hits)
- **CDN** for static assets and images
- **Async tasks** (Celery) for notifications and report generation
- **Database indexing** on (temple_id, date) for slot queries

---

## 9. Future Enhancements

- Live darshan streaming
- PWA for offline counter mode
- Multi-language support (Telugu, Tamil, Hindi)
- Loyalty/reward points
- Volunteer management
- Photo gallery with AI tagging
- Integration with temple hardware (crowd sensors)
