---
name: "Auralis"
description: "An editorial dark-mode design system blending Apple Music's cinematic album presentation with Instagram's social warmth and precision music compatibility matching."
---

## Overview

Auralis is a social music discovery platform where people connect through shared sonic taste. The visual language pairs deep obsidian surfaces with restrained electric violet and rose-magenta accents, letting large-format album artwork and artist photography carry the emotional weight of the interface.

- **Brand Personality:** Cultured, intimate, music-obsessed, and modern editorial.
- **Target Audience:** Listeners who treat playlists and albums as personal identity and want to discover kindred spirits through taste rather than superficial swipes.
- **Design Style:** Editorial dark minimalism with tonal surface layering, subtle violet-to-rose gradients reserved strictly for compatibility highlights and primary CTAs, and crisp hairline borders (`#292735`) instead of heavy shadows or excessive glassmorphism.

## Colors

The palette is built around deep obsidian-indigo surfaces (`#0B0B0F`, `#15151D`, `#1B1A24`) to prevent halation and make album covers pop. Electric Violet (`#B64CFF`) anchors primary actions and compatibility peaks, while Rose Pulse (`#FF4F91`) highlights social affection, live activity, and secondary accents.

- **Surfaces:** Three stepped dark neutrals (`surface`, `surface-container-low`, `surface-container`) create hierarchy without heavy drop shadows.
- **Primary & Secondary Accents:** `#B64CFF` and `#FF4F91` are paired with deep ink foregrounds (`#0B0B0F`) to guarantee >= 4.5:1 WCAG AA contrast on solid pills and buttons.
- **Text Hierarchy:** Soft alabaster (`#F4F0FA`) for primary reading and muted lavender-slate (`#9693A2`) for metadata, timestamps, and secondary labels.

```yaml
colors:
  primary: "#B64CFF"
  on-primary: "#0B0B0F"
  primary-container: "#4D007A"
  on-primary-container: "#F3DAFF"
  secondary: "#FF4F91"
  on-secondary: "#0B0B0F"
  secondary-container: "#65002F"
  on-secondary-container: "#FFD9E1"
  surface: "#0B0B0F"
  surface-container-low: "#15151D"
  surface-container: "#1B1A24"
  surface-container-high: "#232230"
  on-surface: "#F4F0FA"
  on-surface-variant: "#9693A2"
  outline: "#46464F"
  outline-variant: "#292735"
  success: "#34D399"
  on-success: "#062E22"
  warning: "#FDBA4C"
  on-warning: "#281800"
  error: "#FF5449"
  on-error: "#410002"
```

## Typography

**Manrope** (weights 200–800) serves as the single unified typeface across the entire application—delivering tight, architectural `-0.04em` / `-0.03em` display and section headers (`800` / `700`), `-0.02em` semi-bold song and album titles (`600`), and clean, unspaced `400` body copy for artist names, descriptions, and secondary metadata.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 40px
    fontWeight: 800
    lineHeight: 46px
    letterSpacing: -0.04em
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 28px
    fontWeight: 800
    lineHeight: 34px
    letterSpacing: -0.04em
  headline-md:
    fontFamily: "Manrope"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.03em
  title-lg:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: -0.03em
  title-md:
    fontFamily: "Manrope"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.02em
  body-lg:
    fontFamily: "Manrope"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0em
  body-md:
    fontFamily: "Manrope"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0em
  body-sm:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0em
  label-lg:
    fontFamily: "Manrope"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0em
  label-md:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0em
  label-sm:
    fontFamily: "Manrope"
    fontSize: 11px
    fontWeight: 400
    lineHeight: 14px
    letterSpacing: 0em
  mono-sm:
    fontFamily: "Manrope"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0em
```

## Layout & Spacing

Desktop (`1280px–1440px`) uses a three-column application shell: a fixed `240px` left navigation rail, a fluid center editorial canvas, and a `300px` right live-activity & now-playing rail, anchored by a persistent `80px` bottom audio player. Tablet (`768px–1024px`) collapses the right rail into an inline section and narrows the left sidebar. Mobile (`390px`) switches to a single-column feed with a compact bottom navigation bar and mini-player. A strict `4px`/`8px` spacing scale governs all padding and grid gaps.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 40px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established primarily through **tonal surface stepping** (`#0B0B0F` canvas → `#15151D` navigation rails → `#1B1A24` interactive cards → `#232230` hover/active states) paired with crisp `1px` borders in `#292735` (`outline-variant`). Ambient shadows are subtle and dark-tinted (`0 12px 32px rgba(0, 0, 0, 0.45)`) only on floating overlays, modals, and the persistent bottom player. Avoid heavy glassmorphism or neon glow blobs.

## Shapes

Corners are refined and architectural: `8px` (`DEFAULT`) for buttons and inputs, `12px` (`md`) for album artwork and compact track rows, `16px` (`lg`) for soulmate and editorial cards, `20px` (`xl`) for hero banners, and `9999px` (`full`) for avatars, story rings, and filter pills.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel responsive and musical—never sluggish or bouncy. Hover states and play/pause toggles resolve in `120ms`, while card elevations and drawer transitions ease smoothly over `220ms`. Respect `prefers-reduced-motion` and animate only `transform`, `opacity`, and `color`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Warm, music-literate, and conversational—like a friend with great record-shop taste. Avoid robotic prompts or corporate jargon.
- **Capitalisation:** Sentence case for headings, buttons, and navigation labels; Title Case only for proper album, track, and artist names.
- **Terminology:** Always use "Soulmates" (not "Matches"), "Compatibility" (not "Match %"), and "Stories" (not "Moments").
- **Button Labels:** Action-oriented verb phrases ("Send Friend Request", "View Profile", "Play Mix", "Save Album").
- **Numbers & Timestamps:** Use `tabular-nums` for all track durations (`3:42`), compatibility scores (`94%`), and follower counts (`12.4k`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
