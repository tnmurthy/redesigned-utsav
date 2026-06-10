# 05-api-design

# API Design (MVP)

Base path: `/api/v1`

## Auth & identity

- POST `/auth/otp/request` – request OTP for phone or email.
- POST `/auth/otp/verify` – verify OTP, issue access/refresh tokens.
- GET `/me` – current user profile and roles.

## Temples & discovery

- GET `/temples` – list temples with filters (city, deity, proximity).
- GET `/temples/{id}` – temple details, images, highlighted events.

## Events & sevas

- GET `/temples/{id}/events` – events for a date range.
- GET `/events/{id}` – event details, sevas, slots.
- GET `/temples/{id}/sevas` – seva catalog.

## Slots & bookings

- GET `/events/{id}/slots` – slot availability per seva.
- POST `/slots/{slot_id}/holds` – create a hold (requires auth).
- POST `/bookings` – body: slot_id, seva_id, hold_token, attendees.
- GET `/bookings/{id}` – booking details + QR URL.
- POST `/bookings/{id}/cancel` – cancel as per temple policy.

## Payments & donations

- POST `/bookings/{id}/payments` – create payment order; return gateway payload.
- POST `/payments/webhook/{gateway}` – handle payment callbacks.
- POST `/temples/{id}/donations` – create donation for a campaign.

## Check-in

- POST `/checkin/scan` – volunteer scans QR; backend validates booking and marks attendance.

## Admin-specific

- POST `/admin/temples/{id}/events` – CRUD event definitions.
- POST `/admin/temples/{id}/posters` – upload poster/board for OCR ingestion.
- GET `/admin/ingestions/{asset_id}` – review extracted events.
- POST `/admin/ingestions/{asset_id}/apply` – convert suggestions into live events.