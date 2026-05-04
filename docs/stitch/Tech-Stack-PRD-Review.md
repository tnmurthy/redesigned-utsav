Source: https://contribution.usercontent.google.com/download?c=CgthaWRhX2NvZGVmeBJ6Eh1hcHBfY29tcGFuaW9uX2dlbmVyYXRlZF9maWxlcxpZCiVodG1sXzUwYzQ4ZWI4MjQwZDQ1MWY4NzhmMmM3ODMxYzQ5MmUwEgsSBxCUrJCckwMYAZIBIgoKcHJvamVjdF9pZBIUQhIxNDA0ODE5OTAwMTUxMTI0NDU&filename=&opi=89354086

---

# Tech Stack Recommendation: Sacred Marketplace (Utsav)

To build a robust, scalable, and mobile-first platform that handles OCR, real-time analytics, and secure bookings, I recommend the following stack:

## 1. Frontend: Cross-Platform Mobile
*   **Framework:** **Flutter** (for high-fidelity UI and smooth performance across iOS/Android) or **React Native**.
*   **Styling:** **Tailwind CSS** (via NativeWind) for consistent design system implementation.
*   **State Management:** **Riverpod** (Flutter) or **Zustand** (React Native).

## 2. Backend & Infrastructure
*   **Language:** **Node.js (TypeScript)** for speed and broad community support.
*   **Database:** **PostgreSQL** (via Supabase or Neon) for structured devotee and temple data.
*   **Caching:** **Redis** for real-time booking availability and session management.
*   **Storage:** **AWS S3** or **Google Cloud Storage** for hosting temple notice board images.

## 3. Specialized Services (The "Magic")
*   **OCR Engine:** **Google Cloud Vision API** (best-in-class for extracting text from physical notice boards in multiple languages).
*   **Maps & Geolocation:** **Google Maps Platform** for the 'Sacred Geography' and 'Trending Near You' features.
*   **Auth & Security:** **Clerk** or **Supabase Auth** for multi-role registration (Devotee vs. Admin).
*   **Payments:** **Razorpay** or **Stripe** for Seva bookings and donations.

## 4. DevOps & Monitoring
*   **Hosting:** **Vercel** (for any web admin portals) and **AWS/GCP** for the backend.
*   **Analytics:** **Mixpanel** to track devotee engagement and footfall trends.
*   **Error Tracking:** **Sentry** to monitor mobile app stability.

---

# PRD Review: Identified Gaps & Missing Flows

After reviewing the current design set and PRD, here are a few critical flows that we should consider adding to make the product production-ready:

1.  **Donation Flow:** While we mention donations, we haven't designed a specific 'Donate' interface where users can choose an amount and a cause (e.g., Temple Restoration, Annadanam).
2.  **Notification Center:** A place for devotees to receive reminders for upcoming Sevas, festival alerts, and application status updates for volunteers.
3.  **Search & Filter Logic:** A dedicated search interface with advanced filters (Deity, Language, Distance, Service Type) to help users navigate the growing marketplace.
4.  **Admin Event Editing (Post-Approval):** A way for admins to edit or cancel an event *after* it has been published to the marketplace.
5.  **Offline Mode for Digital Pass:** A flow showing how a user accesses their pass when they have poor connectivity at a temple site.

Would you like me to start designing any of these missing flows?

