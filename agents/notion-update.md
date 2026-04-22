# TempleUtsav Architecture Update
*Generated: 2026-04-22*

The platform has been modernized into a **Serverless-First architecture** deployed on Vercel, combining the rendering speed of Next.js with the robust data-processing capabilities of Django, all backed by Supabase.

## Major Components
- **Frontend (Next.js App Router):** Deployed at the edge via Vercel. Handles Server-Side Rendering (SSR) and Client-Side Routing. Directly queries Supabase for read-heavy operations to minimize latency.
- **Backend API (Django Serverless):** Hosted as Vercel Serverless Functions (`/api/*`). Handles complex business logic: Bookings, Payments, Inventory Management.
- **Data Layer (Supabase / Postgres):** Multi-tenant schemas enforcing Row-Level Security (RLS). Authentication and Storage.

## Key Design Principles
- **Serverless-First:** Minimal infrastructure overhead. Both the frontend and backend spin up on demand and scale infinitely.
- **Read/Write Separation:** The Next.js frontend reads public data directly from Supabase for maximum speed. Write operations flow through the Django API layer.

## Sequence Diagrams

### Home Screen Data Fetching Flow
```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant N as Next.js Edge (Vercel)
    participant S as Supabase (Postgres)
    
    U->>N: GET / (Home Route)
    activate N
    N->>S: SELECT * FROM temples LIMIT 10
    activate S
    S-->>N: Returns 10 Temple Records
    deactivate S
    N->>N: Render React UI Components
    N-->>U: Return HTML + Hydration Data
    deactivate N
```

### Booking a Seva Flow
```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant N as Next.js Client
    participant D as Django API (Serverless)
    participant S as Supabase (Postgres)
    
    U->>N: Click Confirm Booking
    activate N
    N->>D: POST /api/bookings/
    activate D
    D->>S: Check Inventory/Slot Availability
    activate S
    S-->>D: Return Available Status
    deactivate S
    D->>S: INSERT Booking (Status: PENDING)
    activate S
    S-->>D: Return Booking ID
    deactivate S
    D-->>N: Return Booking ID & Payment Token
    deactivate D
    N->>U: Redirect to Payment Screen
    deactivate N
```
