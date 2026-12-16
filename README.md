# Palarnia Północ

One-page site for a fictional Warsaw specialty coffee roastery (English copy;
the brand name and the Nowy Świat 41 address stay in Polish), redesigned in
December 2026: warm, alive, local — dawn before opening, roaster drum,
jute sacks, chalk batch notes.

## What it is

- `index.html` — semantic page: hero, roast dial, coffee list, brew guide
  table, visit/contact, footer. Prices are marked as examples on the page.
- `styles.css` — all layout and typography, no framework, no build step.
- `script.js` — the roast dial interaction and palette interpolation.

## Run

Open `index.html` directly, or serve the folder:

```sh
python3 -m http.server 8000
```

Only network request is Google Fonts (Bricolage Grotesque + Instrument Sans).

## Design

- Palette: butter paper `#FFF1DC`, deep oxblood brown `#451A10` in large
  blocks, tangerine `#E4572E` and mustard `#E9A820` accents, olive detail.
  One subtle warm glow in the hero, no other gradients.
- Typography: Bricolage Grotesque 800 display (hero ~88–104px, coffee names
  40–56px), Instrument Sans body 18px/1.6. Everything left-aligned.
- Layout: asymmetric grid, narrow numbered index column with hairlines,
  coffees as ruled rows (not cards), brew guide as a real table, one batch
  marquee.
- Signature interaction: the roast dial. Dragging it (or arrow keys) moves
  the roast from light to dark and the whole page palette follows, like
  beans in the drum. Keyboard-operable `role="slider"` with English
  `aria-valuetext`; `prefers-reduced-motion` respected.
- No SVG product illustrations, no fake reviews or stats; every link works
  (anchors, `mailto:`, `tel:`, maps).
