# FounderFlow Design System (`design.md`)

Inspired by the editorial minimalism, crisp tactile surfaces, motion discipline, and high-contrast conversion storytelling of modern indie SaaS studios (reference: `stalkr.ai`), adapted cleanly into an original visual identity for **FounderFlow**.

## 1. Core Aesthetic Philosophy

- **Editorial Precision over Generic Dark-Glow:** Crisp pure-white (`#ffffff`) and warm stone (`#fbfbfa` / `#fafafa`) canvases paired with razor-sharp hairline borders (`rgba(228, 228, 231, 0.7)`), subtle paper grain overlay, and deep carbon ink (`#18181b`).
- **Signal Orange Focal Energy:** Use Electric Signal Orange (`#FF4500` / `#ff5a00`) deliberately for rotating hero focus words, active milestone beacons, live telemetry pulses, and interactive lens accents.
- **High-Contrast Dark Anchor Band:** Introduce dramatic full-bleed `zinc-950` (`#09090b`) sections mid-page to showcase core product capabilities and interactive timelines with intense visual contrast.
- **Motion with Purpose:** Smooth `cubic-bezier(0.16, 1, 0.3, 1)` entrances, subtle horizontal marquees (pausing on hover), live blip/pulse status rings, animated progress rails, and a cursor-reactive spotlight lens in the footer — always respecting `prefers-reduced-motion`.

## 2. Color Tokens

| Token | Value | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#ffffff` | Primary page canvas |
| `--bg-paper` | `#fbfbfa` | Warm editorial bands & footer canvas |
| `--bg-subtle` | `rgba(250, 250, 250, 0.75)` | Alternating section strips (`zinc-50/75`) |
| `--bg-ink` | `#09090b` (`zinc-950`) | High-contrast dark showcase band & featured tier |
| `--ink-primary` | `#18181b` (`zinc-900`) | Headlines, primary buttons, strong labels |
| `--ink-secondary` | `#52525b` (`zinc-600`) | Supporting descriptions |
| `--ink-muted` | `#71717a` (`zinc-500`) | Nav links, metadata, secondary captions |
| `--border-hairline` | `rgba(228, 228, 231, 0.75)` | Card outlines, section dividers |
| `--accent-signal` | `#ff5a00` / `#FF4500` | Signal orange focal highlights, live pulses, lens fill |
| `--accent-emerald` | `#10b981` | Completed milestones, verified conversions |
| `--accent-blue` | `#0A66C2` | B2B/LinkedIn channel indicators |

## 3. Typography

- **Primary UI & Display Sans:** `Funnel Sans` (weights 400–800)
  - Hero `h1`: `clamp(34px, 5vw, 64px)`, weight `600`, `line-height: 1.01`, `letter-spacing: -0.035em`
  - Section `h2`: `32px–46px`, weight `600`, `tracking-[-0.03em]`, `leading-[1.08]`
  - Body: `15px–17px`, `leading-[1.55]`, `zinc-500` / `zinc-600`
- **Editorial Serif Accent:** `Fraunces` (italic & medium weights)
  - Brand wordmark (`text-[18px]`, `tracking-[-0.01em]`)
  - Signature giant ghost-stroked wordmark in the footer (`clamp(92px, 19vw, 290px)`, italic)
- **Monospace:** `JetBrains Mono` for step counters (`01`–`14`), timestamps, metrics, and keyboard/status tags.

## 4. Layout & Surface Geometry

- **Container Width:** `max-w-[1200px]` centered with `px-6` horizontal padding.
- **Sticky Navigation Bar:** `h-14`, `sticky top-0 z-40`, `border-b border-zinc-200/60 bg-white/80 backdrop-blur-md`. Left: geometric animated emblem + Fraunces wordmark. Center: 5 clean links (`text-[14px] text-zinc-500 hover:text-zinc-900`). Right: `Log in` + `rounded-full bg-zinc-900 text-white` action pill.
- **Hero Split (`lg:grid-cols-[0.95fr_1.15fr]`):**
  - Left column: Tight expressive headline with rotating `#FF4500` target phrase, inline mini platform icon chips (`bg-zinc-900`, `bg-[#FF4500]`, `bg-[#0A66C2]`), pill-framed quick-start bar (`rounded-full border-zinc-200 bg-white shadow-[0_14px_38px_rgba(24,24,27,0.08)]`), and transparent pricing cue.
  - Right column: Framed interactive live product preview card with floating status chips and subtle pulse telemetry.
- **Section Rhythm:**
  1. White Hero Split
  2. `zinc-50/70` Hairline-bordered Platform Marquee Strip
  3. White 4-Card Problem Grid
  4. `#fbfbfa` Warm Paper 4-Step Workflow Band (`How FounderFlow Works`) with hairline borders & `#ff5a00` connectors
  5. `zinc-50/70` 6-Engine Alternating Showcase
  6. White Interactive 14-Stage Chronological Roadmap Explorer
  7. `zinc-50/75` 15-Channel Marketing Directory Showcase (clickable breakdown drawer)
  8. White Live Interactive Command Center Preview (labeled `Sample Demo Data`)
  9. `zinc-50/50` Pricing Matrix (`Starter` light card vs `Pro` dark `zinc-950` recommended card) + FAQ Accordion
  10. White Final Conversion CTA + `#fbfbfa` **Interactive Acid-Orange Lens-Reveal Footer**

## 5. Interactive Signature Components

- **Rotating Hero Target Word:** Cycles smoothly through key SaaS founder milestones (`"first 100 users"`, `"growth engine"`, `"recurring revenue"`) in `#FF4500`.
- **Animated Telemetry Dots (`blip` + `pulse-ring`):** Subtle expanding rings for live status indicators.
- **Footer Cursor Lens Reveal:** Oversized `Fraunces` italic ghost-outlined `FounderFlow` wordmark revealed inside a circular `#ff5a00` cursor-tracked spotlight lens on desktop (graceful fallback on touch/reduced motion).
