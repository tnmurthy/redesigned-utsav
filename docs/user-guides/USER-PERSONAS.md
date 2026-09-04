# User Personas & Journeys

## User Types

---

## 1. Devotee (Primary User)

### Profile
- **Age:** 25-65
- **Tech Savvy:** Medium to High
- **Frequency:** Occasional (once a month) to Regular (weekly)
- **Goal:** Easy discovery and booking of temple services

### Demographics
- Urban and semi-urban devotees
- Working professionals
- Family-oriented (often booking for family members)

### Journey: Book a Seva

```
1. DISCOVER
   ├── Open app → See temple feed
   ├── Search nearby temples (OSM integration)
   ├── Browse temples by city/deity
   └── View temple details (photos, sevas, upcoming events)

2. EXPLORE
   ├── Browse upcoming events
   ├── View seva details (price, requirements, availability)
   ├── Check date/time slots
   └── View family member options

3. BOOK
   ├── Select slot → Slot held for 15 minutes
   ├── Add attendees (self + family members)
   ├── Review cart
   └── Initiate payment

4. PAY
   ├── Enter payment details (mock gateway)
   ├── Receive payment confirmation
   └── Receive booking confirmation + QR

5. ATTEND
   ├── Receive reminder (24h, 3h before)
   ├── Arrive at temple
   ├── Scan QR at checkin point
   └── Receive confirmation

6. POST
   ├── Receive thank you notification
   ├── View photo gallery link (future)
   └── Rate experience (future)
```

### Pain Points
- Long queues at temple counters
- Unclear availability of sevas
- Complex booking procedures
- Language barriers
- Payment failures without clear retry path

### Goals
- Quick, frictionless booking
- Clear communication of booking status
- Easy checkin without paperwork
- Timely reminders

---

## 2. Family Bookers

### Profile
- **Scenario:** Booking for entire family (3-6 people)
- **Special needs:** Multiple attendees per booking, gotra/nakshatra for all

### Journey Differences
- Add multiple family members during booking
- Enter astrological details for each member
- Group seating preferences (future)
- Single payment for entire family

---

## 3. Counter Staff

### Profile
- **Age:** 30-60
- **Tech Savvy:** Low to Medium
- **Location:** Temple premises
- **Offline-first requirement:** Critical

### Journey: Walk-in Booking

```
1. Devotee arrives at counter
2. Staff asks: "Which seva do you want?"
3. Staff searches system (filtered view)
4. Staff checks slot availability
5. Staff enters devotee details
6. Staff collects cash
7. Staff marks payment as COUNTER
8. System generates receipt + QR
9. Staff gives QR slip to devotee
```

### Pain Points
- Slow internet connectivity
- Training time for new staff
- Offline mode required
- Receipt printing

### Goals
- Fast transaction completion
- Minimal data entry
- Works without internet
- Simple receipt generation

---

## 4. Temple Manager (Admin)

### Profile
- **Role:** Day-to-day temple operations
- **Access:** Web-based admin dashboard
- **Hours:** Full-time

### Responsibilities

#### Event Management
- Create/edit/delete events
- Set pricing for sevas
- Manage event-specific overrides
- View booking analytics

#### Slot Management
- Create time slots
- Set capacities
- Monitor availability
- Handle waitlists

#### Staff Management
- Add counter staff accounts
- Assign roles
- View staff activity

### Journey: Publish New Event

```
1. Login to admin dashboard
2. Navigate to Events → Create New
3. Enter event details:
   - Title, type, description
   - Start/end datetime
   - Venue area
   - Associated deity
4. Set booking window:
   - Booking opens at: [datetime]
   - Booking closes at: [datetime]
5. Add sevas to event:
   - Select from existing sevas
   - OR create new seva
   - Set price override if needed
   - Set capacity override if needed
6. Create slots:
   - Select dates
   - Set time ranges
   - Set capacity per slot
7. Preview event page
8. Publish event
9. System sends notification to followers (future)
```

---

## 5. Temple Owner

### Profile
- **Role:** Strategic oversight
- **Access:** Web-based admin + mobile for urgent matters
- **Frequency:** Weekly review

### Responsibilities
- Financial oversight
- Policy setting
- Manager appointments
- Problem escalation

### Dashboard Needs
- Revenue reports (daily, weekly, monthly)
- Booking trends
- Popular sevas/events
- Donor recognition (future)
- Tax reporting (future)

---

## 6. DevOps/System Admin

### Profile
- **Role:** Platform maintenance
- **Location:** Remote

### Responsibilities
- Database migrations
- API performance monitoring
- Uptime management
- Security patches
- Backup verification

---

## User Type Comparison

| Feature | Devotee | Counter Staff | Manager | Owner |
|---------|----------|---------------|---------|-------|
| Browse temples | ✅ | ✅ | ✅ | ✅ |
| Book sevas | ✅ | ✅ (on behalf) | ✅ | - |
| Cancel booking | ✅ | ✅ | ✅ | - |
| Create events | - | - | ✅ | - |
| Create sevas | - | - | ✅ | ✅ |
| View all bookings | Own only | Temple | Temple | All |
| Financial reports | - | - | Temple | All |
| Manage staff | - | - | ✅ | ✅ |
| Platform settings | - | - | - | ✅ |

---

## Notification Preferences by User

| User Type | Booking Confirm | Reminder | Checkin | Donation Receipt |
|-----------|-----------------|----------|---------|------------------|
| Devotee | SMS + Push | Push | SMS | Email |
| Counter Staff | - | - | - | - |
| Manager | Email | - | Email | Email |
| Owner | Email | - | Email | Email |

---

## Accessibility Needs

- **Regional language support:** Telugu, Tamil, Hindi (future phases)
- **Large font option:** For elderly users
- **Voice input:** For those with limited typing
- **Low bandwidth mode:** For slower connections
