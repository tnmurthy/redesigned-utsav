# 04-domain-model-and-db-schema

# Domain Model and DB Schema (Core)

## Core entities

- User, UserProfile, FamilyMember
- Temple, TempleAdmin
- Event, Seva, EventSeva
- EventSlot, SlotHold
- Booking, BookingAttendee
- Payment, DonationCampaign, Donation
- NotificationTemplate, Notification
- CheckinPoint, Checkin
- IngestedAsset, IngestedEvent

## Notes

- All temple-specific tables include temple_id and should be protected with RLS policies.
- Slots and holds must be updated transactionally to avoid overbooking.
- Booking is the main aggregate for confirmation, QR generation, and attendance.

## Table outline (abbreviated)

See the architecture report for full columns; keep these as the minimum set when creating migrations:

- users(id, phone, email, auth_provider, is_active, created_at, updated_at)
- temples(id, name, city, state, country, primary_deity, main_language, contact_phone, timezone, created_at)
- events(id, temple_id, title, type, start_datetime, end_datetime, booking_open_at, booking_close_at, status)
- sevas(id, temple_id, name, default_price, requires_gotra, requires_nakshatra, max_attendees_per_booking)
- event_sevas(id, event_id, seva_id, price_override, capacity_override)
- event_slots(id, event_id, seva_id, date, start_time, end_time, capacity_total, capacity_reserved, capacity_held)
- slot_holds(id, event_slot_id, user_id, quantity, hold_token, status, expires_at)
- bookings(id, user_id, temple_id, event_slot_id, seva_id, source_channel, status, total_amount)
- payments(id, booking_id, user_id, temple_id, gateway, amount, status, paid_at)
- donations(id, user_id, temple_id, campaign_id, amount, status, created_at)