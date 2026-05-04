---
name: Sacred Marketplace
colors:
  surface: '#fff8f5'
  surface-dim: '#e1d8d4'
  surface-bright: '#fff8f5'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#fbf2ed'
  surface-container: '#f5ece7'
  surface-container-high: '#efe6e2'
  surface-container-highest: '#e9e1dc'
  on-surface: '#1e1b18'
  on-surface-variant: '#564338'
  inverse-surface: '#34302c'
  inverse-on-surface: '#f8efea'
  outline: '#8a7266'
  outline-variant: '#ddc1b3'
  surface-tint: '#9a4600'
  primary: '#974400'
  on-primary: '#ffffff'
  primary-container: '#bb5808'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb68d'
  secondary: '#b22b1d'
  on-secondary: '#ffffff'
  secondary-container: '#fe624e'
  on-secondary-container: '#650000'
  tertiary: '#605c50'
  on-tertiary: '#ffffff'
  tertiary-container: '#797468'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdbc9'
  primary-fixed-dim: '#ffb68d'
  on-primary-fixed: '#321200'
  on-primary-fixed-variant: '#763400'
  secondary-fixed: '#ffdad4'
  secondary-fixed-dim: '#ffb4a8'
  on-secondary-fixed: '#410000'
  on-secondary-fixed-variant: '#8f0f07'
  tertiary-fixed: '#e9e2d3'
  tertiary-fixed-dim: '#cdc6b8'
  on-tertiary-fixed: '#1e1b13'
  on-tertiary-fixed-variant: '#4b463c'
  background: '#fff8f5'
  on-background: '#1e1b18'
  surface-variant: '#e9e1dc'
typography:
  headline-lg:
    fontFamily: Noto Serif
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-md:
    fontFamily: Noto Serif
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-sm:
    fontFamily: Noto Serif
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Be Vietnam Pro
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-lg:
    fontFamily: Be Vietnam Pro
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 20px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Be Vietnam Pro
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  container-margin: 20px
  gutter: 16px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style
The brand personality centers on "Digital Reverence"—a bridge between ancient spiritual traditions and modern convenience. It targets modern devotees who value cultural authenticity but demand a seamless, high-end mobile experience. The UI should evoke a sense of calm, trust, and ritualistic beauty.

The design style is a blend of **Minimalism** and **Tactile** design. It uses generous whitespace and a clean structure to ensure ease of use, while incorporating subtle organic textures and motifs that reference temple architecture (mandapas) and traditional textiles. The goal is to move away from cluttered, "loud" traditional apps toward a serene, editorial-inspired interface that feels like a digital sanctuary.

## Colors
This design system utilizes a palette inspired by sacred elements:
- **Primary (Saffron):** Used for primary actions, progress indicators, and active states. It represents fire and purity.
- **Secondary (Maroon):** Reserved for deep accents, headers, and secondary buttons. It provides a grounded, traditional weight.
- **Surface (Cream):** The primary background color. Unlike pure white, this calming cream mimics the texture of aged parchment or temple stone, reducing eye strain.
- **Neutral (Charcoal):** Used for primary text and icons to ensure high legibility against the cream background.

Use subtle gradients between Saffron and Maroon only for high-impact celebratory moments (e.g., successful booking or donation).

## Typography
The typography strategy pairs the timeless elegance of **Noto Serif** with the contemporary approachability of **Be Vietnam Pro**. 

- **Headlines:** Use Noto Serif to convey authority and heritage. Title case is preferred for headers to maintain a formal, respectful tone.
- **Body:** Be Vietnam Pro is used for all functional text to ensure clarity on mobile screens.
- **Labels:** Small labels and buttons use Be Vietnam Pro with a slight tracking increase (0.05em) to improve readability at small sizes.

## Layout & Spacing
This design system follows a **fluid grid** model optimized for mobile-first consumption. 
- **Margins:** A consistent 20px side margin ensures content does not feel cramped against the screen edges.
- **Rhythm:** An 8pt spacing system (using a 4px base unit) governs all vertical stack relationships.
- **Cards:** For marketplace listings, a 2-column grid is standard on mobile, moving to a 4-column layout on larger tablet breakpoints.
- **Safe Areas:** Ensure all critical CTAs are placed within the bottom thumb-zone, utilizing a floating bottom-bar pattern for primary navigation.

## Elevation & Depth
Depth is created through **Tonal Layers** and **Ambient Shadows** rather than harsh borders.
- **Surfaces:** Most UI elements sit on a 'Base' cream layer. Elevated cards use a slightly lighter 'Surface' color with a soft, warm-tinted shadow (e.g., 5% Maroon tint) to simulate natural lighting.
- **Modals:** Use a backdrop blur (12px) with a 20% opacity Maroon overlay to maintain focus while keeping the spiritual context of the previous screen visible.
- **Depth Levels:**
  - Level 0: Background (Cream)
  - Level 1: Standard Cards (Soft shadow: 0px 4px 12px rgba(128, 0, 0, 0.05))
  - Level 2: Floating Buttons/Sticky Headers (Defined shadow: 0px 8px 24px rgba(128, 0, 0, 0.1))

## Shapes
The shape language is inspired by organic forms and traditional archways. 
- **Standard Radius:** A 0.5rem (8px) corner radius is applied to cards and inputs for a friendly but structured feel.
- **Specific Accents:** Large image containers (like temple banners) should utilize a "Top-only" rounding of 2rem to mimic the silhouette of a shrine or temple entrance.
- **Buttons:** Use a fully rounded pill-shape (3) to differentiate interactive actions from static content blocks.

## Components
- **Buttons:** Primary buttons are pill-shaped, filled with Saffron, and use white or deep Maroon text. Secondary buttons use a Maroon outline with 1px thickness.
- **Chips:** Used for filtering categories (e.g., "Pooja", "Darshan", "Donation"). Use a light Maroon wash background with Maroon text.
- **Input Fields:** Soft cream backgrounds with a 1px Maroon bottom-border only, creating a clean "document" feel.
- **Cards:** Product and Temple cards feature a high-quality image with a subtle gradient overlay at the bottom to hold white text labels.
- **Lists:** Use dividers that are 0.5px thick, colored in a very light Maroon tint (10% opacity) to provide structure without visual noise.
- **Specialty Component - 'The Offering Bar':** A persistent bottom sheet used for quick-access to booking or donation flows, utilizing a Saffron-to-Maroon gradient to signify its importance.
