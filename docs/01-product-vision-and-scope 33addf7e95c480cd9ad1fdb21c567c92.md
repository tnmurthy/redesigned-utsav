# 01-product-vision-and-scope

# Temple Event Participation Platform

## Purpose

Create a multi-tenant “BookMyShow for temples” that digitizes temple events, sevas, and schedules and makes it easy for devotees to discover, book, donate, and participate both online and in person.

## Goals

- Increase participation and footfall for temples by making events easily discoverable and bookable.
- Simplify temple operations for sevas, homas, annadanam, and festivals.
- Provide transparent digital records for bookings, donations, and attendance.
- Support both online bookings and at-counter operations with a single source of truth.

## Non-goals (for MVP)

- No complex travel planning, hotels, or transport aggregation.
- No generic e-commerce; focus only on temple-related services.
- No fully fledged accounting system (only exports and basic reports).

## Key user types

- Devotee
- Temple admin / trust member
- Volunteer / gate staff
- Platform operator (you / core team)

## MVP scope (v1)

- Temple listing and profiles (limited to a few cities/temples).
- Event and seva catalog per temple.
- Slot-based booking for selected events/sevas.
- Online payments (one gateway) + basic cancellations.
- Donations to a few campaigns per temple.
- Digital confirmation + QR code + reminders.
- Admin console for events, slots, and bookings.

# Temple Portal App PRD

## 1. Product overview

The temple portal app is a mobile-first and web-supported platform that helps devotees discover temples, watch live darshan, book pujas and donations, read temple history, and receive updates. It also gives temple administrators tools to manage services, payments, content, and analytics so they can improve operational efficiency and track footfall growth.

## 2. Goals

- Increase temple footfall through digital discovery, reminders, and conversion-friendly booking flows.
- Reduce booking friction for puja, darshan, prasad, and donation services.
- Improve trust and transparency through instant receipts and reporting.
- Help temple staff manage services from a unified dashboard.
- Measure app-driven engagement and estimate conversion to physical visits.

## 3. Success metrics

- App installs and monthly active users.
- Live darshan views per temple.
- Puja and donation conversion rate.
- WhatsApp receipt delivery success rate.
- Event reminder open rate and booking rate.
- Repeat visitor rate.
- Footfall uplift by temple and by campaign.
- Payment success rate and refund rate.

## 4. Users and roles

### Devotee

Browses temple details, watches live darshan, books services, pays online, and receives notifications.

### Temple staff

Manages offline bookings, cash collections, prasad handover, and customer assistance.

### Temple admin / trustee

Manages temple content, service catalog, payments, dashboards, and user roles.

### Priest / service operator

Views assigned pujas, daily schedules, and service lists.

## 5. Functional scope

### 5.1 Devotee features

- Live darshan streaming and fallback image mode.
- Temple profile pages with timings, history, deity details, rules, FAQs, and language support.
- Online booking for pujas, darshan passes, VIP passes, prasad, and donations.
- UPI and payment gateway checkout.
- WhatsApp and email receipts.
- Event calendar and festival alerts.
- Virtual tours and gallery.
- Visitor reviews and ratings.
- Google Maps integration.
- Push notifications and reminders.
- Search and filter by temple, city, deity, and festival.

### 5.2 Admin features

- Temple and content management.
- Booking management.
- Donation management and reconciliation.
- WhatsApp template management.
- Notification management.
- Analytics dashboard.
- Footfall tracking and campaign tracking.
- Role-based access and audit logs.

## 6. User stories

### Discovery and temple info

- As a devotee, I want to search temples by name or deity so that I can quickly find a temple I want to visit.
- As a devotee, I want to view timings, history, and rules so that I can plan my visit.
- As a devotee, I want temple pages in my language so that I can understand the details easily.

### Live darshan

- As a devotee, I want to watch live darshan so that I can connect spiritually before visiting.
- As a devotee, I want to know the live session timing so that I can return later or plan a visit.

### Booking and payments

- As a devotee, I want to book pujas online so that I can reserve a slot in advance.
- As a devotee, I want to donate via UPI or card so that I can pay quickly.
- As a devotee, I want a WhatsApp receipt after payment so that I have proof of transaction.

### Engagement and trust

- As a devotee, I want reminders for festivals and special services so that I do not miss important occasions.
- As a devotee, I want to read reviews so that I can trust the temple experience.
- As a devotee, I want a virtual tour so that I can understand the temple before visiting.

### Admin operations

- As an admin, I want to publish temple timings and event details so that devotees always see accurate information.
- As an admin, I want to track bookings and donations in one dashboard so that I can reconcile revenue easily.
- As an admin, I want to see footfall trends so that I can measure whether the app is increasing visits.

## 7. Screen list

### Public screens

- Splash / language selection.
- Home.
- Temple listing/search.
- Temple detail.
- Live darshan.
- Booking flow.
- Payment checkout.
- Confirmation/receipt.
- Event calendar.
- Virtual tour.
- Reviews.
- Profile and bookings.
- Notifications inbox.

### Admin screens

- Admin login.
- Dashboard.
- Temple content editor.
- Service catalog.
- Booking queue.
- Donation reconciliation.
- Campaign notifications.
- Review moderation.
- Analytics and footfall reports.
- User and role management.

## 8. Screen-by-screen wireframes

### 8.1 Home screen

```
[Logo] [Search] [Language] [Notifications]

[Live Darshan Banner]
[Watch Live] [Book Puja]

[Quick Actions]
Timings | Donate | Map | Virtual Tour

[Upcoming Events]
- Festival card
- Special pooja card

[Featured Temples]
- Temple card
- Temple card
- Temple card

[Bottom Nav]
Home | Temples | Bookings | Live | Profile
```

### 8.2 Temple detail screen

```
[Hero Image / Video]
Temple Name
Location | Rating | Verified

[Tabs]
Overview | Timings | History | Darshan | Bookings | Reviews

[Today’s Timings]
Open now / Closing soon

[CTA Buttons]
Book Puja | Donate | Directions

[Event Calendar Preview]
[Virtual Tour Entry]
[Latest Reviews]
```

### 8.3 Live darshan screen

```
[Live Stream Player]

[Current Session]
Temple | Ritual | Time

[Actions]
Donate | Book Puja | Share

[Info]
Next live time
Stream quality
Audio on/off
```

### 8.4 Booking flow

```
Step 1: Select service
Step 2: Select date and slot
Step 3: Enter devotee details
Step 4: Add donation/prasad
Step 5: Choose payment method
Step 6: Confirm and receive receipt
```

### 8.5 Admin dashboard

```
[KPI Cards]
Visits | Bookings | Donations | Live Views | Footfall Uplift

[Charts]
Booking trend
Donation trend
Visitor conversion funnel

[Panels]
Today’s services
Pending approvals
Notification scheduler
Content updates
Reconciliation status
```

## 9. Functional requirements

### Temple information

- Temple pages must support structured content blocks.
- Content must be editable by admins without code changes.
- Support multilingual content per block or per page.

### Live darshan

- Live stream must support one or more cameras.
- Fallback poster image must be shown if stream is offline.
- Admin must be able to toggle live on/off.

### Booking and payments

- Must support service catalog with variable pricing.
- Must support UPI, cards, wallets, and gateway integrations.
- Receipt generation must happen automatically after success.
- WhatsApp receipt must be sent on each successful transaction.

### Events

- Calendar must support one-time and recurring events.
- Notification reminders should be configurable by event type.

### Reviews

- Reviews must support moderation.
- Abuse/spam filtering must be available.

### Analytics

- Admin dashboard must show bookings, revenue, live views, and visit conversion.
- Footfall metric should support manual entry, QR check-in, or booking-redemption based counts.

## 10. API list

### Auth

- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/otp/send`
- `POST /auth/otp/verify`

### Temples

- `GET /temples`
- `GET /temples/{id}`
- `POST /temples`
- `PATCH /temples/{id}`
- `GET /temples/{id}/timings`
- `GET /temples/{id}/history`
- `GET /temples/{id}/reviews`

### Live darshan

- `GET /temples/{id}/live`
- `POST /temples/{id}/live/toggle`
- `POST /temples/{id}/live/streams`

### Booking

- `GET /services`
- `GET /temples/{id}/services`
- `POST /bookings`
- `GET /bookings/{id}`
- `PATCH /bookings/{id}/cancel`
- `GET /users/{id}/bookings`

### Payments

- `POST /payments/initiate`
- `POST /payments/callback`
- `GET /payments/{id}`
- `POST /refunds`

### Donations

- `POST /donations`
- `GET /donations/{id}`
- `GET /temples/{id}/donations/report`

### Messaging

- `POST /notifications/push`
- `POST /notifications/whatsapp`
- `POST /notifications/email`
- `GET /notifications/history`

### Events

- `GET /events`
- `POST /events`
- `PATCH /events/{id}`
- `DELETE /events/{id}`

### Reviews

- `POST /reviews`
- `PATCH /reviews/{id}/moderate`
- `DELETE /reviews/{id}`

### Analytics

- `GET /analytics/dashboard`
- `GET /analytics/footfall`
- `GET /analytics/conversion`
- `GET /analytics/revenue`

## 11. Database entities

### User

- `id`
- `name`
- `phone`
- `email`
- `language_preference`
- `role`
- `created_at`

### Temple

- `id`
- `name`
- `slug`
- `location`
- `geo_lat`
- `geo_lng`
- `deity`
- `description`
- `status`
- `created_at`

### TempleContent

- `id`
- `temple_id`
- `content_type`
- `language`
- `title`
- `body`
- `media_url`
- `published_at`

### Timing

- `id`
- `temple_id`
- `day_of_week`
- `open_time`
- `close_time`
- `special_note`

### Service

- `id`
- `temple_id`
- `service_type`
- `name`
- `price`
- `duration`
- `capacity`
- `active`

### Booking

- `id`
- `user_id`
- `temple_id`
- `service_id`
- `booking_date`
- `slot_time`
- `quantity`
- `status`
- `amount`
- `created_at`

### Payment

- `id`
- `booking_id`
- `gateway_name`
- `gateway_txn_id`
- `method`
- `amount`
- `status`
- `paid_at`

### Donation

- `id`
- `user_id`
- `temple_id`
- `amount`
- `purpose`
- `receipt_no`
- `payment_id`
- `status`

### Event

- `id`
- `temple_id`
- `name`
- `event_date`
- `start_time`
- `end_time`
- `description`
- `recurring_flag`

### LiveStream

- `id`
- `temple_id`
- `stream_url`
- `thumbnail_url`
- `status`
- `is_active`

### Review

- `id`
- `user_id`
- `temple_id`
- `rating`
- `comment`
- `status`
- `created_at`

### Notification

- `id`
- `user_id`
- `type`
- `title`
- `message`
- `channel`
- `status`
- `sent_at`

### AnalyticsDaily

- `id`
- `temple_id`
- `date`
- `app_visits`
- `live_views`
- `bookings`
- `donations`
- `estimated_footfall`
- `repeat_visits`

## 12. Non-functional requirements

- App should work well on low-end devices.
- Pages should load fast on 3G/4G networks.
- Payment and personal data must be encrypted.
- Admin actions must be logged.
- The system should scale during festival peaks.
- The app should support regional language fonts and layouts.

## 13. MVP and phases

### Phase 1

- Temple profile pages.
- Live darshan.
- Puja and donation booking.
- UPI and gateway checkout.
- WhatsApp receipts.
- Event calendar.
- Maps.
- Admin dashboard.

### Phase 2

- Virtual tours.
- Reviews.
- Push notification automation.
- Advanced analytics and footfall attribution.
- QR code check-in.

### Phase 3

- Recommendation engine.
- Personalized devotional journeys.
- Campaign segmentation.
- In-app pilgrimage packages.

## 14. Open questions

- Which payment gateway will be used first?
- Will footfall be measured by QR check-in, booking redemption, or manual entry?
- Should live darshan support multiple temples in one stream center?
- Will temple admins manage content directly or through a central editorial team?
- Which languages should be supported at launch?

# BRD: Devotee and Temple Management CRM

## 1. Document control

| Field | Value |
| --- | --- |
| Document name | Devotee and Temple Management CRM BRD |
| Version | 1.0 |
| Owner | Product / Business Analysis |
| Status | Draft |
| Last updated | 2026-05-03 |

## 2. Purpose

This document defines the business need for a CRM that manages devotee relationships, temple bookings, donations, communications, and reporting. The goal is to improve devotee engagement, operational efficiency, and temple analytics.

## 3. Business objectives

- Centralize devotee and service records.
- Reduce manual work for temple staff.
- Improve booking, donation, and communication accuracy.
- Increase repeat engagement through reminders and segmentation.
- Provide reporting for trustees and management.

## 4. Scope

### In scope

- Devotee master data.
- Pooja/seva booking.
- Donation tracking.
- WhatsApp/SMS/email notifications.
- Event calendar.
- Dashboard and reporting.
- Role-based access.

### Out of scope

- Payroll.
- Procurement.
- Advanced ERP modules.
- AI personalization in phase 1.

## 5. Stakeholders

- Trustees.
- Temple admin.
- Counter staff.
- Priests/service operators.
- Finance team.
- Devotees.

## 6. Business requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| BR-001 | The system shall maintain a single devotee profile per unique phone number. | Must |
| BR-002 | The system shall support digital booking for temple services. | Must |
| BR-003 | The system shall support donation recording and receipts. | Must |
| BR-004 | The system shall send confirmations and reminders through WhatsApp/SMS/email. | Must |
| BR-005 | The system shall provide management reports for bookings, donations, and engagement. | Must |
| BR-006 | The system should support multilingual communication. | Should |
| BR-007 | The system should support multi-temple / multi-branch operations. | Should |
| BR-008 | The system could provide devotee segmentation and campaign targeting. | Could |

## 7. Success metrics

- 80 percent of bookings captured digitally within 6 months.
- 90 percent of receipts delivered within 2 minutes.
- 25 percent reduction in manual record entry.
- 15 percent uplift in repeat devotee engagement.
- Daily reconciliation variance below 1 percent.

---

# FRD: Devotee and Temple Management CRM

## 1. Functional overview

The CRM shall provide a unified interface for devotee records, service bookings, donation processing, notifications, and reporting. Functional requirements below use unique IDs for traceability, and each includes priority and test coverage.

## 2. Functional requirements

### 2.1 Devotee management

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-001 | The system shall allow creation of a devotee profile with name, phone, email, language, and gothra. | Must | A profile can be created and retrieved successfully. |
| FR-002 | The system shall prevent duplicate profiles by phone number. | Must | Duplicate save attempt is blocked with a clear message. |
| FR-003 | The system shall store devotee booking and donation history. | Must | History is visible in profile view. |
| FR-004 | The system should support profile segmentation by language, service preference, and visit frequency. | Should | Segments can be filtered and exported. |

### 2.2 Booking management

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-005 | The system shall allow booking of pooja/seva services by date and time slot. | Must | Booking can be completed end-to-end. |
| FR-006 | The system shall support booking from counter, kiosk, app, and web channels. | Must | Channel is stored with each booking. |
| FR-007 | The system shall allow booking status updates: pending, confirmed, completed, cancelled. | Must | Status updates are auditable. |
| FR-008 | The system should allow rescheduling before service start time. | Should | Reschedule is reflected in booking timeline. |

### 2.3 Donation management

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-009 | The system shall record donation amount, purpose, and payment method. | Must | Donation is saved with unique receipt number. |
| FR-010 | The system shall generate digital receipts automatically after successful payment. | Must | Receipt is generated and stored. |
| FR-011 | The system should support donation categories such as general, festival, and annadanam. | Should | Category selection appears in UI and reports. |

### 2.4 Notifications

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-012 | The system shall send booking confirmations via WhatsApp/SMS/email. | Must | Message is logged as sent/failed. |
| FR-013 | The system shall send event reminders based on language preference. | Must | Reminder content matches selected language. |
| FR-014 | The system should support scheduled campaigns for festivals and special poojas. | Should | Campaign can be queued and tracked. |

### 2.5 Events and calendar

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-015 | The system shall maintain a temple event calendar. | Must | Events are visible in month/list view. |
| FR-016 | The system shall support recurring festivals and special services. | Should | Recurrence rules generate future instances. |

### 2.6 Reports and analytics

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-017 | The system shall provide booking, donation, and devotee reports. | Must | Reports can be filtered by date and temple. |
| FR-018 | The system shall show footfall-related metrics such as bookings completed and event attendance. | Must | Dashboard displays daily and monthly trends. |
| FR-019 | The system could support segmentation-based campaign performance reports. | Could | Campaign results can be exported. |

### 2.7 Security and access

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-020 | The system shall support role-based access control. | Must | Access is restricted per role. |
| FR-021 | The system shall log admin actions for audit purposes. | Must | Audit log shows user, action, and timestamp. |

## 3. Test cases

### 3.1 Devotee profile tests

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-001 | FR-001 | Create a new devotee with valid fields. | Profile is created successfully. |
| TC-002 | FR-002 | Attempt to create another profile with the same phone number. | System blocks duplicate. |
| TC-003 | FR-003 | Open devotee profile history. | Bookings and donations are displayed. |

### 3.2 Booking tests

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-004 | FR-005 | Book a service for a valid date/time. | Booking is confirmed. |
| TC-005 | FR-006 | Create booking from kiosk channel. | Booking source is stored as kiosk. |
| TC-006 | FR-007 | Cancel a confirmed booking. | Status changes to cancelled. |
| TC-007 | FR-008 | Reschedule before service start time. | New time slot is saved. |

### 3.3 Donation tests

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-008 | FR-009 | Record a donation with amount and purpose. | Donation is saved with receipt. |
| TC-009 | FR-010 | Complete payment successfully. | Receipt is auto-generated. |
| TC-010 | FR-011 | Choose festival donation category. | Category is saved and reported. |

### 3.4 Notification tests

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-011 | FR-012 | Complete a booking and send confirmation. | WhatsApp/SMS/email is sent. |
| TC-012 | FR-013 | Set devotee language to Telugu and send reminder. | Reminder is sent in Telugu. |
| TC-013 | FR-014 | Schedule a festival campaign. | Campaign runs at configured time. |

### 3.5 Reporting and access tests

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-014 | FR-017 | Generate date-filtered booking report. | Correct records are shown. |
| TC-015 | FR-018 | Open analytics dashboard. | Trends are visible. |
| TC-016 | FR-020 | Log in as restricted user. | Unauthorized menus are hidden. |
| TC-017 | FR-021 | Perform admin action and review audit log. | Action is logged with timestamp. |

## 4. MoSCoW summary

| Priority | Requirements |
| --- | --- |
| Must | BR-001 to BR-005, FR-001 to FR-003, FR-005 to FR-007, FR-009 to FR-010, FR-012 to FR-013, FR-015, FR-017 to FR-018, FR-020 to FR-021 |
| Should | BR-006 to BR-007, FR-004, FR-008, FR-011, FR-014, FR-016 |
| Could | BR-008, FR-019 |
| Won’t | Advanced AI personalization in phase 1 |

## 5. Sign-off

| Role | Name | Signature | Date |
| --- | --- | --- | --- |
| Business owner |  |  |  |
| Product owner |  |  |  |
| Technology lead |  |  |  |
| Temple trustee |  |  |  |

## **Additional Information and BRD for the screens**

[https://stitch.withgoogle.com/projects/140481990015112445?node-id=6c46cadb9e2b4b549b40b356baf3ae50](https://stitch.withgoogle.com/projects/140481990015112445?node-id=6c46cadb9e2b4b549b40b356baf3ae50)