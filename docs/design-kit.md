# Hortara design kit: M8 Gate 1 (proposed, 2026-12-07)

Status: **drawn, awaiting Jason's approval.** Nothing here is applied to app screens yet. Gate 2 (rolling the kit across the other screens) starts only on his word.

Storyboard page: "M8 · Design kit, Gate 1 (proposed)" on the Hortara storyboard. The M7 frames are unchanged.
Token file: `src/styles/hortara-tokens.css` (not imported anywhere yet).
Frame generators: `tools/storyboard/m8/` (Python, writes `.dc.html` frames).

## Direction
Garden and playful first, architecture as a quiet spine. Warm New England daylight: cream paper, forest greens, golden-hour sun, restrained cedar and terracotta, and the real property photography. Structure comes from 1px rules, editorial spacing and Plex Mono data, not from boxes.

What we don't do: uniform rounded-card grids, drop shadows, gradient or glow headers, pill clusters, decorative icons, frosted glass. Copy stays plain field-guide voice (see copy-voice rules).

## Tokens (summary; full values in the CSS file)
- **Surfaces:** paper #FAF7F0 (ground), cream #F2ECDF (bands, summary panels), linen #E7DFCD (bar tracks), rule #D8CFBC, rule2 #B5A88E.
- **Ink:** ink #17251F, ink2 #47534D, ink3 #5F6963 (labels and control borders, 5.3:1).
- **Greens:** forest #1F4A36 (brand, selected, links), forest2 #2E6248 (works dot), sage #E3EADB tint, moss #5B7A4A swatch only.
- **Light and material:** sun #E2A23B (sun data only), sundeep #8A5A10 (sun text), sunpale #F6E7C8 (accent type on photos), terra #B04A2A (the one action per screen), terraink #9B3D20 (accent words, Doesn't fit), cedar #9A6A42 swatch only, night #10241D (photo ground, footer).
- **Type:** Libre Caslon Text for display, titles and names (never buttons, cells or paragraphs). Libre Franklin for UI and body. IBM Plex Mono, always tabular, for sizes, counts, prices, sheet codes, eyebrows and tags.
- **Space:** 4, 8, 12, 16, 24, 32, 48, 64, 96. Desktop 1440 with 56 margins and 12 columns; phone 390 with 20 margins and 4 columns.
- **Edges:** 1px rules everywhere; boxes (r8) only for crop and part entries; controls are r999 with a 1px ink3 edge; focus is 2px forest with 2px offset (paper on photos); tap targets 44px minimum.
- **Status:** Est. = dotted mono tag; Verified = solid forest tag with check, only when the user replaced a number; code values carry no tag. Works = forest2 dot + text; Doesn't fit = terraink cross + text. Never colour alone.

## Homepage arrival (first visit only)
Sequence over 2.7 s: dim glow at upper right, photo comes alive (shade lifts), 4% push-in, a low light sweep crosses the yard and lights the beds, the Caslon wordmark resolves and lifts away, scrim, nav and hero UI fade in.

Rules for the build:
1. The page is fully rendered and usable from the first frame. Animation is opacity and transform only.
2. Play once per browser: set `localStorage["hortara.arrival.v1"]` when it starts. Return visits get the end state instantly.
3. Any pointerdown, keydown, wheel, scroll or touchstart removes `.is-playing` and jumps to the end state.
4. `prefers-reduced-motion: reduce` gets no animation (CSS handles it; the script also skips).
5. Static fallback: without the `.is-playing` class, everything sits in its end state, so a script error, slow font or failed image never blocks the page. The night-green ground shows if the photo fails.
6. No audio. On phones, serve the 1x photo crop and skip the bed-mask sweep layer if the device reports save-data.

## Pilot screens (all on the M8 page, desktop + phone, each with an existing-vs-proposed board)
1. Home / arrival hero.
2. Grow crop picks (Grow 02): defaults kept, Why drawer, Works/Doesn't fit, sun bar per crop, plants and spacing per crop, per-bed capacity.
3. Build 01 summary: Plex Mono ledger, $8,796, 8 cedar beds, Excellent fence spec list, Est. vs Verified, UX2 tab row Summary, Exploded view, Steps, Shopping list, Sheets.

## Behavior changes flagged (not built, need Jason's OK)
- The arrival transition itself.
- Phone hero: photo band on top, type below on night green.
- Grow: per-crop plant and spacing counts, a "Your 8 beds" table in the rail, an Add a crop button, small lede wording change.
- Build: UX2 tab row, Soil as its own ledger row, a Size and amount column, Excellent fence spec list in the ledger, both questions at the top, summary first on phone.

## Found while drafting (not changed)
- Home tier drawings show 6x6 posts on a 24 in pier; the shopping list buys 4x4 posts.
- Alyssum needs 6+ hrs on the storyboard but 4 hrs in crops.ts.
- Artichoke has no catalog entry or drawing.
- The Dec 7 batten raises the sample takeoff to about $9,092; screens keep $8,796 until M11.
