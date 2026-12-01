# Settled decisions

These are locked. Change one only when Jason says so in writing, and then edit this file in the same change.
Dates are when Jason decided. "Practical" means our own choice, labelled that way on sheets.

## D1 to D11: values that used to disagree (decided 2026-11-30)

The live app (`src/lib/build.ts`), the sheet generator (`model.py`) and the sheets each had their own number for these. Each is now one rule in `src/model/rules.ts` (PR #7) with Jason as its basis.

| # | Value | Decision |
|---|---|---|
| D1 | Concrete per post | Computed from net hole volume: (hole area minus post area) × (max(frost, 36 in) + 1 1/2 in crown) ÷ bag yield (0.375 cu ft per 50 lb bag), rounded up per post. **Updated 2026-12-01 by A1 below:** with the 12 in hole that is 6 bags at 36 in, 7 at 42 in. |
| D2 | Excellent (F-104) post length | Height above grade + max(frost, 36) + 2 in into gravel, rounded up to a stocked length. With the pergola (9'-0" above grade) that is 14 ft stock up to 46 in frost. F-104's "12 ft" note is wrong. |
| D3 | Best (F-103) posts | Stays as drawn: 10 ft PT line posts, 24 in embedment, concrete only at corner and gate posts. Keeps Best distinct from Excellent in cost and effort. |
| D4 | Wood bed fill | To 1 in below the top board, order +10% for settling, rounded up to the half yard per part. |
| D5 | Stock tank soil | 50/50 bagged soilless potting mix + finished compost. |
| D6 | Rim gaps | Two constants: wood beds 1 in, stock tanks 3 in. |
| D7 | 4×4 bed corner posts | The cut optimizer picks the stock lengths. |
| D8 | Best seat cap stock | The cut optimizer picks the stock (10 ft for the 8'-5" piece) and drives the material list. |
| D9 | Bed screws | 24 per course per bed (3 per board end, each face). |
| D10 | Gate side | The owner places the gate. South-most side is only the starting suggestion. |
| D11 | Soil volume | From inside dimensions (outside minus 2 × actual wall thickness each way). |

## A1 to A3: the three open audit calls (answered 2026-12-01)

| # | Audit item | Decision |
|---|---|---|
| A1 | 4.15 Post footings | **Gate posts go in concrete at every fence level** (Good through Excellent), because they move the most. **General footing rule for every concrete-set post:** hole diameter at least 3× the post width (a 4×4 is 3 1/2 in actual, so a 12 in hole; sheets showing 10 in are wrong); bottom of concrete below frost depth (36 in minimum); 6 in compacted gravel at the base; concrete belled slightly at the bottom to resist uplift. Concrete: 6 bags (50 lb) per post at 36 in, 7 at 42 in. The bell is not counted, so it is a small cushion. Best line posts stay per D3. Already in PR #7's rule book. |
| A2 | 5.2 F-100 redline questions | **Excellent corner beam layout approved:** north-south beams run through, east-west beams hang on face-mount hangers. **Beam and joist details are added to the sheets after this handoff** (roadmap M5). **Rabbits:** 24 in hardware cloth runs continuously around the whole fence perimeter, every bay and the gate. The open-questions block comes off F-100; F-104, F-201 and the bid add the cloth. Not yet in PR #7 (roadmap M1). |
| A3 | 5.10 "Not engineered" note | Goes on **every sheet** as a general note, together with the footing rule above as a general note. |

## Product and build rules

- **Gate:** opens a full 90° so a wheelbarrow gets through. Main path at the gate = gate clear width + 6 in (4'-6" for a 4 ft gate). (2026-11-29/30)
- **Bid form:** our own design. Base bid = the owner's own picks as drawn; other tiers are alternates priced as an add or a (deduct). (2026-11-29)
- **Construction sheets win** over Build screens when they disagree. One sample garden everywhere: the A-101 garden, 30'×24', 8 Better beds (4×8), Excellent fence, gate on the main path.
- **Bed styles:** Wood bed (Good 9 1/4 in, one 2×10 course; Better 18 1/2 in, two; Best 18 1/2 in + 2×6 seat cap), Stock tank (its own style, sheet B-104, replaced "steel kit" 2026-11-27), Low sun (E-101), In the ground. Bed shapes (joined beds, pots: B-105/B-106) are storyboarded, still in review.
- **Soil:** wood beds 2/3 screened topsoil + 1/3 finished compost to 1 in below the top board; tanks and pots 50/50 soilless + compost to 3 in below the rim; UConn soil test recommended. (2026-11-30)
- **Fence and construction:** offered as Good / Better / Best / Excellent tiers. Fence heights and aprons follow UGA Extension C1027-9. Excellent bays 6'-0" O.C. max. Excellent posts 4×4 cedar, 14 ft stock, 9'-0" above grade, carrying the pergola beam.
- **Construction-document quality:** Jason is an architect. Plan, elevation and details per build type; Excellent fence includes gate details with hinge and latch hardware specs. Ground lines level and aligned across a row; details evenly spaced and centred under their titles; no overlapping labels; true architectural scales.
- **Sun fit is critical:** every crop the user picks shows clearly whether it works with its bed's sun hours, on the "what you eat" page and the Grow crop cards.
- **Sources:** planting dates, varieties and pests come from the address's state land-grant Extension (CT first: UConn, CAES; NY, MA, RI done). Plant pairings only when trials or Extension reviews back them; no folklore claims.
- **Copy voice:** must not read as AI-written. No comma-paired slogans, triplets, "not just X", one-word sentences. Headers say a specific thing in Jason's voice. See the voice guide doc in project memory.
- **Pricing (starting guesses):** free tier; $39 one-time build plan per garden; $24/yr season planner; $29 landscape plan (Release 2). Payments are Release 2.

## Platform and process rules

- **Stack:** Next.js 15 on Vercel, Supabase (sign-in and saved plans), Cloudflare DNS. Pushing to `main` deploys live to www.lightloam.com (invite-only).
- **No code goes live until the Release 1 deployment, on Jason's go.** PR #7 stays open and unmerged on purpose until then. Do not merge any PR without Jason's word.
- **Storyboard first:** the storyboard canvas is the source of truth. Finish storyboarding every remaining piece, then push everything to the site at once, with a shared design kit and a side-by-side frame check before merge.
- **One garden model:** every screen, cut list, shopping list, budget, bid form and PDF reads one takeoff computed from one saved garden file. See `docs/data-model.md`.
- **Name and look:** "Hortara" is a placeholder (Light & Loam is the old working name; Leaf & Loam conflict). No renaming of the live site until the final name is chosen and cleared. Storyboard already uses Hortara and the "Four leaves" mark. Type: Libre Caslon + Libre Franklin + IBM Plex Mono. Look: "Field" (full-bleed satellite photo, frosted panels, deep teal + coral).
- **Map imagery:** USGS by default, Esri as the switch. CT ECO orthophotos (higher resolution) are queued for the Sunday 1 AM task, storyboard first.
- **Lawyer review:** skipped for now (2026-11-29).
