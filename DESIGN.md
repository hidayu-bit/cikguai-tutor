# CikguAI — Design & Engineering Specification

## 1. Visual Direction: Tactile Editorial
CikguAI is a trusted Malaysian AI whiteboard tutor. The interface should feel like a crisp, well-organized study workbook paired with precision academic tools—never a generic SaaS landing page or purple-gradient AI template.

## 2. Core Color Palette
- **Primary Brand Blue:** `#5A7CE2` (Periwinkle Blue — primary buttons, active states, links)
- **Secondary Brand Accent:** `#D96B98` (Soft Rose — subtle secondary highlights, badges)
- **Highlight / Reward Accent:** `#F4B41A` (Warm Marigold — star ratings, mastery indicators)
- **Canvas Background:** `#F8F7F4` (Warm Academic Paper) or `#F8FAFC` (Clean Slate)
- **Card Surface:** `#FFFFFF` (Crisp Sheet White)
- **Primary Ink:** `#0F172A` / `#1E2433`
- **Muted Ink:** `#64748B`
- **Hairline Borders:** `1px solid #E2E8F0`

## 3. Structural & Geometry Rules
- **Crisp Architectural Radii:** Use `8px` to `12px` for cards, containers, inputs, and buttons. Reserve `50%` circles strictly for avatars and small icon badges.
- **Flat, Grounded Elevation:** Prefer `1px solid` borders over blurry drop-shadows (`box-shadow`). Never nest a padded rounded card inside another padded rounded card.
- **Tabular Numbers:** Always apply `fontVariantNumeric: 'tabular-nums'` to ratings, counts, timers, and dates.

## 4. Explicit Negative Constraints (Zero AI Slop)
- **NO** default Tailwind indigo/purple gradients (`#6366f1`, `#a855f7`) on backgrounds or hero headers.
- **NO** `9999px` pill shapes for standard buttons, filter tabs, or status badges.
- **NO** generic AI buzzwords in UI copy (*"Unleash," "Supercharge," "Elevate," "Seamless," "Unlock your potential," "Next-gen"*).
- **NO** unguarded client-only mutations without loading/disabled states (`isSubmitting`) to prevent duplicate Supabase inserts.