# Music Soulmate — Design System

## 1. Design direction
Create a premium, music-focused social experience. The interface should feel expressive and immersive without copying Spotify or Instagram layouts directly.

Design keywords:
- Dark and atmospheric.
- Modern and editorial.
- Music-led imagery.
- Clear social interactions.
- Subtle gradients and restrained glow.
- Accessible contrast and readable typography.

## 2. Colour palette

### Base
| Token | Hex | Use |
|---|---|---|
| `background` | `#0D0B14` | Main app background |
| `surface` | `#171421` | Cards and panels |
| `surface-elevated` | `#211C30` | Dialogs and elevated surfaces |
| `border` | `#342D46` | Dividers and outlines |

### Brand
| Token | Hex | Use |
|---|---|---|
| `primary` | `#8B5CF6` | Main actions and selected states |
| `primary-hover` | `#A78BFA` | Hover and emphasis |
| `accent-pink` | `#EC4899` | Secondary accent |
| `accent-cyan` | `#22D3EE` | Occasional music/visual accent |

### Text and status
| Token | Hex | Use |
|---|---|---|
| `text-primary` | `#F8F7FC` | Main text |
| `text-secondary` | `#B7B1C8` | Supporting text |
| `text-muted` | `#817A94` | Metadata |
| `success` | `#22C55E` | Success state |
| `warning` | `#F59E0B` | Warning state |
| `danger` | `#EF4444` | Errors and destructive actions |

Use gradients sparingly, for example `#8B5CF6` to `#EC4899`. Never use colour alone to communicate status.

## 3. Typography
Recommended pairing:
- **Headings:** Space Grotesk, weights 500–700.
- **Body/UI:** Inter, weights 400–600.
- **Optional editorial accent:** Playfair Display, used sparingly for music-story templates only.

Typography scale:
| Style | Size | Weight |
|---|---:|---:|
| Display | 36–48px | 600–700 |
| H1 | 30–36px | 600–700 |
| H2 | 24–28px | 600 |
| H3 | 20px | 600 |
| Body | 14–16px | 400 |
| Small | 12–13px | 400–500 |
| Button | 14–15px | 600 |

Use a consistent line-height and avoid decorative fonts for navigation or long-form content.

## 4. Layout and spacing
- Use a 4px spacing base.
- Desktop content should have a readable maximum width.
- Use responsive layouts for mobile, tablet and desktop.
- Main navigation must remain clear and predictable.
- Use consistent card radii (12–18px).
- Use visible focus states and keyboard navigation.
- Avoid excessive shadows, neon glow and gradients.

## 5. Component guidance
- Buttons: clear primary, secondary, ghost and destructive variants.
- Cards: dark surfaces with subtle borders.
- Inputs: visible labels, focus rings and inline validation.
- Compatibility score: show as an estimate and include reasons for the match.
- Friend request actions: distinguish pending, accepted and declined states.
- Chat: visually distinguish sent and received messages; maintain readable contrast.
- Stories: vertical 9:16 canvas, separate background and editable overlay layers.

## 6. Story editor design
- Full-height editor workspace.
- Portrait 9:16 preview canvas.
- Editing controls in a side panel on desktop and bottom sheet/panel on small screens.
- Text controls: font, size, colour, alignment, background and position.
- Image filters must affect the background only, not text or stickers.
- Provide undo/redo, delete selected layer and preview before publishing.
- Keep text within safe areas so it is not hidden by story controls.

## 7. Accessibility
- Meet WCAG AA contrast targets where practical.
- Support keyboard operation.
- Use semantic controls and labels.
- Provide accessible names for icon-only buttons.
- Respect reduced-motion preferences.
- Do not rely only on colour to show selection, errors or status.

## 8. Design consistency
Use design tokens rather than hard-coded colours and spacing in components. New pages must reuse the same typography, surfaces, button styles, border radii and interaction patterns.
