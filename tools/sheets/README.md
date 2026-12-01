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
| `bid.py` | 3-page Letter bid form (base bid = owner's picks, other levels as alternates) |
| `check.py` | Confirms the numbers printed on the sheets and bid are the takeoff's, the general notes and brand name are on every page, and S-INDEX (index = issued set, no reference to an unissued sheet) |
| `check_labels.js` | S-LABELS: no text overlaps other text, runs off the sheet or into the title block |
| `build.py` | Runs the three above |
| `draft.py`, `sheets.py` | Shared drafting kit (views, dimensions, title block) |
| `render*.js` | PNGs and PDFs through Playwright (`--render`) |

Run: `npm run sheets` (sample garden → `tools/sheets/out/`), or
`npm run -s model:takeoff -- my-garden.json && python3 tools/sheets/build.py my-garden.json OUTDIR --render`.
PDFs need `pypdf`. The brand name comes from `src/brand.ts` (via rules.json); the rev block reads "Rev 0 · Issued" plus the export date (`HORTARA_ISSUED=YYYY-MM-DD` pins it). Drawing geometry (board heights in elevations, the footing bell) is fixed in M3/M4.
