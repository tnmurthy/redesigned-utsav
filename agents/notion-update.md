# Design System Integration Report - Phase 8

## Overview
This update documents the successful integration of the **Sacred Marketplace** design system into the Temple Utsav platform. The architecture emphasizes a "Digital Reverence" aesthetic, utilizing heritage-inspired typography and a calm, ritualistic color palette.

---

## 1. High-Level Design (HLD)

### Design Orchestration Architecture
```mermaid
graph TD
    subgraph "Design System (Stitch)"
        ST[Stitch Assets / PRD] --> TK[Design Tokens: Color, Typography, Shape]
    end

    subgraph "Frontend Integration (Next.js)"
        TK --> GSS[globals.css / CSS Variables]
        GSS --> TW[Tailwind CSS Theme Configuration]
        LY[app/layout.tsx] --> |Font Loading| GSS
        TW --> UI[UI Components: Home, Map, Bookings]
    end

    UI --> |Render| DV[Devotee Experience]
```

---

## 2. Low-Level Design (LLD)

### Theme Token Mapping
The integration uses a tiered variable system to ensure flexibility and maintainability.

| Token Type | CSS Variable | Tailwind Class | Value |
|------------|--------------|----------------|-------|
| Primary | `--color-primary` | `primary` | #974400 (Saffron) |
| Secondary | `--color-secondary` | `secondary` | #b22b1d (Maroon) |
| Surface | `--color-surface` | `surface` | #fff8f5 (Parchment) |
| Heading | `--font-serif` | `font-serif` | Noto Serif |
| Body | `--font-sans` | `font-sans` | Be Vietnam Pro |

### Font Loading Strategy
We utilize `next/font/google` with the `variable` strategy to prevent Layout Shift (CLS) and ensure tokens are available globally.
```typescript
const notoSerif = Noto_Serif({ 
  subsets: ["latin"], 
  variable: "--font-serif",
  weight: ["400", "500", "600", "700"]
});
```

---

## 3. Sequence Diagram

### Theme Application Lifecycle
```mermaid
sequenceDiagram
    participant U as User
    participant L as Root Layout
    participant C as CSS Variables
    participant T as Tailwind Engine
    participant P as Component (e.g. Card)

    Note over U,P: App Initialization
    L->>C: Inject --font-serif & --font-sans
    Note over C: globals.css sets root tokens
    C->>T: Supply color/spacing values
    T->>P: Apply semantic classes (bg-surface)
    P-->>U: Render "Sacred Marketplace" UI
```

---

## 4. Key Implementation Details
- **Pill Shapes**: All primary actions now use `rounded-full` (Pill) containers for a modern, tactile feel.
- **Elevation**: Replaced harsh borders with `shadow-level-1` and `shadow-level-2` (Ambient shadows) to create a layered "parchment" effect.
- **Micro-animations**: Added `active:scale-95` transitions to all interactive elements to enhance responsiveness.
