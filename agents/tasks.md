# Redesigned-Utsav Phase 1 Subagent Task List

## IdentityAgent
- Review existing authentication and identity models in `redesigned-utsav/identity/`
- Define devotee signup and login flow for the MVP
- Confirm token lifecycle, session handling, and auth refresh paths
- Identify missing identity APIs and profile fields
- Draft onboarding and profile management tasks for Phase 1

## TempleCatalogAgent
- Audit temple and catalog models in `redesigned-utsav/temples/` and `redesigned-utsav/catalog/`
- Verify inventory, event, and temple metadata schema alignment
- Identify missing lookup tables or metadata fields
- Define MVP content seeding requirements for 1–2 temples
- Document validation and sync tasks for temple data

## BookingAgent
- Review booking, slot, and availability logic in `redesigned-utsav/bookings/`
- Document the booking lifecycle and status transitions
- Define booking confirmation and cancellation rules
- Capture slot-hold retry and recovery behavior
- Plan error handling and user messaging for booking failures

## PaymentAgent
- Review payment models and gateway handlers in `redesigned-utsav/payments/`
- Define Phase 1 checkout, callback, and reconciliation flow
- Implement or validate mock payment gateway behavior for dev/test
- Define payment state machine and idempotent update rules
- Document refund, retry, and failure handling paths

## NotificationAgent
- Review notification templates and delivery code in `redesigned-utsav/notifications/`
- Define confirmation and reminder triggers for bookings
- Map delivery channels and fallback behavior for Phase 1
- Plan a simple reminder scheduler or background task
- Validate content, localization, and messaging rules

## UIUXAgent
- Audit current UI screens and user flows in the redesigned-utsav app
- Define Phase 1 core user journeys and interaction states
- Create wireframes for signup, booking, payment, and confirmation flows
- Design reusable visual components and style guidelines
- Build high-fidelity screen mocks for mobile and desktop
- Specify iconography, illustration, and visual asset requirements
- Define layout, spacing, and theming standards
- Validate accessibility, readability, and localization needs
- Document handoff assets and developer styling requirements
- Prepare UI/UX review checklist and usability testing plan
- Coordinate visual assets with backend workflows and notifications
- Create a production-ready visual assets inventory for launch

## DocumentationAgent
- Generate Phase 1 progress reports for Notion sync
- Create API documentation updates from agent findings
- Document architecture decisions and implementation notes
- Update team documentation with current task status
- Prepare Notion database entries for completed work
