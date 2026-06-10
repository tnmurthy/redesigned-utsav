# 09-roadmap-and-team-structure

# Roadmap and Team Structure

## Phased roadmap

### Phase 1 – MVP (1–2 temples, 1 city)

- Core backend (identity, temples, catalog, inventory, booking, payments).
- Devotee web app and simple admin console.
- Basic notification pipeline (SMS/WhatsApp for confirmations and reminders).

### Phase 2 – Pilot scale (10–20 temples)

- OCR ingestion for posters and boards.
- Volunteer check-in app.
- Donations module and basic analytics dashboards.
- Hardened RLS and multi-tenancy.

### Phase 3 – City scale (50–100 temples)

- Split into microservices where needed.
- Advanced engagement campaigns and recommendation engine.
- Integration with external devotional apps and travel partners.

## Team slices (for agentic teams)

- Product & UX – owns personas, journeys, UX flows, and backlog.
- Backend Platform – owns Django services, DB schema, and integrations.
- Frontend – owns devotee app, admin console, and volunteer app.
- Data & AI – owns OCR pipeline, LLM extraction, analytics.
- DevOps & SRE – owns CI/CD, infra, monitoring.

Each team gets its own MD file(s) from this folder as a starting point plus issues in your tracker mapped from these documents.