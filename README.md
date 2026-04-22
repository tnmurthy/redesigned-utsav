This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!
## Phase 1 Agent Task List

This project includes an agent scaffolding layer under `redesigned-utsav/agents/` for Phase 1 work.

### Task summary

- IdentityAgent: review auth flows, signup/login, session handling, and Phase 1 user onboarding.
- TempleCatalogAgent: audit temple catalog and inventory models, verify schema alignment, and define content seeding tasks.
- BookingAgent: document booking flow, slot hold retry behavior, confirmation rules, and status transitions.
- PaymentAgent: define mock payment flow, checkout callbacks, payment statuses, and reconciliation rules.
- NotificationAgent: define confirmation/reminder triggers, channel fallbacks, scheduler requirements, and localization.
- UIUXAgent: design visual workflows, wireframes, screen mocks, and launch-ready asset inventory.
- DocumentationAgent: generate progress reports and Notion-ready updates for team tracking.

### Run the automation runner

A reusable automation runner is available at `redesigned-utsav/agents/runner.py`.

Run a one-shot pass:

```bash
cd redesigned-utsav
python agents/runner.py --once
```

Run periodic supervision every 10 minutes:

```bash
cd redesigned-utsav
python agents/runner.py --interval 10
```

This runner prints each agent’s task list and a timestamped progress summary on every cycle.
### Notion Integration

The DocumentationAgent automatically generates Notion-ready updates in `agents/notion-update.md` on each cycle. Copy this content to your Notion page for team visibility and task tracking.## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
