# 16. Devotional Content & Daily Engagement Module

## 

### 16.1 Overview

This module makes the app part of a devotee’s daily spiritual routine through darshan, aarti, short teachings, and guided sadhana, without focusing on payments.

### 16.2 Business requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| BR-014 | The system shall provide daily devotional content (darshan, aarti, shlokas, stories) to increase daily engagement. | Must |
| BR-015 | The system should support guided sadhana routines (morning/evening practices) for devotees. | Should |
| BR-016 | The system should store a simple history/streak of daily devotional activity per devotee. | Should |

### 16.3 Functional requirements

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-031 | The system shall display “Today’s Darshan/Aarti” on the home screen. | Must | Devotee sees a daily darshan tile that updates by date/temple. |
| FR-032 | The system shall allow admins to schedule and publish daily content (images, audio, text) per temple. | Must | Content scheduled for a date appears automatically on that date. |
| FR-033 | The system should offer guided sadhana routines (e.g., morning checklist) with steps and completion tracking. | Should | Devotee can mark steps as done and see routine completion. |
| FR-034 | The system should track daily devotional streaks (e.g., consecutive days of darshan) per devotee. | Should | Streak count increases when devotee completes daily darshan. |

### 16.4 Test cases

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-027 | FR-031 | Open home screen on a day with published darshan content. | Today’s darshan/aarti tile is visible. |
| TC-028 | FR-032 | Schedule content for tomorrow and verify tomorrow’s home screen. | Scheduled content appears on correct date. |
| TC-029 | FR-033 | Complete all steps of morning routine. | Routine completion is recorded and shown as 100%. |
| TC-030 | FR-034 | Complete daily darshan 3 days in a row. | Streak counter shows 3 days. |

### 16.5 Wireframes (textual)

### 16.5.1 Home screen (devotional focus)

```
[Logo] [Temple Selector] [Language]

[Today’s Darshan]
[Temple Image + "Tap for Aarti"]

[Daily Sadhana]
- Morning Routine [Start]
- Evening Routine [Start]

[Short Story of the Day]
"Why we celebrate Ekadashi..." [Read]

[Upcoming Events]  [View All]
```

---

## 17. Seva & Volunteer Management Module

### 17.1 Overview

This module enables devotees to offer time and skills (non-paid seva) for festivals, annadanam, kirtans, cleanliness drives, and other temple/community activities.

### 17.2 Business requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| BR-017 | The system shall allow devotees to register as volunteers and specify their skills/interests. | Must |
| BR-018 | The system shall allow temples to post seva/volunteer opportunities with schedules. | Must |
| BR-019 | The system should track volunteer participation and basic recognition (badges, counts). | Should |

### 17.3 Functional requirements

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-035 | The system shall store volunteer profiles including skills, preferred seva types, and availability. | Must | Volunteer data is visible in admin volunteer list. |
| FR-036 | The system shall allow admins to create seva opportunities (title, description, date/time, required volunteers). | Must | Seva opportunities appear in devotee-facing list. |
| FR-037 | The system shall allow devotees to sign up for specific seva slots. | Must | Seva sign-up is recorded and visible in devotee and admin views. |
| FR-038 | The system should track completed seva and assign simple recognition badges. | Should | Volunteer sees badges/count of completed seva. |

### 17.4 Test cases

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-031 | FR-035 | Create a volunteer profile with skills “singing” and “event logistics”. | Profile shows skills and availability. |
| TC-032 | FR-036 | Admin creates a “Festival Crowd Management” seva for a specific date/time. | Seva appears in devotee seva list. |
| TC-033 | FR-037 | Devotee signs up for a seva slot. | Slot count decreases and devotee sees confirmation. |
| TC-034 | FR-038 | Mark seva as completed and check volunteer profile. | Completed seva count increases, badge assigned if applicable. |

### 17.5 Wireframes (textual)

### 17.5.1 Volunteer home

```
[Seva & Volunteer]

"My Seva Profile"
Skills: [Singing, Event Logistics]
Availability: Weekends
Completed Sevas: 3  [View history]

[Upcoming Seva Opportunities]
- Festival Crowd Management (12 Aug, 6–10 am) [View] [I will help]
- Annadanam Serving (15 Aug, 12–2 pm) [View] [I will help]
- Cleanliness Drive (20 Aug, 7–9 am) [View] [I will help]
```

---

## 18. Community & Family Engagement Module

### 18.1 Overview

This module focuses on family profiles, interest-based groups, and devotional challenges to create a strong sense of community around the temple.

### 18.2 Business requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| BR-020 | The system shall support family profiles to group multiple devotees under one household. | Should |
| BR-021 | The system shall support interest-based devotional groups (e.g., youth, seniors, bhajan group). | Should |
| BR-022 | The system could support devotional challenges (e.g., 7-day reading, kirtan, or japa challenges). | Could |

### 18.3 Functional requirements

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-039 | The system should allow a primary devotee to link multiple family members with basic data. | Should | Family tab shows all linked members. |
| FR-040 | The system should allow devotees to join interest-based groups and view group events. | Should | Joined groups appear in profile; events show under group. |
| FR-041 | The system could allow admins to define devotional challenges with start/end dates and simple progress tracking. | Could | Devotees can enroll and see their progress. |

### 18.4 Test cases

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-035 | FR-039 | Add spouse and child profiles under a family. | Family view shows all members. |
| TC-036 | FR-040 | Join a “Youth Satsang” group. | Group appears in profile; group meeting schedule is visible. |
| TC-037 | FR-041 | Enroll in a 7-day reading challenge and complete 3 days. | Progress shows 3/7 days completed. |

### 18.5 Wireframes (textual)

### 18.5.1 Family profile

```
[Family Profile – The Narayanamurthy Family]

Primary: Narayanamurthy (You)
Members:
- Spouse: [Name] – [View]
- Child: [Name] – [View]
- Parent: [Name] – [View]

[Add Family Member]

Shared Events:
- Housewarming – 10 Sep
- Anniversary – 05 Jan

Shared Devotional Activities:
- Family Reading Challenge (3/7 days completed)
```

---

## 19. Guidance, Queue & Visit Planning Module

### 19.1 Overview

This module provides practical visit-support features (queue info, best time, guidance) and spiritual guidance/counselling flows.

### 19.2 Business requirements

| ID | Requirement | Priority |
| --- | --- | --- |
| BR-023 | The system shall provide queue/crowd and timing information to help devotees plan visits. | Must |
| BR-024 | The system should provide a “Plan my visit” flow including route, parking, and accessibility info. | Should |
| BR-025 | The system could provide guidance/counselling request slots with priests or counsellors. | Could |

### 19.3 Functional requirements

| ID | Requirement | Priority | Acceptance criteria |
| --- | --- | --- | --- |
| FR-042 | The system shall display estimated wait time and crowd level for darshan during operating hours (where data is available). | Must | Crowd info card shows wait time and level (low/medium/high). |
| FR-043 | The system should offer a “Plan my visit” flow for a selected temple with route, recommended time, and facilities. | Should | Devotee receives a summary plan with map link. |
| FR-044 | The system could allow devotees to request a guidance/counselling slot with reason and preferred mode (in-person/online). | Could | Request is stored and visible in admin guidance queue. |

### 19.4 Test cases

| TC ID | Requirement ID | Test case | Expected result |
| --- | --- | --- | --- |
| TC-038 | FR-042 | View temple page during active hours. | Crowd card shows wait time and level. |
| TC-039 | FR-043 | Run “Plan my visit” for a weekend morning. | Suggested time, route, and facility info displayed. |
| TC-040 | FR-044 | Submit a counselling request with “family guidance” reason. | Request appears in admin guidance queue. |

### 19.5 Wireframes (textual)

### 19.5.1 Temple visit info

```
[Temple Detail]

[Today’s Timings]
Open: 5:00–12:30, 4:00–9:00

[Queue & Crowd]
Current wait: ~45 minutes
Crowd: High
Best time today: 2:00–4:00 pm

[Plan My Visit]  [Get Directions]
```

### 19.5.2 Plan my visit

```
[Plan My Visit – Sri Temple]

Preferred day: [Sunday ▼]
Preferred time: [Morning ▼]

[Suggested Plan]
- Best arrival time: 8:30 am
- Expected wait: 30–40 mins
- Parking: North Gate Parking
- Facilities: Cloak room, drinking water, wheelchair access

[Open in Google Maps]  [Save Plan]
```

### 19.5.3 Guidance request

```
[Spiritual Guidance / Counselling Request]

Topic: [Family / Career / Grief / Other ▼]
Preferred: ( ) In-person  ( ) Online

Brief description:
[__________________________________]

Preferred slot:
[ DD / MM / YYYY ]  [Time Slot ▼]

[Cancel]    [Submit Request]
```