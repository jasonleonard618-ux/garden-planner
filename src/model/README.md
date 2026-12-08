# Garden model: one source of truth

Every screen, cut list, shopping list, budget, bid form and PDF sheet derives from the same three steps:

1. **`GardenFile`** (`types.ts`): the only input. The person's choices, in inches, in a local tangent-plane frame (x east, y north of `anchor`). Any outline polygon, any bed bearing.
2. **`takeoff(file, prices)`** (`takeoff.ts`): beds, fence layout, gate swing, cut pieces, packed boards, hardware, soil, drip, paths and dated costs. Ported from `construction-set/project-set/model.py`; the sample garden's fence and bed boards match it exactly.
3. **`validate(file, takeoff)`** (`validate.ts`): the invariant checklist. `renderGate()` only allows a render when there are no errors and the takeoff's `inputHash` matches the file. `validateSheet()` checks a sheet layout (level ground lines, no overlaps, true scales, table overflow).

Constants live once in `rules.ts`, each with its basis (source, practical choice, or Jason's decision D1-D11 of 2026-11-30). Prices live in `prices.ts` with source, region and date; provisional ones are flagged and raise a warning.

- `npm run test:model` runs the round-trip and rule tests (Node's built-in runner, no extra packages).
- `npm run model:rules` writes `generated/rules.json` so the Python sheet generators read the same numbers.
- `summary.ts`: `buildSummary(file, t)` gives difficulty, hours and tools per build (practical choices in `BUILD_SUMMARY`).
- `bidAlternates` on the garden file (A6) lists the alternates the owner wants priced; `alternates()` returns the chosen ones and everything offered; check I-ALT rejects one not offered.
- `migrate.ts` converts today's saved `SiteProfile` (v1) and the project-set `sample-garden.json` into `GardenFile` v2.

Spec: "Garden data model and validation spec" (Claude Doc, 2026-12-01).
