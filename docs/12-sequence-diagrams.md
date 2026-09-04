# Sequence Diagrams

*Last Updated: 2026-04-22*

These sequence diagrams map out the critical user flows across the Next.js frontend, Django backend, and Supabase data layer.

## 1. Home Screen Data Fetching Flow

Because we prioritize read performance, the Next.js frontend bypasses the Django API layer for public data reads, executing queries directly against Supabase via SSR.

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

## 2. Booking a Seva Flow

Write operations and complex business logic (like reserving inventory slots) must go through the Django API to enforce integrity, calculate pricing, and interface with payment gateways.

```mermaid
sequenceDiagram
    participant U as User (Browser)
    participant N as Next.js Client
    participant D as Django API (Serverless)
    participant S as Supabase (Postgres)
    participant P as Payment Gateway
    
    U->>N: Click "Confirm Booking"
    activate N
    N->>D: POST /api/bookings/ (Payload: Seva ID, Date, Attendees)
    activate D
    
    D->>S: Check Inventory/Slot Availability
    activate S
    S-->>D: Return Available Status
    deactivate S
    
    D->>D: Calculate Total Price & Fees
    D->>P: Initialize Payment Intent
    activate P
    P-->>D: Return Payment Session Token
    deactivate P
    
    D->>S: INSERT Booking (Status: PENDING)
    activate S
    S-->>D: Return Booking ID
    deactivate S
    
    D-->>N: Return Booking ID & Payment Token
    deactivate D
    
    N->>U: Redirect to Payment Screen
    deactivate N
```
