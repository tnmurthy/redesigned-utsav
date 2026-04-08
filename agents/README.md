# Redesigned-Utsav Phase 1 Subagents

This folder contains scaffolded Phase 1 subagents for the `redesigned-utsav` project.

Each subagent is an initial automation-focused module with a clear scope for Phase 1 work.

## Phase 1 subagents

- `IdentityAgent` — manage identity, authentication, signup/onboarding flows, and user profile handling.
- `TempleCatalogAgent` — curate temple catalog, inventory, and temple metadata.
- `BookingAgent` — manage event and seva booking flows, slot holds, confirmations, and booking status.
- `PaymentAgent` — support payment flow orchestration, mock gateway integration, and payment status reconciliation.
- `NotificationAgent` — orchestrate confirmation/reminder notifications for Phase 1.
- `DocumentationAgent` — generate documentation updates and Notion-ready content for team tracking.

## How to use

These are starter stubs for planning and later integration into an automation pipeline or scheduler.
Extend the `run()` methods and task definitions with actual business logic, API calls, and worker flows.
