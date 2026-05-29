# 07-notifications-and-engagement

# Notifications and Engagement

## Channels

- SMS
- WhatsApp
- Email
- Push notifications (later)

## Key events and messages

- Booking confirmation (immediate).
- Payment failure and retry link.
- Reminder 24 hours before event.
- Reminder 2–3 hours before event.
- Thank-you message after attendance with link to photos or next relevant event.
- Donation receipt and periodic impact updates.

## Template structure

- notification_templates(id, temple_id, channel, key, language, subject, body)
- notifications(id, user_id, channel, template_id, payload, status, error_message, sent_at)

## Agent opportunities

- Campaign Planner Agent to suggest reminder cadence per event type.
- Copywriting Agent to generate localized templates (English + local language).
- Audience Segmentation Agent for re-activation campaigns (e.g., devotees who attended Navaratri last year but not this year).