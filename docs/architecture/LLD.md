# Temple Event Participation Platform - Low Level Design (LLD)

## 1. Database Schema

### 1.1 Identity Module

```sql
-- Custom User Model
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(20) UNIQUE,
    email VARCHAR(254) UNIQUE NOT NULL,
    auth_provider VARCHAR(20) DEFAULT 'phone',
    password VARCHAR(128) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    is_staff BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- User Profile Extension
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(255),
    gender CHAR(1) CHECK (gender IN ('M', 'F', 'O')),
    date_of_birth DATE,
    preferred_language VARCHAR(10) DEFAULT 'en',
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100) DEFAULT 'India',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Family Members for Group Bookings
CREATE TABLE family_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    full_name VARCHAR(255) NOT NULL,
    relationship VARCHAR(20) CHECK (relationship IN ('spouse', 'child', 'parent', 'sibling', 'other')),
    gothra VARCHAR(100),
    nakshatra VARCHAR(100),
    rashi VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Temple Admin Assignments
CREATE TABLE temple_admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    temple_id UUID REFERENCES temples(id) ON DELETE CASCADE,
    role VARCHAR(20) CHECK (role IN ('OWNER', 'MANAGER', 'COUNTER', 'VOLUNTEER_ADMIN')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, temple_id)
);
```

### 1.2 Temple Module

```sql
CREATE TABLE temples (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    osm_id BIGINT NULL,  -- OpenStreetMap ID for deduplication
    name VARCHAR(255) NOT NULL,
    legal_trust_name VARCHAR(255),
    description TEXT,
    address_line1 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    country VARCHAR(100) DEFAULT 'India',
    pincode VARCHAR(20),
    latitude DECIMAL(9, 6),
    longitude DECIMAL(9, 6),
    primary_deity VARCHAR(255),
    main_language VARCHAR(50) DEFAULT 'en',
    contact_phone VARCHAR(20),
    contact_email VARCHAR(254),
    timezone VARCHAR(50) DEFAULT 'Asia/Kolkata',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE temple_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    temple_id UUID UNIQUE REFERENCES temples(id) ON DELETE CASCADE,
    booking_lead_days INT DEFAULT 1,
    max_future_days INT DEFAULT 90,
    offline_quota_percent INT DEFAULT 20,
    temple_url VARCHAR(500),
    social_links JSONB DEFAULT '{}',
    whatsapp_number VARCHAR(20)
);

CREATE TABLE deities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    temple_id UUID REFERENCES temples(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT
);

CREATE TABLE temple_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    temple_id UUID REFERENCES temples(id) ON DELETE CASCADE,
    image VARCHAR(500) NOT NULL,
    image_type VARCHAR(20) CHECK (image_type IN ('COVER', 'GALLERY', 'FLOORPLAN')),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for Temple Module
CREATE INDEX idx_temples_city ON temples(city);
CREATE INDEX idx_temples_state ON temples(state);
CREATE INDEX idx_temples_osm_id ON temples(osm_id) WHERE osm_id IS NOT NULL;
CREATE INDEX idx_temples_lat_lng ON temples(latitude, longitude);
```

### 1.3 Catalog Module

```sql
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    temple_id UUID REFERENCES temples(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    event_type VARCHAR(30) CHECK (event_type IN (
        'FESTIVAL', 'DAILY_SEVA', 'HOMAM', 'ANNADANAM', 'LECTURE', 'ECLIPSE_SPECIAL', 'OTHER'
    )),
    description TEXT,
    deity_id UUID REFERENCES deities(id) ON DELETE SET NULL,
    venue_area VARCHAR(255),
    is_recurring BOOLEAN DEFAULT FALSE,
    recurrence_rule VARCHAR(500),
    start_datetime TIMESTAMPTZ NOT NULL,
    end_datetime TIMESTAMPTZ NOT NULL,
    booking_open_at TIMESTAMPTZ,
    booking_close_at TIMESTAMPTZ,
    max_capacity_default INT,
    status VARCHAR(20) DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE sevas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    temple_id UUID REFERENCES temples(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    default_price DECIMAL(10, 2),
    currency VARCHAR(3) DEFAULT 'INR',
    requires_gotra BOOLEAN DEFAULT FALSE,
    requires_nakshatra BOOLEAN DEFAULT FALSE,
    prasad_included BOOLEAN DEFAULT FALSE,
    max_attendees_per_booking INT DEFAULT 1,
    is_online_available BOOLEAN DEFAULT TRUE,
    is_counter_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE event_sevas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    seva_id UUID REFERENCES sevas(id) ON DELETE CASCADE,
    price_override DECIMAL(10, 2),
    capacity_override INT,
    booking_required BOOLEAN DEFAULT TRUE,
    UNIQUE(event_id, seva_id)
);

-- Indexes for Catalog Module
CREATE INDEX idx_events_temple ON events(temple_id);
CREATE INDEX idx_events_start ON events(start_datetime);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_sevas_temple ON sevas(temple_id);
CREATE INDEX idx_event_sevas_event ON event_sevas(event_id);
```

### 1.4 Inventory Module

```sql
CREATE TABLE event_slots (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    seva_id UUID REFERENCES sevas(id) ON DELETE SET NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    capacity_total INT NOT NULL,
    capacity_reserved INT DEFAULT 0,
    capacity_held INT DEFAULT 0,
    waitlist_capacity INT DEFAULT 0,
    status VARCHAR(20) DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'CLOSED', 'COMPLETED')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE slot_holds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_slot_id UUID REFERENCES event_slots(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    quantity INT DEFAULT 1,
    hold_token VARCHAR(100) UNIQUE NOT NULL,
    status VARCHAR(20) DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'EXPIRED', 'CONSUMED')),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for Inventory Module
CREATE INDEX idx_slots_event ON event_slots(event_id);
CREATE INDEX idx_slots_date ON event_slots(date);
CREATE INDEX idx_slots_status ON event_slots(status);
CREATE INDEX idx_holds_token ON slot_holds(hold_token);
CREATE INDEX idx_holds_expires ON slot_holds(expires_at) WHERE status = 'ACTIVE';
```

### 1.5 Bookings Module

```sql
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE PROTECT,
    temple_id UUID REFERENCES temples(id) ON DELETE PROTECT,
    event_slot_id UUID REFERENCES event_slots(id) ON DELETE PROTECT,
    seva_id UUID REFERENCES sevas(id) ON DELETE PROTECT NULL,
    source_channel VARCHAR(20) DEFAULT 'APP' CHECK (source_channel IN (
        'APP', 'WEB', 'COUNTER', 'KIOSK', 'WHATSAPP'
    )),
    status VARCHAR(20) DEFAULT 'INITIATED' CHECK (status IN (
        'INITIATED', 'PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'EXPIRED', 'FAILED'
    )),
    total_amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE booking_attendees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    family_member_id UUID REFERENCES family_members(id) ON DELETE SET NULL,
    full_name VARCHAR(255) NOT NULL,
    gothra VARCHAR(100),
    nakshatra VARCHAR(100),
    rashi VARCHAR(100),
    age INT,
    gender CHAR(1) CHECK (gender IN ('M', 'F', 'O'))
);

CREATE TABLE booking_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID REFERENCES bookings(id) ON DELETE CASCADE,
    action VARCHAR(30) CHECK (action IN ('STATUS_CHANGE', 'DETAILS_UPDATE')),
    performed_by VARCHAR(255) NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for Bookings Module
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_temple ON bookings(temple_id);
CREATE INDEX idx_bookings_slot ON bookings(event_slot_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_bookings_created ON bookings(created_at);
CREATE INDEX idx_attendees_booking ON booking_attendees(booking_id);
```

### 1.6 Payments Module

```sql
CREATE TABLE donation_campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    temple_id UUID REFERENCES temples(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(20) CHECK (category IN (
        'HUNDI', 'ANNADANAM', 'RENOVATION', 'GO_SHALA', 'OTHER'
    )),
    min_amount DECIMAL(10, 2),
    suggested_amounts JSONB DEFAULT '[]',
    is_recurring_allowed BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE donations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE PROTECT,
    temple_id UUID REFERENCES temples(id) ON DELETE PROTECT,
    campaign_id UUID REFERENCES donation_campaigns(id) ON DELETE PROTECT,
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    mode VARCHAR(20) DEFAULT 'ONLINE' CHECK (mode IN ('ONLINE', 'COUNTER')),
    receipt_number VARCHAR(100) UNIQUE,
    status VARCHAR(20) DEFAULT 'PENDING' CHECK (status IN (
        'PENDING', 'COMPLETED', 'FAILED', 'REFUNDED'
    )),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID,  -- No FK to avoid circular import
    donation_id UUID REFERENCES donations(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE PROTECT,
    temple_id UUID REFERENCES temples(id) ON DELETE PROTECT,
    gateway VARCHAR(20) CHECK (gateway IN ('razorpay', 'paytm', 'stripe', 'mock')),
    gateway_order_id VARCHAR(255),
    gateway_payment_id VARCHAR(255),
    amount DECIMAL(10, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'INR',
    status VARCHAR(20) DEFAULT 'CREATED' CHECK (status IN (
        'CREATED', 'PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'
    )),
    error_code VARCHAR(50),
    error_message TEXT,
    paid_at TIMESTAMPTZ,
    refunded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for Payments Module
CREATE INDEX idx_donations_user ON donations(user_id);
CREATE INDEX idx_donations_temple ON donations(temple_id);
CREATE INDEX idx_donations_campaign ON donations(campaign_id);
CREATE INDEX idx_payments_booking ON payments(booking_id);
CREATE INDEX idx_payments_gateway_order ON payments(gateway_order_id);
```

### 1.7 Notifications Module

```sql
CREATE TABLE notification_templates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    temple_id UUID REFERENCES temples(id) ON DELETE CASCADE NULL,
    channel VARCHAR(20) CHECK (channel IN ('SMS', 'WHATSAPP', 'EMAIL', 'PUSH')),
    key VARCHAR(50) NOT NULL,
    language VARCHAR(10) DEFAULT 'en',
    subject VARCHAR(255),
    body TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(temple_id, channel, key, language)
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    channel VARCHAR(20),
    template_id UUID REFERENCES notification_templates(id) ON DELETE SET NULL,
    payload JSONB DEFAULT '{}',
    status VARCHAR(20) DEFAULT 'QUEUED' CHECK (status IN ('QUEUED', 'SENT', 'FAILED')),
    error_message TEXT,
    sent_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for Notifications Module
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_status ON notifications(status);
CREATE INDEX idx_notifications_created ON notifications(created_at);
```

### 1.8 Checkin Module

```sql
CREATE TABLE checkin_points (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    temple_id UUID REFERENCES temples(id) ON DELETE CASCADE,
    name VARCHAR(30) CHECK (name IN (
        'MAIN_GATE', 'HOMA_MANTAPA', 'ANNADANAM_HALL', 'DARSHAN_QUEUE', 'OTHER'
    )),
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE checkins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL,  -- Indexed for lookup
    checkin_point_id UUID REFERENCES checkin_points(id) ON DELETE PROTECT,
    scanned_by UUID REFERENCES users(id) ON DELETE SET NULL,
    scanned_at TIMESTAMPTZ DEFAULT NOW(),
    device_id VARCHAR(255)
);

-- Indexes for Checkin Module
CREATE INDEX idx_checkins_booking ON checkins(booking_id);
CREATE INDEX idx_checkins_point ON checkins(checkin_point_id);
CREATE INDEX idx_checkins_time ON checkins(scanned_at);
```

---

## 2. API Endpoints

### 2.1 Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/send-otp/` | Send OTP to phone |
| POST | `/api/auth/verify-otp/` | Verify OTP, return JWT |
| POST | `/api/auth/refresh/` | Refresh JWT token |
| POST | `/api/auth/logout/` | Invalidate refresh token |

### 2.2 User & Profile
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me/` | Get current user profile |
| PATCH | `/api/users/me/` | Update profile |
| GET | `/api/users/me/family/` | List family members |
| POST | `/api/users/me/family/` | Add family member |
| DELETE | `/api/users/me/family/{id}/` | Remove family member |

### 2.3 Temples
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/temples/` | List temples (search, filter) |
| POST | `/api/temples/` | Create temple |
| GET | `/api/temples/{id}/` | Temple detail |
| PATCH | `/api/temples/{id}/` | Update temple |
| GET | `/api/temples/nearby/?lat=&lng=&radius=` | Nearby temples (OSM) |
| GET | `/api/temples/search_city/?city=` | Search temples by city |
| GET | `/api/temples/{id}/settings/` | Temple settings |
| PATCH | `/api/temples/{id}/settings/` | Update settings |
| GET | `/api/temples/{id}/admins/` | List temple admins |
| POST | `/api/temples/{id}/admins/` | Add temple admin |
| DELETE | `/api/temples/{id}/admins/{id}/` | Remove admin |

### 2.4 Events & Sevas
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/temples/{id}/events/` | List events |
| POST | `/api/temples/{id}/events/` | Create event |
| GET | `/api/events/{id}/` | Event detail |
| PATCH | `/api/events/{id}/` | Update event |
| GET | `/api/temples/{id}/sevas/` | List sevas |
| POST | `/api/temples/{id}/sevas/` | Create seva |
| GET | `/api/sevas/{id}/` | Seva detail |
| PATCH | `/api/sevas/{id}/` | Update seva |
| GET | `/api/events/{id}/sevas/` | Sevas for event |
| POST | `/api/events/{id}/sevas/` | Add seva to event |

### 2.5 Slots & Inventory
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/temples/{id}/slots/` | List slots |
| POST | `/api/temples/{id}/slots/` | Create slot |
| GET | `/api/events/{id}/slots/` | Slots for event |
| GET | `/api/slots/{id}/` | Slot detail with availability |

### 2.6 Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings/hold/` | Create slot hold |
| POST | `/api/bookings/` | Confirm booking |
| GET | `/api/bookings/{id}/` | Booking detail |
| GET | `/api/bookings/{id}/qr/` | Get booking QR |
| POST | `/api/bookings/{id}/cancel/` | Cancel booking |
| GET | `/api/users/me/bookings/` | User's bookings |

### 2.7 Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/initiate/` | Initiate payment |
| POST | `/api/payments/webhook/` | Payment gateway webhook |
| GET | `/api/bookings/{id}/payment/` | Payment status |
| POST | `/api/donations/` | Create donation |
| GET | `/api/donations/{id}/` | Donation detail |

### 2.8 Checkin
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/temples/{id}/checkin-points/` | List checkin points |
| POST | `/api/checkin/` | Record checkin |
| GET | `/api/bookings/{id}/checkin-status/` | Check if checked in |

### 2.9 Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications/` | User's notifications |
| PATCH | `/api/notifications/{id}/read/` | Mark as read |

---

## 3. Business Logic

### 3.1 Slot Hold Mechanism

```
1. User selects slot
2. System checks: available_capacity > 0
3. If yes:
   - Create SlotHold with unique token
   - Set expires_at = now + 15 minutes
   - Increment slot.capacity_held
   - Return hold_token
4. If no:
   - Return error (sold out)
5. Background job runs every minute:
   - Find holds where expires_at < now AND status = 'ACTIVE'
   - Set status = 'EXPIRED'
   - Decrement slot.capacity_held
```

### 3.2 Booking Creation Flow

```
1. User submits hold_token + attendee details
2. Validate hold_token exists and status = 'ACTIVE'
3. Check slot capacity (accounting for hold)
4. Create Booking with status = 'PENDING_PAYMENT'
5. Create Payment record
6. User completes payment (mock gateway)
7. On payment success:
   - Update Payment status = 'SUCCESS'
   - Update Booking status = 'CONFIRMED'
   - Update SlotHold status = 'CONSUMED'
   - Decrement slot.capacity_held
   - Increment slot.capacity_reserved
   - Generate QR code with booking_id + hash
   - Queue confirmation notification
8. On payment failure:
   - Update Payment status = 'FAILED'
   - Booking remains PENDING (retry allowed)
```

### 3.3 Cancellation Logic

```
1. User requests cancellation
2. Check booking status = 'CONFIRMED'
3. Check event_slot.start_datetime > now + 24 hours (configurable)
4. If within 24 hours: BLOCK cancellation
5. If allowed:
   - Update booking.status = 'CANCELLED'
   - Decrement slot.capacity_reserved
   - Queue refund if payment exists
   - Send cancellation notification
```

### 3.4 OSM Temple Discovery

```
1. User provides lat/lng + radius (default 2km)
2. Query Overpass API:
   - node["amenity"="place_of_worship"]["religion"="hindu"](around:radius,lat,lng)
   - way["amenity"="place_of_worship"]["religion"="hindu"](around:radius,lat,lng)
3. Calculate distance using Haversine formula
4. Sort by distance ascending
5. Optionally match to DB temples by osm_id
6. Return combined results with distance
```

---

## 4. Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `SLOT_SOLD_OUT` | 409 | No available capacity |
| `HOLD_EXPIRED` | 410 | Slot hold has expired |
| `HOLD_NOT_FOUND` | 404 | Invalid hold token |
| `BOOKING_NOT_FOUND` | 404 | Invalid booking ID |
| `PAYMENT_FAILED` | 402 | Payment declined |
| `CANCEL_WINDOW_PASSED` | 403 | Too late to cancel |
| `INVALID_OTP` | 401 | Wrong OTP code |
| `TEMPLATE_NOT_FOUND` | 404 | Notification template missing |

---

## 5. Notification Templates

| Key | Channel | Trigger |
|-----|---------|---------|
| `BOOKING_CONFIRMATION` | All | Booking confirmed |
| `PAYMENT_SUCCESS` | All | Payment received |
| `PAYMENT_FAILED` | All | Payment declined |
| `REMINDER_24H` | All | 24 hours before event |
| `REMINDER_3H` | All | 3 hours before event |
| `CANCELLED` | All | Booking cancelled |
| `CHECKIN_SUCCESS` | All | Checkin completed |
| `DONATION_RECEIPT` | All | Donation completed |

---

## 6. Security Implementation

### 6.1 JWT Tokens
- Access token expiry: 15 minutes
- Refresh token expiry: 7 days
- Tokens stored in httpOnly cookies
- CSRF protection via SameSite cookie

### 6.2 Permission Matrix

| Role | Temples | Events | Bookings | Payments | Reports |
|------|---------|--------|----------|----------|---------|
| Devotee | Read | Read | Own | Own | - |
| Counter | Read | Read | Create | Create | - |
| Manager | Read/Write | Read/Write | Read/Write | Read/Write | Read |
| Owner | Full | Full | Full | Full | Full |

### 6.3 RLS Policies (Supabase)

```sql
-- Users can only read their own bookings
CREATE POLICY "Users read own bookings" ON bookings
    FOR SELECT USING (auth.uid() = user_id);

-- Temple admins can read bookings for their temple
CREATE POLICY "Admins read temple bookings" ON bookings
    FOR SELECT USING (
        temple_id IN (SELECT temple_id FROM temple_admins WHERE user_id = auth.uid())
    );
```
