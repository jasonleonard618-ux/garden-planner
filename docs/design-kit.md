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
- **Light and material:** sun #E2A23B (sun data only), sundeep #8A5A10 (sun text), sunpale #F6E7C8 (accent type on photos), terra #B04A2A (the one action per screen), terraink #9B3D20 (Doesn't fit), cedar #9A6A42 swatch only, night #10241D (photo ground, footer).
- **Type:** Libre Caslon Text for display, titles and names (never buttons, cells or paragraphs). Libre Franklin for UI and body. IBM Plex Mono, always tabular, for sizes, counts, prices, sheet codes and number labels. Word-only labels are Libre Franklin 13/600 sentence case (Dec 9).
- **Space:** 4, 8, 12, 16, 24, 32, 48, 64, 96. Desktop 1440 with 56 margins and 12 columns; phone 390 with 20 margins and 4 columns.
- **Edges:** 1px rules everywhere; boxes (r8) only for crop and part entries; controls use a continuous corner (radius about 0.36 x height plus `corner-shape: squircle`, see Dec 9 below) with a 1px ink3 edge; focus is 2px forest with 2px offset (paper on photos); tap targets 44px minimum.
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

## Gate 2 rules (Dec 7, all remaining boards)
- Complex screens are carried, not redrawn: `reskin.py` swaps colour, ground, glass and type colour on the M7 markup and leaves words, data and scripts alone. Check with a text diff against the original.
- Selected option = forest fill with paper type, continuous corner (was a pill until Dec 9). Unselected = transparent with a 1px rule.
- Terracotta is the one action per screen. It is also used for a warning state that needs action, such as a bed that falls short of sun. Harvest and season bars use sun.
- Category tags (task kinds, crop roles) are a 7 px dot and a Plex Mono word. Never a filled pill.
- Data drawn on a photo or plan: forest badge, paper type.
- Repeating groups (weekends, sheets) are ruled columns or rows. No filled card grids.

## Stage 2 band rule (Jason, Dec 7)
- Full-width forest band only where the title runs across the whole screen (Steps, Shopping list, Calendar, This week, Saved progress 02 to 04).
- Split screens, where a left panel sits beside the main work (Sheets, Layout, Site 06, 06b, Beds, Saved progress 01), keep only the header (the night bar below, Dec 11). The panel title stays ink on paper and the main work keeps its full width.
- Calendar bars: harvest 12 px in the crop's dot colour, start indoors 10 px hatched.

## Carried M7 issues (flagged in Gate 2, not changed)
- Site 04 fills the whole 48 x 32 spot (12 beds at the defaults); the sample is 8 beds in 30 x 24.
- The thumbnails on Build 05 Sheets are older drawings (96 ft fence, Columbus frost); swap them for the sample-m5b sheets.
- The Grow 03 plan picture still has the mint hatch from the Field look.

## Dec 9 refinements (Jason, 2026-12-09)
Applies to every board. Full rules and the review steps are in `.claude/skills/hortara-art-direction/SKILL.md`.
- Generic tells removed: no italic or coloured accent words in headlines (italic only as a rare intentional editorial moment), no all-caps tracked labels or eyebrows, no middle-dot label strings, no arrows on buttons. Supersedes the old copy rule that allowed an accent on a fact.
- Labels: word-only labels are Libre Franklin 13px 600, sentence case, no tracking. Labels with numbers stay Plex Mono. Step labels read "01  Site".
- Controls: continuous corner between pill and square, like Apple's G2 curve. `border-radius` about 0.36 x control height (46px button = 17px; 52px segmented group = 19px) with `corner-shape: squircle`; Chrome 139+ draws the true curve, others fall back to the plain radius. No `999px` on controls.
- Homepage voice: short headlines with a point of view, detail in the supporting copy, emphasis from scale and line breaks. Approved set: hero "Find the sunniest spot in your yard." plus deck line "Know what will grow there." at 0.6em; "A plan drawn on your own yard."; "See where the sun falls"; "Plant for the sun you have"; "Lay out the beds"; "Drawings you can build from"; "Every claim has a source."; "Start with your address."
- Home How it works: on the live site the Site aerial is `position: sticky` while the three steps on the right scroll past it.
- Labels on photos sit clear of the shape they mark, aligned to an edge; the shape gets a 2px sun outline and a faint sun fill.

## One header on every screen (Jason, 2026-12-11, locked)
- One persistent 64 px header on every screen and bridge: a `--night` (#10241D) bar with a 1 px mist rule (`--header-rule`, rgba(201, 214, 204, .25)) on its bottom edge, sitting over the forest band where a screen has one. Supersedes the Stage 2 header that was transparent over the band.
- The header is never unmounted or swapped between steps or bridges. The 38 px handwriting wordmark stays put; only the right-hand content (address, step label) changes.

## Bridge 1 spec: Hero to Sun (Jason, 2026-12-11, locked)
Full write-up: "Hero to Sun transition: seams and spec" (Claude Doc, https://claude.ai/artifact/8TqBy5AT1WjsgEkLGp7gvH). Tokens in `src/styles/hortara-tokens.css`.
- Order: arrival video (once per browser) ends on the hero still; the person types; See my yard starts the bridge. Time 0 = map layers decoded (preloaded on hero idle, capped at `--t-decode-cap` 1.2 s).
- 0-220 hero copy, form and nav out. 0-480 header scrim to the night bar, mist rule from 240. 0-700 address flies to the header.
- 0-360 sunlight wash 0 to .55 (screen blend, from the hero's sun corner, `--ease-in`); hero photo out under it 200-360; 360-1100 wash relaxes to a .08 warm tint (`--ease-out`).
- 300-3500 camera descent, about 36x on a log scale, `--ease-camera`; each map layer scales only inside its own window, then holds and hides; street-to-yard crossfade 120 ms.
- 3500-3950 lot outline draws. 3800-4750 sun band crosses the lot east to west (`--ease-sweep`) and reveals the measured sun-hours map behind it at .75.
- 4650-4850 Spot A: 2 px sun outline. 4650-5130 tint out. 4720-5200 Spot A label (Plex Mono "11.4 hrs"), Sun panel and header step label arrive last. Settled at 5200 (phone 4600, descent 2600).
- Never a radial gradient glow on Spot A. Opacity and transform only.
- Skip: pointerdown, keydown or the tab going hidden cancels every pending timer and lands on the settled state in that frame (all durations 0). Focus then moves to the Sun panel heading once, and the Spot A result is announced politely. A skip never restarts the bridge.
- Once per address: `hortara.descent.<address hash>` in localStorage; later visits get a 150 ms crossfade. `hortara.arrival.seen` gates the 3.5 s arrival video (any input skips it). A saved garden opens at its saved step with no hero and no bridge.
- prefers-reduced-motion: no wash, camera, band or slides; a 150 ms crossfade to the settled state.
- App parity: in the app the descent is one MapLibre `flyTo` on the Site tiles with duration 3200 ms (phone 2600), easing (.33, 0, .15, 1) and the same beat order. The storyboard generator (tools: b1v2.py) and the app change together or not at all.
