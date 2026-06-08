# Analytics & Reporting Strategy

## Core Metrics and KPIs

To ensure operational excellence and financial transparency for the Redesigned-Utsav platform, the Analytics module must track the following KPIs across both Temple Admin and Platform Operator dimensions.

### 1. Temple-Level Metrics (Admin Dashboard)

These metrics provide individual temple authorities with real-time visibility into their operations and engagement.

#### **Booking & Seva Performance**
- **Seva Fulfillment Rate**: Percentage of booked sevas that are actively checked-in / fulfilled.
- **Top Sevas by Volume/Revenue**: Identifying high-demand events (e.g., Special Archana, Kalyanam).
- **Slot Utilization**: Capacity booked vs. capacity available for time-bound events.

#### **Donations & Revenue**
- **Total Revenue (Daily/Weekly/Monthly)**: Aggregated via the Payment service.
- **Average Donation Size**: Tracking the median financial contribution.
- **Revenue by Source**: Breakdown of Web vs. App vs. Counter bookings.

#### **Footfall & Check-in (Gate Ops)**
- **Real-Time Attendance**: Active check-ins derived from the Volunteer/Gate scanner app.
- **Peak Hours**: Heatmaps of footfall to optimize volunteer deployment and prasadam distribution.

### 2. Platform-Level Metrics (Operator Dashboard)

These metrics provide the overarching trust/board with insights into platform health, multi-tenant performance, and scale.

#### **Platform Health**
- **Total Active Temples**: Number of onboarded temples actively generating bookings.
- **Gross Merchandise Value (GMV)**: Total transaction volume processed through the platform.
- **System Conversion Rate**: Drop-off rate during the checkout/payment funnel.

#### **Notification & Engagement**
- **Delivery Success Rate**: Tracking SMS/WhatsApp delivery metrics via the Notification service.
- **Monthly Active Users (Devotees)**: Platform-wide user engagement.

## Data Aggregation Architecture

1.  **Transactional Data**: Real-time read replicas of Postgres for `bookings` and `payments`.
2.  **Time-Series Tracking**: Storing snapshot metrics (e.g., daily footfall) for historical analysis.
3.  **Privacy & Compliance**: 
    - Full anonymization of PII (Devotee names/phones) in aggregated views.
    - Role-Based Access Control (`IsTempleAdmin` vs. `IsSuperAdmin`) strictly applied to the reporting endpoints to enforce data isolation between temples.

## Next Steps
- Implement data aggregation cron jobs for daily snapshotting (`AN-02`).
- Construct the primary Admin Dashboard UI components (`AN-03`).
