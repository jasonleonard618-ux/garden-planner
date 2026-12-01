# Canonical garden data model

Full spec: "Garden data model and validation spec" (Claude Doc, https://claude.ai/artifact/8MTACUmQBeszSJQjSzbN4e).
Code: `src/model/` on PR #7 (branch `claude/project-thread-d4jtgk`, open and unmerged on purpose).

## The idea in plain language

Think of it as one building model and one spec book. Every screen, cut list, shopping list, budget, bid form and PDF sheet is computed from one saved garden file, by one set of rules, and checked before anything is drawn. No screen or sheet does its own math.

1. **Garden file (input).** Only what the person chose: outline, beds and where they sit, bed style and tier, fence tier, gate spot and width, frost depth, region, crop picks. No computed quantities.
2. **Rule book (constants).** Lumber actual sizes and stock lengths, saw kerf (1/8 in), bay spacing, footing rule, soil mixes, overage rules. Each rule carries its basis: a cited source, a practical choice, or Jason's decision (D1 to D11, A1 to A3).
3. **Takeoff (derived).** One function turns file + rules + price book into every piece, packed board, hardware count, cubic yard and dollar.
4. **Checks (gate).** 38 checks run on every save. An error blocks the PDF and bid form and tells the person what to fix. A warning prints a note on the sheet. Info shows on screen only.

All lengths inside the model are inches. Units convert only at the edges (cu yd on the order, ft-in on drawings). Lumber is stored at actual size (a 2×10 course is 9 1/4 in).

## The garden file (`GardenFile`, schema version 2)

Positions are inches in a local flat frame: x east, y north of an `anchor` lon/lat. Any outline polygon, any bed bearing.

| Field | What it holds |
|---|---|
| `schemaVersion: 2` | Version 1 is today's saved `SiteProfile`; `migrate.ts` converts it (old "steel" becomes stock tank). |
| `id`, `name`, `savedAt` | Garden name the user saves (default "Back yard kitchen garden"). |
| `region` | State, optional county and zip. Drives the Extension source and prices. |
| `frost` | Depth in inches + basis `town-confirmed` or `assumed` (assumed prints a confirm-with-your-town note). |
| `anchor`, `outline` | Garden outline, counter-clockwise. |
| `beds[]` | Each bed: number, corner point, bearing, and type: `wood` (tier, cedar or pine, width, length), `stockTank` (size, 1 or 2 per bed), `lowSun` (tier, size, light frame), `inGround` (size, mound height). |
| `fence` | Tier (good, better, best, excellent) + gate (side, centre, clear width, swing in or out, hinge side), or none. |
| `paths`, `water`, `picks` | Path surface; drip, soaker or hand watering; crop ids picked. |

## The takeoff (`takeoff(file, prices)`)

Three passes: **pieces** (every board cut to length), **packing** (pieces onto stock boards, least total feet, then fewest boards, then fewest lengths; ported from `model.py` best_pack), then **pricing** (counts × dated regional prices). It also returns bed geometry (inside and outside size, height, fill depth, soil volume), fence layout (equal bays per run, shared corner posts, gate posts), gate swing geometry (max opening angle, clearance at 90°, path width at the gate), post spec, soil by mix, drip, paths and notes.

- Base bid = the owner's picks. Each alternate re-runs the takeoff with one choice swapped and reports the add or (deduct).
- Every price carries source, region and date. Provisional prices are flagged and raise a warning.
- The takeoff carries an input hash. A sheet is stale if its hash does not match.

## The 38 checks (`validate(file, takeoff)` and `validateSheet()`)

Tolerances: 1/16 in for lengths, 0.01 cu ft for volumes. Codes print beside each message so a problem traces back to its rule.

| Stage | Checks |
|---|---|
| Input (6) | I-SCHEMA version present; I-OUTLINE 3+ points, counter-clockwise, no crossing; I-FROST 12 to 72 in, assumed prints a note; I-RULES no disputed rule in use; I-BEDSIZE wood beds 4 ft wide max, 16 ft long max; I-PICKS every pick has a sun need, flags "doesn't fit your spot" |
| Geometry (11) | G-INSIDE beds inside outline, 18 in from edge; G-OVERLAP; G-PATH 36 in clear between beds and to fence; G-REACH path on a long side (both sides for 4 ft beds); G-GATE-PATH path at gate ≥ gate clear + 6 in; G-GATE-SWING full 90° with clearance reported; G-GATE-SIDE room for both gate posts, 12 in from a corner; G-BAYS within tier max (96 in, 72 in Excellent), equal in a run; G-POSTS count = bays + 1 gate post, corners not double-counted; G-FILL fill = height − rim gap; G-HEIGHTS heights from actual lumber |
| Quantities (10) | Q-CUT-FIT pieces and kerfs fit stock; Q-CUT-SUM every piece in the cutting diagrams once; Q-SHOP-CUT shopping list = cutting diagram boards; Q-POSTLEN post ≥ height + max(frost,36) + 2 in; Q-CONCRETE bags = per-post bags × concrete posts; Q-HW hardware = rule × geometry; Q-SOIL-SUM; Q-SOIL-MIX parts add to net; Q-SOIL-ORDER net × 1.10 rounded up to the half yard; Q-TYPES tanks and low-sun beds get their own lines |
| Cost (4) | C-PRICED no $0 lines unless "often free"; C-DATED source, region, date, 180-day warning; C-TOTAL screen, bid and PDF show one total; C-BASE base = owner's picks, alternates = difference |
| Sheets (7) | S-HASH stamp matches; S-GROUND one ground line per row, centred, evenly spaced; S-LABELS no overlaps; S-SCALE true scales above floors; S-TABLES fit at 7 pt or continue on B-201.2; S-INDEX index lists every issued sheet; S-FALLBACK say in words when a view can't be drawn |

Sheet overflow, in order: step down to the next true scale (not below the floor: plan 1/8", detail 1", section 1/2"), continue the table on a numbered sheet, move the schedule to its own sheet, then a plain "not drawn, see note" fallback that still prints quantities.

## Files on PR #7

`types.ts` (file and takeoff shapes), `rules.ts` (rule book with bases), `prices.ts` (dated price book), `geometry.ts`, `pack.ts` (cut optimizer), `takeoff.ts`, `migrate.ts`, `validate.ts`, `model.test.ts`, `fixtures/sample-garden.json`, `generated/rules.json`.

- `npm run test:model`: 14 tests, all passing as of 2026-12-01. The sample garden's fence and bed boards match `model.py` exactly.
- `npm run model:rules`: writes `generated/rules.json` so the Python sheet generators read the same numbers.

## Known gaps (tracked in the roadmap)

- Excellent fence does not yet carry A2's 24 in hardware cloth around every bay and the gate (M1).
- Sample frost is still "42 in, assumed"; the audit recommends Meriden's 32 in, which becomes 36 in under the minimum (waiting on Jason).
- Nothing reads the model yet: the live app still uses `src/lib/build.ts`, and the sheets use `construction-set/project-set/model.py` in the shared project folder, outside this repo (M2, M10).
