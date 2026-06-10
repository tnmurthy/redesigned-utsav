# 03-system-architecture-hld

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

# Sacred Marketplace (from google stitch)

Connecting devotees with temples through a digital sanctuary ecosystem.

## 🌟 Overview

Sacred Marketplace is a mobile-first platform designed to bridge the gap between ancient spiritual traditions and modern digital management. It serves two primary audiences:

- **Devotees:** Helping them discover temples, book Sevas (spiritual services), and participate in community service.
- **Temple Management:** Providing tools for digitizing physical notices (via OCR), managing events, and coordinating volunteers.

## 🚀 Key Features

### 1. Devotee Journey

- **Smart Discovery:** Navigate a rich marketplace of temples using advanced filters for Deity, Distance, and Service Type.
- **Booking & Attendance:** Securely book Sevas and receive a scan-ready Digital Pass for temple entry.
- **Notification Center:** Stay connected with real-time alerts for festival news, booking status, and volunteer calls.
- **Personalized Feed:** Stay updated on favorite temples and upcoming festivals.

### 2. Volunteer Management (Seva)

- **Service Marketplace:** Find and apply for volunteer missions (e.g., crowd management, prasad distribution).
- **Karma Tracking:** A gamified profile that honors sacred service with badges and "Karma Ranks".

### 3. Temple Admin & Digitization

- **OCR Event Creation:** Capture photos of physical notice boards and automatically extract event details.
- **Approval Workflow:** Review, edit, and approve detected events before they go live on the marketplace.
- **Analytics:** Track devotee footfall and volunteer engagement.

## 🗺️ Visual Architecture & User Flows

The project is structured around five primary journeys:

1. **Onboarding:** Multi-role registration for both Devotees and Temple Custodians.
2. **Devotee Discovery:** The path from the home feed and advanced search to booking.
3. **Engagement:** Real-time updates via the Notification Center.
4. **Volunteer Flow:** From application to service history.
5. **Admin OCR Flow:** The digitization pipeline for physical notices.

## 🎨 Design System

The interface uses the **Sacred Marketplace** design system:

- **Palette:** Warm saffron, deep maroon, and calming cream.
- **Typography:** Elegant Noto Serif headers paired with readable sans-serif body text.
- **Iconography:** Richly textured ritual symbols (Namaste 🙏, Lotus 🪷, Coconut 🥥, Marigold 🌼).

## 🛠️ How to Use This Repository

- **HTML/CSS:** Each screen's source code can be extracted directly from the design tool.
- **Assets:** High-fidelity screenshots and visual maps are available for documentation.
- **Figma:** Designs can be exported to Figma for further UI refinement.