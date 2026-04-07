# Temple Event Participation Platform - Documentation

## Architecture Documentation

| Document | Description |
|----------|-------------|
| [HLD.md](architecture/HLD.md) | High Level Design - System overview, tech stack, modules |
| [LLD.md](architecture/LLD.md) | Low Level Design - DB schema, API endpoints, business logic |
| [DATA-FLOW.md](architecture/DATA-FLOW.md) | Data flow diagrams, sequence diagrams |
| [BACKEND-IMPLEMENTATION.md](architecture/BACKEND-IMPLEMENTATION.md) | Implementation guide, code patterns |

## User Documentation

| Document | Description |
|----------|-------------|
| [USER-PERSONAS.md](user-guides/USER-PERSONAS.md) | User types, journeys, pain points |

## API Documentation

| Document | Description |
|----------|-------------|
| [API-REFERENCE.md](api/API-REFERENCE.md) | Complete API endpoint reference |
| [SEQUENCES.md](processes/SEQUENCES.md) | Sequence diagrams for key flows |

---

## Quick Links

### For Developers
- [Backend Implementation Guide](architecture/BACKEND-IMPLEMENTATION.md) - Setup, services, testing
- [API Reference](api/API-REFERENCE.md) - Endpoint documentation

### For Architects
- [HLD](architecture/HLD.md) - System design overview
- [LLD](architecture/LLD.md) - Database and API design
- [Data Flow](architecture/DATA-FLOW.md) - System data flows

### For Product
- [User Personas](user-guides/USER-PERSONAS.md) - User types and journeys
- [Sequence Diagrams](processes/SEQUENCES.md) - Process flows

---

## Architecture Decisions

### Phase 1 (Complete)
- Django + DRF backend
- Supabase for auth
- Next.js frontend scaffold
- Basic models defined

### Phase 2 (In Progress)
- OSM temple discovery (Nominatim + Overpass)
- Booking flow with slot holds
- Mock payment gateway
- JWT authentication

### Phase 3 (Planned)
- Real payment gateway integration
- Notification system (SMS/WhatsApp)
- Checkin with QR scanning
- OCR content ingestion

---

## External Dependencies

| Service | Purpose | Auth Required |
|---------|---------|---------------|
| OpenStreetMap (Nominatim) | Geocoding | No |
| Overpass API | Temple search | No |
| Supabase | Auth + Storage | API Key |
| Upstash Redis | Caching | API Key |
| Notion | Notification templates | API Key |
| Twilio (future) | SMS | Account SID + Token |
| SendGrid (future) | Email | API Key |
