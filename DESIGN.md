---
name: SnipLink
version: 1
description: >-
  SnipLink — short links, QR codes and honest click analytics. A violet-led
  identity on a soft lavender wash: deep violet does the talking, white cards
  carry the work, amber is reserved for Premium and expiry signals only.
colors:
  wash: "#f2effc"          # page background — soft lavender wash, never plain white
  wash-2: "#eae4fa"        # banded section background
  card: "#ffffff"          # cards and panels
  ink: "#241640"           # primary text — deep violet-black
  ink-soft: "#5f5480"      # secondary text
  brand: "#6d28d9"         # primary violet — actions, links, live state
  brand-2: "#5b21b6"       # hover / deep violet
  brand-bright: "#8b5cf6"  # focus rings, glows, dashed accents
  brand-tint: "#ede9fe"    # icon tiles, pills, soft fills
  hero-1: "#2e1065"        # hero gradient start (deep violet)
  hero-2: "#4c1d95"        # hero gradient end
  hero-accent: "#c4b5fd"   # headline accent + eyebrow on the hero
  amber: "#b45309"         # Premium + expiry ONLY
  amber-tint: "#fef3c7"
  line: "#ddd3f5"          # borders on the wash
  danger: "#b3372c"        # errors and destructive actions
  danger-tint: "#fdecea"
typography:
  display:
    fontFamily: "Bricolage Grotesque"
    fallback: '"Avenir Next", "Trebuchet MS", system-ui, sans-serif'
    usage: "Headlines, logo, prices, step numerals. Tight tracking (-0.02em to -0.03em), weight 700-800."
  body:
    fontFamily: "Instrument Sans"
    fallback: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
    usage: "UI text and paragraphs. 0.95-1.13rem, line-height 1.5-1.6."
rounded:
  card: 14px
  card-lg: 18px
  shortener-card: 20px
  input: 10px-12px
  button: 999px            # pills, always
spacing:
  wrap: 1180px
  section: 72px
  hero: "72px top / 84px bottom"
shadows:
  card: "0 1px 2px rgba(46,16,101,.06), 0 10px 30px rgba(46,16,101,.09)"
  shortener: "0 24px 60px rgba(20,5,50,.35)"
  primary-button: "0 6px 16px rgba(109,40,217,.28)"
components:
  button-primary: "brand background, white text, pill, lifts 1px on hover, presses on active"
  button-ghost: "white background, line border, brand text on hover"
  button-light: "white background on violet surfaces, brand-2 text"
  feature-icon: "46px tile, brand-tint gradient, brand glyph, 12px radius"
  pill-live: "brand-tint background, brand-2 text — the ONLY live/active treatment"
  pill-off: "grey — disabled is grey, never a colour"
motion:
  easing: "cubic-bezier(.22,.61,.36,1)"
  reveal: "opacity + translateY(14px), 600ms, staggered 60-80ms, once, on scroll into view"
  hero-entrance: "eyebrow, headline, sub, shortener card, stats — staggered rise on load"
  hero-glows: "two radial violet glows drift slowly (transform only, 16-20s alternate)"
  hover: "cards lift 3px with a deeper shadow; nav underlines draw left-to-right"
  rules: "transform and opacity only; every animation disabled under prefers-reduced-motion"
---

# SnipLink design identity

## Voice

A utility with a personality. SnipLink is a tool people use in ten seconds,
so the design is confident and quiet: one violet family, generous white
cards on a lavender wash, and copy that says exactly what happens. It must
never look like a generic SaaS template — the lavender wash, the deep
violet hero and the Bricolage Grotesque display type are its signature.

## Hard rules

- **No green, anywhere.** Live/active state is violet (`brand-tint` pill,
  `brand-2` text). Disabled is grey. Errors are `danger` red. Amber is
  Premium and expiry only.
- **The page background is the lavender wash `#f2effc`, never plain
  white.** White is for cards. Do not whitewash sections.
- **One design system per page.** Violet is the only chromatic voice;
  amber appears only where money or expiry is involved.
- **The shortener is the product.** The hero exists to get a long URL
  pasted. Nothing may compete with the shortener card for attention.
- **The admin panel is a different design on purpose** (light top-bar
  shell, pale violet-grey surfaces, dense tables) and must stay distinct
  from this public design and from every other project's panel.

## Layout

- Content wraps at 1180px with 20px side padding; left and right edges
  always align.
- Hero: deep violet gradient (`hero-1` → `hero-2`) with two soft radial
  glows, white shortener card floating on it, stats and recent links
  below the card in hero colours.
- Sections alternate wash / `wash-2` band / white cards; the Premium
  band returns to the deep violet gradient.
- Homepage order: hero → how it works (3 steps) → features → QR band →
  Premium band.

## Typography

Bricolage Grotesque for display — it has a slightly hand-set, grotesque
character that keeps headlines from reading as template output.
Instrument Sans for body and UI. Tight tracking on display sizes,
comfortable 1.5–1.6 line-height on body text. Fonts are self-hosted via
`next/font` — no runtime requests, no layout shift.

## Motion

Motion is seasoning, not the meal: a staggered hero entrance, reveals
on scroll (once, staggered), drifting hero glows, 2–3px card lifts and
drawing nav underlines. Transform and opacity only, one easing curve
everywhere, everything off under `prefers-reduced-motion`.
