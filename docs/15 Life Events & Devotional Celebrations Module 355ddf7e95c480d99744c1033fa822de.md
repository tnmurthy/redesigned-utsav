# 15. Life Events & Devotional Celebrations Module

## 

### 15.1 Overview

This module enables devotees to associate important life events (such as birthdays, wedding anniversaries, housewarmings, and business openings) with devotional celebrations like bhajan, kirtan, satsang, and special pujas. The goal is to turn recurring personal milestones into recurring devotional engagements managed through the CRM.

### 15.2 Business requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| BR-009 | The system shall allow devotees to register life events (e.g., birthday, anniversary) with date and relation. | Must |
| BR-010 | The system shall allow temples to define devotional packages (bhajan, kirtan, puja combos) mapped to life event types. | Must |
| BR-011 | The system should send reminders before each registered life event with suggested devotional packages. | Should |
| BR-012 | The system should support recurring yearly celebrations for each life event. | Should |
| BR-013 | The system could track satisfaction and feedback for each devotional celebration. | Could |

### 15.3 Functional requirements

### 15.3.1 Life event management

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-022 | The system shall allow devotees to create life events with fields: event_type, person_name, relation, date, location_type (home/temple/online), notes. | Must | A life event can be created, edited, and listed in the devotee profile. |
| FR-023 | The system shall support event types such as birthday, wedding anniversary, housewarming, business opening, and custom. | Must | Event type options are visible and selectable in UI. |
| FR-024 | The system should support recurring yearly reminders for life events. | Should | Events created with recurrence generate reminder schedules. |

### 15.3.2 Devotional celebration packages

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-025 | The system shall allow admins to create devotional packages (bhajan, kirtan, satsang, puja combos) linked to one or more event types. | Must | Packages can be created and filtered by event type. |
| FR-026 | The system shall store package details: name, description, duration, language options, number_of_artists/priests, base_price, location_type. | Must | Package details are saved and visible in devotee-facing booking flow. |
| FR-027 | The system should allow optional add-ons such as prasad distribution, recording, or additional instruments. | Should | Add-ons can be selected during booking and reflected in price. |

### 15.3.3 Booking and reminders

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-028 | The system shall allow devotees to book a devotional package linked to a specific life event. | Must | Booking records store reference to the life_event_id. |
| FR-029 | The system shall send pre-event reminders (e.g., 30/15/7 days) with suggested packages based on event type and devotee preferences. | Must | Reminders are logged and visible in notification history. |
| FR-030 | The system should send post-event feedback requests to capture ratings and comments. | Should | Feedback links are delivered and responses stored against booking. |

### 15.4 Data model extensions

### 15.4.1 LifeEvent entity

- `id`
- `devotee_id`
- `event_type` (birthday, anniversary, housewarming, business_opening, custom)
- `person_name`
- `relation` (self, spouse, child, parent, relative, other)
- `date`
- `location_type` (home, temple, online)
- `address` (for home/other locations)
- `notes`
- `recurring_flag`
- `created_at`

### 15.4.2 DevotionalPackage entity

- `id`
- `name`
- `description`
- `event_types` (array/list)
- `service_type` (bhajan, kirtan, satsang, puja_combo)
- `duration_minutes`
- `language_options`
- `number_of_artists`
- `base_price`
- `location_type` (home, temple, online)
- `active`
- `created_by`
- `created_at`

### 15.4.3 Feedback entity (extension)

- `id`
- `booking_id`
- `devotee_id`
- `rating`
- `comment`
- `created_at`

### 15.5 Test cases

### 15.5.1 Life events

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-018 | FR-022 | Create a birthday life event for "Father" on a future date. | Event appears in the devotee profile under Life Events. |
| TC-019 | FR-023 | Verify event type list includes birthday, anniversary, housewarming, business opening, custom. | All event types are visible and selectable. |
| TC-020 | FR-024 | Enable yearly recurrence for a birthday event and inspect reminder schedule. | Reminders for subsequent years are scheduled. |

### 15.5.2 Devotional packages and booking

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-021 | FR-025 | Admin creates a "Anniversary Kirtan" package linked to event type = anniversary. | Package is visible when booking for an anniversary event. |
| TC-022 | FR-026 | Verify that package detail fields (duration, language, artists, price) are saved and shown in booking UI. | All fields appear correctly. |
| TC-023 | FR-027 | Select add-ons (prasad, extra instruments) during booking. | Total price is updated and stored. |
| TC-024 | FR-028 | Book a package from the "Life Event" screen. | Booking record references the correct life_event_id. |

### 15.5.3 Reminders and feedback

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-025 | FR-029 | Create a life event 30 days ahead and verify reminder generation. | Reminder is sent/logged at the configured interval. |
| TC-026 | FR-030 | Complete a celebration booking and trigger feedback request. | Feedback request is sent and responses are stored. |

### 15.6 Wireframes (textual)

### 15.6.1 Life events list (devotee profile)

```
[Profile Header]
Name | Phone | Language

Section: Life Events

[Add Event] button

[Card: Father's Birthday]
- Date: 12 Aug (Every year)
- Type: Birthday
- Next celebration: Not booked
[Plan Bhajan/Kirtan] [Edit]

[Card: Wedding Anniversary]
- Date: 05 Jan (Every year)
- Type: Anniversary
- Next celebration: Bhajan booked (7 pm, Temple)
[View Booking] [Edit]
```

### 15.6.2 Add life event screen

```
[Add Life Event]

Event type: [Birthday ▼]
Person name: [__________]
Relation: [Self ▼]
Date: [ DD / MM / YYYY ]
Location: ( ) Home  ( ) Temple  ( ) Online
Address (if Home/Other): [____________________]
Repeat every year: [✓]
Notes: [____________________]

[Cancel]    [Save Event]
```

### 15.6.3 Event celebration suggestion screen

```
[Upcoming: Mother's Birthday – 14 June]
"Make this day special with a devotional celebration"

Recommended packages:

[Card: 1-hr Home Bhajan]
- Language: Hindi/Regional
- Includes: 2 singers, harmonium, tabla
- Location: Home
[View Details]  [Book Now]

[Card: Anniversary Kirtan at Temple]
- Language: Hindi/Regional
- Includes: Kirtan group, special archana
- Location: Temple
[View Details]  [Book Now]

[Skip for now]   [Remind me later]
```

### 15.6.4 Package booking (linked to life event)

```
[Book Devotional Celebration]
Linked event: Wedding Anniversary – 05 Jan

Step 1: Select package
[Package list filtered by "Anniversary"]

Step 2: Select time slot
[Time picker]

Step 3: Confirm location & details
Location: [Home / Temple / Online]
Additional notes: [_______]

Step 4: Add-ons
[ ] Prasad distribution
[ ] Extra instruments

Step 5: Payment
[UPI] [Card] [NetBanking]

[Confirm & Pay]
```

### 15.6.5 Admin package management

```
[Devotional Packages]

[Add Package]

[Card: Anniversary Kirtan]
- Event types: Anniversary
- Duration: 90 mins
- Base price: ₹XXXX
- Location: Home/Temple
[Edit] [Deactivate]

[Card: Birthday Bhajan Sandhya]
- Event types: Birthday
- Duration: 60 mins
- Base price: ₹XXXX
- Location: Home/Temple
[Edit] [Deactivate]
```