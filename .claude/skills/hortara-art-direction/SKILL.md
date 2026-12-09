---
name: hortara-art-direction
description: Use for any Hortara visual, layout, copy-on-screen, motion or storyboard work. Points at the locked docs for every value, adds the Dec 9 refinements, motion rules and the four bridges, and requires a real-browser look before Jason sees anything.
---

# Hortara art direction

Hortara is garden and playful first, with architecture as the quiet organizational spine. Warm New England daylight, real garden photography, 1px rules, Plex Mono numbers. Structure comes from spacing and rules, not boxes.

This skill does not hold token values. It tells you where they live, what was decided on top of them, and how to check your work. If a file named here has moved, find it by name and flag the move to Jason. Never guess a value.

## 1. Read before you design

| What | Where |
|---|---|
| Locked decisions (D1-D11, A1-A7, UX1-UX2, Q1-Q12) | `HANDOFF.md`, `docs/decisions.md` |
| Tokens, type, edges, arrival rules, band rule | `docs/design-kit.md`, `src/styles/hortara-tokens.css` |
| Copy voice and banned patterns | Copy voice guide (project files and memory `copy-voice`) |
| Image sources and credits | `photos/register.json`, `credits.md` |
| Sheet layout | Drafting rules in `docs/decisions.md` |
| Frames | Hortara storyboard, M8 page (source of truth; the live site follows it) |

Locked decisions are not re-argued. Milestones are hard stops unless Jason says continue.

## 2. Look rules (M8 with the Dec 9 refinements)

Keep:
- Cream paper, forest band where the title spans the screen, forest header only on split screens.
- Real crop and garden photos on Grow and Build. Drawn crop graphics never replace them.
- The sun bar (need vs bed hours), the yard sun map, top-down crop drawings, exploded views and sheets.
- Terracotta for the one action per screen, or a shortfall that needs action. Sun colour on sun data only.
- The home hero: big centred wordmark over the photo, the sunlight move plays, the wordmark fades away. The wordmark will be redrawn from Jason's handwriting; don't redesign it.

Never (the generic tells, removed Dec 9):
- Italic or coloured accent words inside headlines. Italic is allowed only as a rare, intentional editorial moment, never as routine emphasis.
- All-caps tracked labels or eyebrows, and middle-dot label strings ("BUILD · YOUR BUILD SUMMARY").
- Arrows on buttons.
- The same status word repeated down a list where structure could say it.
- Card grids, drop shadows, glow or gradient headers, frosted glass, decorative icons, pill clusters.

Labels:
- Word-only labels: Libre Franklin 13px, weight 600, sentence case, no tracking.
- Labels with numbers or codes stay IBM Plex Mono, tabular.
- Step labels read "01  Site" (two spaces), not "01 · Site".

Controls (Jason, Dec 9):
- Buttons, chips, segmented controls and inputs use a continuous corner between pill and square, like Apple's G2 curve.
- CSS: `border-radius` about 0.36 x the control's height (46px button = 17px, 52px segmented group = 19px) plus `corner-shape: squircle`. Chrome 139+ draws the true curve; other browsers fall back to the plain radius at the same size, which is acceptable.
- Never `border-radius: 999px` on a control again. Photo and part boxes stay r8.

## 3. Voice on screen

- Headlines are short, confident statements with a point of view: a benefit, an idea or a promise, not a description of the section below.
- Supporting copy carries the explanation, the numbers and the detail. Keep it warm and plain.
- Emphasis comes from scale, spacing and line breaks, not styling single words.
- Banned (see the copy guide): comma or period paired slogans, a second line that restates the first, triplets, "not X, it's Y", "not just", one or two word dramatic sentences, em-dash punchlines, cute reframes, stock openers, hype words. Factual "not" disclaimers are fine.
- Never claim a capability the product doesn't have. Check the claim against the code or the storyboard.
- Approved homepage set (Dec 9): hero "Find the sunniest spot in your yard." with a deck line at 0.6em "Know what will grow there."; How it works "A plan drawn on your own yard."; Site "See where the sun falls"; Grow "Plant for the sun you have"; Layout "Lay out the beds"; Build "Drawings you can build from"; Sources "Every claim has a source."; closing "Start with your address."
- Check line breaks at 1440 and 390. No single word left alone on a headline's last line.

## 4. Layout notes

- Home How it works (live site): the Site aerial stays pinned (`position: sticky`) while Grow, Layout and Build scroll beside it. On a static frame the space under it looks empty; that is expected.
- A label drawn on a photo sits clear of the shape it marks, aligned to one of its edges, never over a neighbour's yard. The marked shape gets a 2px sun outline and a faint sun fill.

## 5. Motion

Tokens (proposed in the design doc; move into `hortara-tokens.css` only on Jason's OK):

| Token | Duration | Easing | Use |
|---|---|---|---|
| tap | 90-120 ms | ease-out | press, check, selected |
| quick | 160-200 ms | cubic-bezier(.2,.7,.2,1) | hover rule, chip in or out, tooltip |
| drawer | 260-320 ms in, 70% out | cubic-bezier(.2,.7,.2,1) | Why and Extension drawers, Change panels |
| step | 450-600 ms | cubic-bezier(.4,0,.2,1) | step to step, Build sub-nav |
| bridge | 900-1,400 ms | cubic-bezier(.4,0,.2,1) then settle | the four bridges |
| arrival | 2.7-3.5 s | as approved | home, first visit only |
| grow | 300-500 ms | 3-4% overshoot | organic only: sprout, leaf, plant into bed |

Rules: opacity and transform only. Exits faster than entries. Nothing loops except a real progress state. Stagger at most 40 ms per item and 6 items. Any input skips to the end state. Reduced motion gets a 150 ms crossfade or nothing. The saved garden is written before a move starts. Code, not video, for anything showing our data or drawings; Runway clips stay decorative.

## 6. The four bridges

One traveller per bridge; everything else fades around it. Sun stays warm from the upper right. Forward comes from the right or below; back reverses exactly. Early bridges are organic, later ones precise. No orbit, spin, parallax stacks, 3D flips or morphing; push-ins under 6%.

1. Arrival to Entering the Plan (light): the hero still eases toward the yard, crossfades to the aerial of the typed address at the same scale, the sun settles on the best spot, the address carries into the top bar. About 1.2 s.
2. Site and Layout to Grow (growth): bed outlines hold while the map softens to paper; crop pictures drop into each bed with the grow overshoot; each bed's sun bar slides in beside it. About 1.1 s, 40 ms stagger.
3. Grow to Build (material): one planted bed tilts from plan to axonometric, plants recede to a tint, cedar draws in as linework, the fence traces around, the ledger rises below. About 1.3 s.
4. Build chain (drawing): Summary to Exploded (parts separate along their axes, callouts draw), Exploded to Steps (parts return in build order, the cure break is a visible pause), Steps to Shopping list (the step's parts tick into their aisle rows, nothing flies), Shopping list to Sheets (the axonometric flattens into plan and elevation linework, border and title block draw in). Step token each; exploded entry up to 900 ms. Built first.

If two bridges start to feel alike, the later one gets quieter, not louder. Storyboard each bridge (frame strip, desktop and phone) before any code.

## 7. Visual review (every significant visual change)

A passing build or lint is never evidence of visual quality.

1. Open the storyboard frames and design-kit.md you are matching; name them.
2. List the intended change: what, which screens, which sizes. Everything else stays untouched.
3. Implement only that scope, with tokens only.
4. Run it: the app with the mocked Meriden sample, or the storyboard frames through the artifact emulator.
5. Screenshot at deviceScaleFactor 2 for anything Jason sees; put it beside its frame on a compare board.
6. Desktop 1440 x 900 and phone 390 x 844 at least; 1024 for split screens. Check bands, wrapping titles, orphans, tap targets.
7. Motion: record video and a frame strip every 100 ms; repeat with reduced motion and with a click halfway to test skip; check keyboard focus.
8. List shortcomings honestly against the checklist below, including what wasn't tested.
9. Fix and repeat 3-8, at most three rounds before asking Jason.
10. Present boards, strips, what's fixed and what's open, and the exact scope. Hard stop for his approval.

Checklist: matches the frame at 1440 and 390; tokens only; one terracotta action; a real photo, drawing or yard number is the focal point; no tells from section 2; copy passes section 3; contrast 4.5:1, visible focus, 44px targets; no jump, flash, reflow mid-move; reduced motion and skip land on the end state; works with images blocked.

## 8. Boundaries

- Storyboard first, then code. The storyboard is the source of truth.
- No new paid tools or subscriptions. No merges or deploys without Jason's word.
- Keep motion work apart from milestone scope unless Jason folds it in.
