# Palarnia Północ

A one-page site for a fictional Warsaw specialty coffee roastery, styled like a print magazine: paper and ink, sharp rules, an editorial type hierarchy, and one loud idea in the middle of the page.

## What it is

- `index.html`: semantic page structure in Polish (hero, roast dial, coffee list, brew guide table, visit/contact, footer).
- `styles.css`: all layout and typography. Desktop and mobile layouts are designed separately; no framework, no build step.
- `script.js`: the roast dial interaction and the palette interpolation that runs with it.

## How to run

Open `index.html` directly in a browser, or serve the folder:

```sh
python3 -m http.server 8000
```

and visit `http://localhost:8000`. The only network request is Google Fonts (Fraunces and Space Grotesk); the site works without JS as a readable static page.

## Design decisions

**Signature interaction: the roast dial.** The visitor drags a handle around a 270° gauge (or uses arrow keys, Home/End, Page Up/Down) to move a continuous roast value from light to dark. The whole page responds: background, text, rules, accent, the bean illustration in the hero, the roast dots in the coffee list, and the stage description. Colour stops are interpolated in JS and written as CSS variables on `<html>`, so every component reacts through the same tokens. The hero bean rotates gently as the roast progresses, echoing a drum roaster.

**Colour: paper and ink, not beige by default.** `#f4efe6` is used as actual editorial paper with hard ink blocks (`#17130e`) in the hero panel and the visit section. Burnt orange `#c8501b` is the single accent, reserved for display italics, section numbers, the dial arc and underlines. As the roast darkens, the page moves through warm tan and deep brown to ink, with text switching between ink and paper around the midpoint; `--muted` and `--accent-text` are nudged toward the foreground in JS to keep WCAG AA contrast across the range. Panels stay dark throughout so their content never loses contrast mid-transition.

**Typography does the work.** Fraunces (variable, optical sizing, italic for the hero's second line and section numerals) carries the display voice; Space Grotesk handles body copy at 18px with 1.65 line height. The hero breaks out of the 12-column grid through the right-hand ink panel, which bleeds to the viewport edge while everything else aligns to the 1240px container.

**Section rhythm.** Coffees are an editorial list with numbered rows, origins and tasting notes, not cards. The brew guide is a real table that turns into labelled stacked rows on narrow screens. Section numbers (`01`–`04`), rules and alternating paper/ink blocks carry the magazine feel. Copy is specific Polish prose with real prices, grams, temperatures and opening hours; no testimonials, stats, or placeholder links.

**Motion and accessibility.** Motion is limited to state changes under 200ms: hover states, the dial arc, and the palette transition. `prefers-reduced-motion` removes transitions and smooth scrolling. The dial is a keyboard-operable `role="slider"` with `aria-valuenow` and Polish `aria-valuetext`; the page has a skip link, visible focus rings, a real table caption and labelled navigation. All links go to working anchors, `mailto:`, `tel:` or a maps search.

**Mobile.** Below 900px the grid collapses in a deliberate order, the dial centres, coffee rows reflow to an index/name/notes/meta stack, and the brew table becomes labelled blocks at 820px. Below 640px the header becomes two rows with the nav on its own line, so nothing is squished or hidden.
