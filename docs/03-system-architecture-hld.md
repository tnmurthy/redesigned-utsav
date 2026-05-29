# System Architecture – High Level Design

## Overview

The platform is a cloud-hosted, multi-tenant system built with Django services on top of Supabase Postgres and Storage. It exposes REST/JSON APIs to web/mobile clients and uses an event bus for loose coupling between services.

## Major components

- Client apps (devotee web, admin console, volunteer app).
- API Gateway / Backend-for-Frontend.
- Identity Service.
- Temple Service.
- Event & Seva Catalog Service.
- Inventory & Slot Service.
- Booking Service.
- Payment & Donation Service.
- Notification Service.
- Content Ingestion / OCR Service.
- Check-in & Attendance Service.
- Analytics & Reporting Service.

## Deployment view

- All backend services start as a modular Django monolith (separate Django apps per domain) behind a single API gateway.
- Supabase provides Postgres, storage, and optional auth.
- Redis handles caching and slot holds.
- A lightweight message broker (e.g., RabbitMQ) and background workers handle asynchronous events and tasks.

## Key design principles

- Multi-tenancy by temple_id with row-level security.
- Event-driven integration between booking, payments, notifications, and analytics.
- Stateless services; all state in Postgres/Redis.
- API-first design so web, mobile, and future mini-apps can reuse the same backend.
