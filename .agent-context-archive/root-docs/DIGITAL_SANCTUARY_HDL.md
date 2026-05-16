# Digital Sanctuary – High Level Design (HDL)

*Current Project State: Redesigned Utsav MVP Implementation Complete*

## 1. Architectural Vision
The "Digital Sanctuary" is a premium, mobile-first redesign of the TempleUtsav platform. It transitions from a traditional web application to a **spiritual-tech experience**, emphasizing intent-based discovery and community engagement.

### Technology Stack
- **Frontend**: Next.js 15 (App Router) with Turbopack.
- **Styling**: Vanilla CSS + Tailwind Utility layer with a custom "Digital Sanctuary" design system.
- **Backend**: Supabase (Postgres, Auth, Storage) for real-time data and Django Serverless for complex transactions.
- **State Management**: React Hooks + Supabase Realtime for live updates.

---

## 2. Design System: "Digital Sanctuary"
The platform adheres to a strict, premium aesthetic designed to evoke peace and devotion.

### Core Tokens
- **Typography**: 
  - `font-serif`: **Noto Serif** (Spiritual, traditional feel).
  - `font-sans`: **Be Vietnam Pro** (Modern, readable, premium).
- **Color Palette**:
  - `Surface`: High-contrast dark modes with "Spiritual Gradients" (e.g., `#1A0D0D` to `#2D1A1A`).
  - `Primary`: Saffron/Gold accents (`#FF9933`).
  - `Secondary`: Deep Maroon (`#800000`).
- **Visual Utilities**:
  - `Glass-Card`: Backdrop-blur (12px) with translucent borders (10% white).
  - `Bento-Grid`: Asymmetric layout system for social announcements.
  - `Divine-Gradient`: Radial glows behind key focal points.

---

## 3. Core Modules & Implementation Status

### A. Discovery & Social (Digital Sangha)
- **Status**: ✅ Implemented
- **Key Features**: 
  - Bento-grid social feed with "Sacred Moments".
  - Intent-based navigation via the "Divine Attributes" scroll.
  - Interactive temple detail pages with "Digital Sangha" entry points.

### B. Sacred Marketplace (E-Commerce)
- **Status**: ✅ Implemented
- **Key Features**:
  - Editorial-style product grid.
  - **Sticky Offering Bar**: Quick-action bar for sending Bhog/Rituals from anywhere.
  - Category-based intent filtering.

### C. Booking & Verification
- **Status**: ✅ Implemented
- **Key Features**:
  - 4-step Seva application flow.
  - **Digital Pass**: High-fidelity SVG/CSS check-in pass with integrated QR logic.
  - Notification center for real-time ritual status.

### D. Onboarding & Registration
- **Status**: ✅ Implemented
- **Key Features**:
  - Interest-based onboarding (capturing spiritual preferences).
  - Profile setup with Gothram/Nakshatram metadata.

---

## 4. Data Layer & Schema Status
The Supabase database has been hardened to support the mobile UI's rigorous data needs.

### Key Tables
- `temples`: Core metadata, 500+ records seeded.
- `sevas`: Ritual catalog, now seeded with INR defaults and UUID generation.
- `bookings`: Transactional records, status-tracked from `INITIATED` to `CONFIRMED`.
- `events`: Spiritual calendar with `benefit_tags` and `editorial_description`.

### Recent Schema Fixes
- Configured **UUID auto-generation** for all primary keys.
- Set **default values** for mandatory columns (`currency`, `source_channel`, `status`).
- Resolved **not-null constraint** violations for new record insertions.

---

## 5. Verified User Journeys
The following journeys have been end-to-end verified via browser testing:
1. **Discovery**: User explores temples -> selects temple -> views rituals.
2. **Social**: User navigates to Digital Sangha -> views community announcements.
3. **Shopping**: User browses marketplace -> filters products -> uses Offering Bar.
4. **Onboarding**: New user registers -> sets interests -> views dashboard.

---

## 6. Next Steps
- **Production Hardening**: Full accessibility (a11y) audit.
- **Performance**: Image optimization for the Sacred Marketplace.
- **Deployment**: Final push to Vercel production environment.
