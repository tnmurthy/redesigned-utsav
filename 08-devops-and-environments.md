# DevOps, Environments, and Tooling

## Environments

- notion - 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
- local – developer machines with Docker Compose.
- dev – shared dev environment on a low-cost cluster.
- staging – pre-production mirror with sample data, used for UAT.
- prod – production cluster with real temples and devotees.

## CI/CD

- GitHub Actions (or similar) pipelines for lint, tests, and deploy.
- Automatic migration execution on staging and prod with approvals.

## Infrastructure

- Backend: Django apps in containers behind a reverse proxy.
- Database: Supabase Postgres.
- Cache: Redis.
- Message broker: RabbitMQ or NATS.
- Storage: Supabase object storage.

## Observability

- Central logs with correlation IDs.
- Metrics for API latency, error rates, bookings, donations, notification success.
- Simple alerts on SLIs (error spike, latency spike, failed payments).
