# Sheets and bid form drawn to one garden

Moved here from the shared project folder (`construction-set/project-set/`) in M2, 2026-12-01.
These scripts **do no quantity math**. Every count, length, cut pattern, soil volume, post spec and gate check comes from
the TypeScript model (`src/model/`) through two generated files:

- `src/model/generated/rules.json`: the rule book (`npm run model:rules`)
- `tools/sheets/out/takeoff.json`: one garden's takeoff, plus the other levels for the bid alternates (`npm run model:takeoff`)

| File | What it does |
|---|---|
| `model.py` | Loads rules.json + takeoff.json and reshapes them for the drawing code. No math. |
| `sheets_p.py` | A-101 garden layout, B-201 bed framing + cut list, F-100 fence layout + posts, F-201 fence cut list |
| `drip.py` | D-101 drip irrigation drawn to the garden (when the garden has drip) |
| `standard.py` | Writes every issued sheet not drawn here: the per-level sheets B-101..103, B-104, F-101..104 and F-501, from `beds.py`, `stocktank.py`, `fences.py`, `gate.py`. Fails if an issued sheet has no generator. |
| `beds.py`, `stocktank.py`, `fences.py`, `gate.py` | Standard sheets (moved from the project folder in M4); sizes, footing, frost, cloth, rim gaps and cap stock read from rules.json |
| `fence_excellent.py` | F-104 (M5): framing plan, elevation, enlarged beam section, gate, typical bay, footing, beam corner plan |
| `framing.py` | Shared Excellent framing drawings (beam section, corner plan, beam layout, gate elevation) used by F-100, F-104 and F-501 so they cannot disagree |
| `exploded.py`, `axo.py` | M7c: B-901 and F-901 exploded isometric views, one per bed / fence level in the issued set (pick + bid alternates), from rules.json and the tier tables; `axo.py` is the isometric kit (painter's order, keynote leaders checked by S-LEADERS). `python3 tools/sheets/exploded.py OUTDIR` writes standalone SVGs; `screen_svg()` draws the Build 02 storyboard versions |
| `cover.py` | G-001 cover (generic, not in a garden's set) |
| `bid.py` | 3-page Letter bid form (base bid = owner's picks; only the alternates the owner listed, A6) |
| `check.py` | Confirms the numbers printed on the sheets and bid are the takeoff's, the general notes and brand name are on every page, and S-INDEX (index = issued set, no reference to an unissued sheet) |
| `check_labels.js` | S-LABELS: no text overlaps other text, runs off the sheet or into the title block. S-LEADERS: no leader line crosses any text |
| `build.py` | Runs the three above |
| `draft.py`, `sheets.py` | Shared drafting kit (views, dimensions, title block) |
| `render*.js` | PNGs and PDFs through Playwright (`--render`) |

Run: `npm run sheets` (sample garden → `tools/sheets/out/`), or
`npm run -s model:takeoff -- my-garden.json && python3 tools/sheets/build.py my-garden.json OUTDIR --render`.
PDFs need `pypdf`. The brand name comes from `src/brand.ts` (via rules.json); the rev block reads "Rev 0 · Issued" plus the export date (`HORTARA_ISSUED=YYYY-MM-DD` pins it). Footing (12 in belled hole, A1), frost (A4), pergola post stock (D2) and rabbit cloth (A2) are drawn from rules.json since M4. Bottom-row views on each sheet share one grade line. Since M5 the issued set is base picks + F-501 (Excellent) + D-101 (drip) + the sheets of the owner's chosen alternates (`bid_alternates` in the garden file, A6); to check sheets of other levels, build a copy of the garden with those alternates listed and `HORTARA_TAKEOFF` pointing at its takeoff.

Drafting rules from Jason's redlines (2026-12-03), built into the kit so every sheet follows them: leaders are drawn with `leader()` and never cross text (S-LEADERS fails the build); `dim_breaks()` opens every dimension or extension line where a leader crosses it; enlarged-detail callouts are dotted rectangles with radius corners (`callout_box`), plan and section references are cut lines (`section_cut`); details shown together at one post (F-100 6 and 7, F-104 6 and 7) share one scale and one post line. `dim(..., at=)` slides a dimension's text along its line to clear a leader.


M7c (2026-12-06): every set now carries B-901 (bed, exploded) and F-901 (fence, exploded). Sheet type 9 follows the NCS digit for 3D views. F-901 is in `CONCRETE_POST_SHEETS` (footing note, A7). Rules version 2026-12-06.1.
