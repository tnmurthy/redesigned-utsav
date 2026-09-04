# Architecture: Sacred Marketplace Design System

This document outlines the architectural integration of the **Sacred Marketplace** design system into the Temple Utsav platform.

## 1. High-Level Design (HLD)

The design system is integrated as a middleware layer between the raw design assets (from Google Stitch) and the React UI components. This is achieved through a centralized token-mapping system in Tailwind CSS.

```mermaid
graph TD
    subgraph "External Design Source"
        ST[Google Stitch] --> |Tokens| DS[Design Specs: Colors, Fonts, Shapes]
    end

    subgraph "Core Integration Layer"
        DS --> |Map to| GSS[globals.css / CSS Variables]
        GSS --> |Configure| TW[Tailwind Theme]
        NF[next/font/google] --> |Inject| GSS
    end

    subgraph "Product UI"
        TW --> HP[Homepage]
        TW --> MP[Map Page]
        TW --> BK[Bookings]
        TW --> PR[Profile]
    end

    HP & MP & BK & PR --> |Consistency| UX[Premium Devotee Experience]
```

## 2. Low-Level Design (LLD)

### CSS Variable Tiering
We use a three-tier token system:
1.  **Global Tokens**: Primitive values (e.g., `#974400`).
2.  **Semantic Tokens**: Meaning-based variables (e.g., `--color-primary`).
3.  **Component Utilities**: Tailwind classes (e.g., `text-primary`).

### Font Loading Orchestration
We prioritize **Noto Serif** for headings to maintain a traditional, authoritative feel, while **Be Vietnam Pro** handles body text for high legibility on mobile devices.

```typescript
// app/layout.tsx
const notoSerif = Noto_Serif({ 
  subsets: ["latin"], 
  variable: "--font-serif",
  weight: ["400", "700"]
});
```

## 3. Sequence Diagram: Theme Application

This diagram illustrates how a visual token is resolved during the application boot process.

```mermaid
sequenceDiagram
    participant S as System Root
    participant L as Layout.tsx
    participant G as globals.css
    participant T as Tailwind Config
    participant C as UI Component

    S->>L: Initialize App
    L->>G: Inject Font Variables
    Note over G: Root variables (--color-primary, etc.) set
    G->>T: Resolve theme mappings
    T->>C: Provide Utility Classes (e.g. bg-surface)
    C-->>S: Render Theme-Consistent Frame
```

## 4. Design-to-Code Alignment
| Stitch Token | Code Implementation | Target Aesthetic |
|--------------|---------------------|------------------|
| Saffron Primary | `text-primary` | Ritualistic & Reverent |
| Maroon Secondary | `bg-secondary` | Grounded & Traditional |
| Parchment Surface | `bg-surface` | Calm & Clean |
| Pill Shape | `rounded-full` | Tactile & Modern |
| Ambient Shadow | `shadow-level-1` | Soft Elevation |
