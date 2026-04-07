# Temple Platform - Sequence Diagrams

## 1. User Registration & Authentication

### 1.1 Phone OTP Registration

```
┌──────┐         ┌─────────┐         ┌─────────┐         ┌─────────┐
│ User │         │ Frontend│         │  API    │         │   DB   │
└──┬───┘         └────┬────┘         └────┬────┘         └────┬────┘
   │                  │                   │                   │
   │ 1. Enter phone   │                   │                   │
   │────────────────>│                   │                   │
   │                  │                   │                   │
   │ 2. Send OTP      │                   │                   │
   │────────────────>│                   │                   │
   │                  │ 3. POST /auth/send-otp               │
   │                  │─────────────────>│                   │
   │                  │                   │ 4. Generate OTP  │
   │                  │                   │─────────────────>│
   │                  │                   │ 5. Store OTP     │
   │                  │                   │─────────────────>│
   │                  │                   │                   │
   │                  │ 6. Return success │                   │
   │                  │<─────────────────│                   │
   │ 7. Show OTP input│                   │                   │
   │<────────────────│                   │                   │
   │                  │                   │                   │
   │ 8. Enter OTP     │                   │                   │
   │────────────────>│                   │                   │
   │                  │ 9. POST /auth/verify-otp             │
   │                  │─────────────────>│                   │
   │                  │                   │ 10. Validate OTP  │
   │                  │                   │─────────────────>│
   │                  │                   │ 11. Create JWT    │
   │                  │                   │─────────────────>│
   │                  │ 12. Return tokens │                   │
   │                  │<─────────────────│                   │
   │ 13. Store tokens │                   │                   │
   │<────────────────│                   │                   │
```

### 1.2 JWT Token Refresh

```
┌──────┐         ┌─────────┐         ┌─────────┐
│ User │         │ Frontend│         │  API    │
└──┬───┘         └────┬────┘         └────┬────┘
   │                  │                   │
   │ 1. API call (access expired)        │
   │────────────────>│                   │
   │                  │ 2. 401 Unauthorized                   │
   │                  │<────────────────│                   │
   │                  │                   │
   │ 3. POST /auth/refresh/               │
   │────────────────>│                   │
   │                  │ 4. Validate refresh token            │
   │                  │─────────────────>│                   │
   │                  │ 5. Return new access token          │
   │                  │<────────────────│                   │
   │ 6. Retry original request           │
   │────────────────>│                   │
```

---

## 2. Temple Discovery

### 2.1 Search Nearby Temples

```
┌──────┐         ┌─────────┐         ┌─────────┐         ┌─────────┐
│ User │         │ Frontend│         │  API    │         │   OSM   │
└──┬───┘         └────┬────┘         └────┬────┘         └────┬────┘
   │                  │                   │                   │
   │ 1. Get location  │                   │                   │
   │────────────────>│                   │                   │
   │                  │                   │                   │
   │ 2. Request nearby temples            │
   │ lat=17.43, lng=78.38, radius=2       │
   │────────────────>│                   │
   │                  │ 3. GET /temples/nearby/              │
   │                  │─────────────────>│                   │
   │                  │                   │ 4. Overpass query │
   │                  │                   │─────────────────>│
   │                  │                   │ 5. Return temples │
   │                  │                   │<─────────────────│
   │                  │                   │                   │
   │                  │ 6. Calculate distances              │
   │                  │─────────────────>│                   │
   │                  │                   │                   │
   │ 7. Display list (sorted by distance)│
   │<────────────────│                   │
```

---

## 3. Booking Flow

### 3.1 Slot Discovery to Booking

```
┌──────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│ User │    │ Frontend│    │  API    │    │   DB    │    │ Payment │
└──┬───┘    └────┬────┘    └────┬────┘    └────┬────┘    └────┬────┘
   │             │             │             │             │
   │ 1. Browse events/temples  │             │             │
   │────────────>│             │             │             │
   │             │             │             │             │
   │ 2. Select slot           │             │             │
   │────────────>│             │             │             │
   │             │             │             │             │
   │ 3. POST /bookings/hold/  │             │             │
   │             │────────────>│             │             │
   │             │             │ 4. Check availability      │
   │             │             │───────────>│             │
   │             │             │ 5. slot.capacity_held++    │
   │             │             │───────────>│             │
   │             │             │ 6. Create SlotHold         │
   │             │             │───────────>│             │
   │             │ 7. Return hold_token     │             │
   │             │<────────────│             │             │
   │ 8. Show checkout UI      │             │             │
   │<────────────│             │             │             │
   │             │             │             │             │
   │ 9. Submit booking + attendees          │             │
   │────────────>│             │             │             │
   │             │             │             │             │
   │ 10. POST /payments/initiate/          │             │
   │             │────────────>│             │             │
   │             │             │ 11. Create Payment (PENDING)│
   │             │             │───────────>│             │
   │             │             │ 12. Return mock payment URL   │
   │             │<────────────│             │             │
   │ 13. Redirect to mock payment          │
   │<────────────│             │             │             │
   │             │             │             │             │
   │ 14. Simulate payment success          │
   │───────────────────────────────────────>│
   │             │             │             │             │
   │ 15. POST /payments/webhook/ (mock)    │
   │             │             │────────────>│             │
   │             │             │ 16. Update Payment SUCCESS   │
   │             │             │───────────>│             │
   │             │             │ 17. Create Booking CONFIRMED │
   │             │             │───────────>│             │
   │             │             │ 18. SlotHold CONSUMED        │
   │             │             │───────────>│             │
   │             │             │ 19. Generate QR             │
   │             │             │───────────>│             │
   │             │             │ 20. Queue notification       │
   │             │             │───────────>│             │
   │             │             │             │             │
   │ 21. Return booking + QR               │
   │<────────────│             │             │             │
```

### 3.2 Booking Cancellation

```
┌──────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│ User │    │ Frontend│    │  API    │    │   DB    │
└──┬───┘    └────┬────┘    └────┬────┘    └────┬────┘
   │             │             │             │
   │ 1. Request cancellation   │             │
   │────────────>│             │             │
   │             │             │             │
   │ 2. POST /bookings/{id}/cancel/         │
   │             │────────────>│             │
   │             │             │ 3. Validate:        │
   │             │             │    - status = CONFIRMED
   │             │             │    - 24h before event
   │             │             │───────────>│         │
   │             │             │ 4. booking.status = CANCELLED
   │             │             │───────────>│         │
   │             │             │ 5. slot.capacity_reserved--
   │             │             │───────────>│         │
   │             │             │ 6. Queue refund if applicable
   │             │             │───────────>│         │
   │             │             │             │
   │ 7. Return success         │             │
   │<────────────│             │             │
```

---

## 4. Checkin Flow

### 4.1 Staff Checkin Scanning

```
┌───────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│ Device│    │  API    │    │   DB    │    │ Notif. │
└───┬───┘    └────┬────┘    └────┬────┘    └────┬────┘
    │             │             │             │
    │ 1. Scan QR  │             │             │
    │────────────>│             │             │
    │             │             │             │
    │ 2. POST /checkin/         │             │
    │   {booking_id, point_id}  │             │
    │────────────>│             │             │
    │             │ 3. Validate booking       │
    │             │───────────>│             │
    │             │ 4. booking.status = CONFIRMED?
    │             │───────────>│             │
    │             │             │             │
    │             │ 5. Create Checkin record  │
    │             │───────────>│             │
    │             │             │             │
    │             │ 6. Send confirmation notif│
    │             │────────────>│────────────>│
    │             │             │             │
    │ 7. Return success + details           │
    │<────────────│             │             │
```

---

## 5. Donation Flow

### 5.1 Make Donation

```
┌──────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│ User │    │ Frontend│    │  API    │    │   DB    │    │ Payment │
└──┬───┘    └────┬────┘    └────┬────┘    └────┬────┘    └────┬────┘
   │             │             │             │             │
   │ 1. Select campaign + amount            │             │
   │────────────>│             │             │             │
   │             │             │             │             │
   │ 2. POST /donations/     │             │             │
   │   {campaign_id, amount} │             │             │
   │             │────────────>│             │             │
   │             │             │ 3. Create Donation (PENDING)           │
   │             │             │───────────>│             │
   │             │             │ 4. Create Payment (PENDING)            │
   │             │             │───────────>│             │
   │             │             │ 5. Return payment URL                 │
   │             │<────────────│             │             │
   │ 6. Complete payment       │             │             │
   │───────────────────────────────────────>│             │
   │             │             │             │             │
   │ 7. POST /payments/webhook/            │
   │             │             │───────────>│             │
   │             │             │ 8. Update Donation COMPLETED        │
   │             │             │───────────>│             │
   │             │             │ 9. Update Payment SUCCESS            │
   │             │             │───────────>│             │
   │             │             │ 10. Generate receipt #               │
   │             │             │───────────>│             │
   │             │             │             │             │
   │ 11. Return receipt         │             │             │
   │<────────────│             │             │             │
```

---

## 6. Event Management Flow

### 6.1 Create Event with Slots

```
┌────────────┐    ┌─────────┐    ┌─────────┐    ┌─────────┐
│   Admin    │    │ Frontend│    │  API    │    │   DB    │
└─────┬──────┘    └────┬────┘    └────┬────┘    └────┬────┘
      │                │             │             │
      │ 1. Create event form         │             │
      │<───────────────│             │             │
      │                │             │             │
      │ 2. POST /events/             │             │
      │   {title, type, dates...}    │             │
      │                │────────────>│             │
      │                │             │ 3. Create Event
      │                │             │───────────>│
      │                │             │             │
      │ 4. Add sevas to event        │
      │   POST /events/{id}/sevas/   │
      │                │────────────>│             │
      │                │             │ 5. Create EventSeva
      │                │             │───────────>│
      │                │             │             │
      │ 6. Create slots (batch)      │
      │   POST /events/{id}/slots/   │
      │   [{date, time, capacity}]   │
      │                │────────────>│             │
      │                │             │ 7. Create EventSlots
      │                │             │───────────>│
      │                │             │             │
      │ 8. Publish event              │
      │   PATCH /events/{id}/        │
      │   {status: 'PUBLISHED'}      │
      │                │────────────>│             │
      │                │             │ 8. Update status
      │                │             │───────────>│
      │                │             │             │
      │ 9. Return success             │
      │<─────────────────────────────│
```
