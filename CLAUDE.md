# Wellness Theme — Shared Guide

This file is read by every chat that works on this theme (one chat per section group). Keep it as the
single source of truth for brand and code conventions so all sections look like one theme.

## Brand feel
- Calm, natural, trustworthy. Lots of white space, soft edges, unhurried motion.
- Copy tone: warm, simple, encouraging. No medical claims ("cures", "treats", "heals").

## Design tokens (placeholders, replace with the final brand values)
| Token | Value | Use |
|---|---|---|
| `--color-bg` | `#FAF7F2` | Page background (warm off-white) |
| `--color-surface` | `#FFFFFF` | Cards, panels |
| `--color-primary` | `#5B7B6A` | Sage green: buttons, links |
| `--color-accent` | `#D9A88F` | Clay/peach: highlights, badges |
| `--color-text` | `#2F3A34` | Body text |
| `--color-muted` | `#6E7A73` | Secondary text |
| `--radius` | `16px` | Cards, images, buttons |
| `--font-heading` | Serif (e.g. "Fraunces") | Headings |
| `--font-body` | Sans (e.g. "Inter") | Body, UI |

Define these once in `assets/theme.css` under `:root`. Sections use the variables, never raw hex.

## Code conventions (Shopify Online Store 2.0 by default)
- One section per file: `sections/<name>.liquid`, with a `{% schema %}` block so merchants
  can edit text, images and colours in the theme editor.
- Reusable bits go in `snippets/` (e.g. `button.liquid`, `product-card.liquid`).
- Section CSS lives in `assets/section-<name>.css`, loaded only by that section.
- Mobile-first, responsive down to 360px wide.
- Accessibility: alt text from settings, visible focus states, 4.5:1 text contrast,
  `prefers-reduced-motion` respected.
- No external JS libraries unless agreed; small vanilla JS in `assets/section-<name>.js`.

## Who owns what
| Chat | Sections |
|---|---|
| Hero & Header | Announcement bar, header/navigation, hero banner, image-with-text intro |
| Shop Sections | Featured collection, product card, product page main, ingredients/benefits, bundles |
| Content & Footer | Brand story, testimonials, FAQ, newsletter signup, footer |

Each chat must only edit files for their own sections. Shared files (`assets/theme.css`,
`snippets/button.liquid`, `layout/theme.liquid`) are changed only after agreeing it in the main chat.
