# TempleUtsav – Mobile UI Screen Specifications

This document extends the TempleUtsav architecture docs with concrete UI screen definitions for the mobile app. Use it as a reference when building frames, components, and flows in Figma.

---

## 1. Design foundations (recap)

- **Platform**: Mobile-first, 360–390 px wide frames (e.g., 360×800, 390×844).
- **Layout grid**: 4-column stretch layout, 16 px side margins, 16 px gutters, 8 pt spacing system for paddings and gaps.
- **Type scale** (rounded sans, e.g., Nunito):
  - H1: 28 px, SemiBold, 36 line height.
  - H2: 22 px, SemiBold, 30 line height.
  - H3: 18 px, SemiBold, 24 line height.
  - Body / Large: 16 px, Regular, 24 line height.
  - Body / Medium: 14 px, Regular, 20 line height.
  - Label / Medium: 14 px, SemiBold, 18 line height.
  - Caption: 12 px, Regular, 16 line height.
- **Color tokens** (semantic):
  - Brand / Saffron 500–600 for primary actions.
  - Brand / Maroon 700–900 for strong text and accents.
  - Surface / Base (warm off-white), Surface / Card (white), subtle shadows.
  - Text / Primary (near-black), Text / Secondary & Muted, Text / On Brand (for text on saffron/maroon).

---

## 2. Onboarding flow

### 2.1 Onboarding intro screen

**Purpose**: Explain TempleUtsav value and start the first session.

**Frame**: 360×800 or 390×844.

**Layout**
- Top safe area: status bar only.
- Vertical stack with 24 px padding all around, 16 px spacing.

**Sections**
1. **Illustration area**
   - Height ~260–320 px.
   - Generic temple silhouette or mandala illustration, centered.
2. **Text block**
   - H1: "Discover temple utsavs near you".
   - Body / Large: 1–2 lines explaining sevas, darshan, and festivals.
3. **Actions**
   - Primary button (48 px height): "Get started".
   - Tertiary text button centered below: "Skip for now".

**Notes**
- Keep primary CTA in saffron, full-width minus 16 px margins.
- Use auto-layout column for the whole content to keep spacing consistent.

### 2.2 Login / OTP screen

**Purpose**: Authenticate user via phone number.

**Layout**
- App bar (optional): back arrow + title "Sign in".
- Content stacked with 24 px padding.

**Elements**
1. Intro text
   - H2: "Enter your mobile number".
   - Body / Medium helper text.
2. Phone input
   - Label / Medium: "Phone number".
   - Input field (48 px height) with country code dropdown on the left.
3. Primary CTA
   - Button: "Send OTP".
4. Optional social login
   - Divider with label "or".
   - Outlined button with Google icon: "Continue with Google".
5. Legal text
   - Caption: "By continuing you agree to our Terms & Privacy Policy".

**States**
- Disabled primary button until valid phone entered.
- Error text (Caption) under input for invalid format.

### 2.3 OTP verification screen

**Elements**
- Title: "Verify OTP".
- Helper: "We sent a 6-digit code to +91 XXXXX".
- OTP input (6 boxes or single field with spacing).
- CTA: "Verify".
- Resend link as Caption: "Resend in 00:30" (timer).

---

## 3. Location & preferences

### 3.1 Location selection

**Purpose**: Choose default city/area for temples.

**Sections**
1. Title: "Where do you worship?".
2. City selector
   - Dropdown or chips with cities (Hyderabad pre-selected).
   - Option to use device location.
3. Primary CTA: "Continue".

### 3.2 Interest selection

**Purpose**: Personalize event feed.

**Elements**
- Title: "I'm interested in".
- Chips (multi-select):
  - Daily seva
  - Festivals & utsavs
  - Annadanam
  - Eclipse rituals
  - Pravachana / satsang
  - Youth programs

**Chip spec**
- Height: 32 px, pill radius 16 px.
- Default: outline maroon, text maroon.
- Selected: background light green, text dark green.

---

## 4. Home & discovery

### 4.1 Home / Finder screen (refines existing mockup)

**Sections**
1. Top app bar
   - Left: TempleUtsav wordmark.
   - Right: profile avatar icon.
2. Search & filters
   - Search bar: "Search temples or sevas".
   - Location pill: "Hyderabad" with chevron.
3. Horizontal highlights
   - Small cards: "Today's utsavs", "Nearby annadanam", etc.
4. Temple list
   - Temple card spec:
     - Thumbnail (image or illustration) top.
     - Name (H3), locality (Body / Medium), distance + rating.
     - Right-aligned primary button: "Book seva".

### 4.2 Map view screen

**Canvas**
- Map occupying ~2/3 of vertical height.
- Pin icons for temples.

**Bottom sheet**
- Card with temple photo, name, distance, rating.
- Actions: "View details" (secondary) and "Book seva" (primary).

---

## 5. Temple details & catalog

### 5.1 Temple details screen

**Hero**
- Image: generic South-Indian style gopuram/temple, full width, 220–260 px height.
- Overlay gradient for white title text if needed.

**Content**
- Temple name (H2) and location.
- Rating and "Favourite" heart icon.
- Tabs: Sevas | Events | Details.

**Tabs content examples**
- **Sevas tab**: List of daily/weekly sevas with name, timing, starting price, "Book" button.
- **Events tab**: Upcoming utsavs with date, type, small icon.
- **Details tab**: Long description, timings, facilities, dress code.

---

## 6. Booking flows

### 6.1 Seva selection screen

**Context**
- Arrived from temple details → Sevas.

**Elements**
- Header: seva name and short description.
- Date picker: horizontal calendar strip (7–14 days visible).
- Time slots grid:
  - Chips with times (e.g., 6:00 am, 7:30 am).
  - States: Available, Almost full, Full.
- Attendees selector
  - Counter (+ / −) and optional dropdown to pick saved family members.
- Price summary
  - Seva price × quantity, convenience fee (if any).
- Primary CTA
  - Sticky bottom bar: total amount and button "Continue".

### 6.2 Review & confirm screen

**Sections**
1. Booking summary card
   - Temple, seva, date, time, attendees.
2. Price breakdown
   - Seva amount.
   - Convenience fee / platform fee.
   - Total amount (highlighted).
3. Payment method
   - UPI, cards, wallets as radio options or buttons.
4. Terms checkbox
   - Caption: "I agree to the temple's rules for this seva".
5. Primary CTA
   - "Confirm & pay".

### 6.3 Booking success screen

**Layout**
- Centered illustration (diya or mandala).
- Title: "Seva booked successfully".
- Summary
  - Temple name, seva name, date & time.
  - QR code for check-in.
- Actions
  - Button: "Add to calendar".
  - Button: "Share on WhatsApp".
  - Secondary action: "View all bookings".

---

## 7. Bookings, donations, and profile

### 7.1 My bookings screen

**Tabs**
- Upcoming | Past.

**Booking card**
- Temple name and icon.
- Seva and date/time.
- Status pill (Confirmed, Pending, Cancelled) with color.
- Right side: chevron icon to open details.

### 7.2 Booking detail screen

**Sections**
- Summary card with temple, seva, date/time.
- QR code and instructions.
- Attendee list.
- Buttons: "Directions", "Contact temple", "Cancel booking" (if allowed).

### 7.3 Donations & campaigns screen

**Content**
- Cards per campaign:
  - Temple thumbnail, campaign name (Annadanam, Renovation, etc.).
  - Body text: 1–2 lines description.
  - Progress bar: raised vs goal.
  - "Contribute" button.

### 7.4 Profile screen

**Sections**
- User card with avatar initial, name, phone.
- Family members list and "Add member" button.
- Notification settings toggles (SMS, WhatsApp, email).
- Favourites (temples list).
- App settings (language, help, about).

---

## 8. Accessibility & interaction notes

- Maintain at least 12 px font size for captions and 14–16 px for most body text.
- Ensure text contrast meets WCAG AA: 4.5:1 for body text, 3:1 for headings.
- Tap targets (buttons, chips, list items) should be at least 44×44 px.
- Avoid encoding critical information only via color; use text labels or icons as well.
- Use consistent motion: quick but smooth transitions for pushes, modals, and bottom sheets; respect reduced-motion preferences.
