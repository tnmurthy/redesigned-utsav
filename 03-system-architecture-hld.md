# System Architecture – High Level Design

*Last Updated: 2026-04-22*

## Overview

TempleUtsav is a modern, modular web application designed to scale gracefully. The platform has evolved into a **Serverless-First architecture** deployed on Vercel, combining the rendering speed of Next.js with the robust data-processing capabilities of Django, all backed by Supabase.

This architecture is designed to evolve. As traffic grows, domain boundaries can be extracted into separate microservices, and background jobs can be offloaded to edge functions or dedicated workers.

## Major Components

1. **Frontend (Next.js App Router)**
   - Deployed at the edge via Vercel.
   - Handles Server-Side Rendering (SSR), Client-Side Routing, and UI state.
   - Directly queries Supabase for read-heavy operations to minimize latency.

2. **Backend API (Django Serverless)**
   - Hosted as Vercel Serverless Functions (`/api/*`).
   - Handles complex business logic: Bookings, Payments, Inventory Management, and Admin functions.
   - Enforces business invariants and data integrity before writing to Supabase.

3. **Data Layer (Supabase / Postgres)**
   - **PostgreSQL Database:** Multi-tenant schemas enforcing Row-Level Security (RLS).
   - **Authentication:** Supabase Auth for seamless OTP/JWT management.
   - **Storage:** Secure media storage for temple images and user avatars.

4. **Background / Asynchronous Tier (Planned Evolution)**
   - Currently, tasks run synchronously within the serverless lifecycle or via external cron triggers.
   - *Future State:* A dedicated message queue (e.g., Supabase Edge Functions or RabbitMQ) for background tasks like Notification dispatch and Heavy OCR ingestion.

## Deployment View

```mermaid
graph TD
    Client[Mobile/Web Client] --> |UI Routes / | NextJS[Next.js Edge Runtime]
    Client --> |API Requests /api/*| Django[Django Serverless Python]
    
    NextJS --> |Read Data/SSR| Supabase[(Supabase Postgres)]
    Django --> |Write/Complex Logic| Supabase
    
    subgraph Vercel Infrastructure
        NextJS
        Django
    end
```

## Key Design Principles

1. **Serverless-First:** Minimal infrastructure overhead. Both the frontend and backend spin up on demand and scale infinitely.
2. **Read/Write Separation:** The Next.js frontend reads public data directly from Supabase for maximum speed. Write operations and complex transactions flow through the Django API layer.
3. **Multi-Tenancy:** The database uses `temple_id` partitioning and Supabase Row-Level Security to ensure data isolation.
4. **Evolvability:** The Django monolith is logically partitioned. Components like the Notification service or Payment service can be seamlessly decoupled into independent serverless functions or edge workers as the platform matures.
