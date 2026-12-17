# Hortara cost audit (2026-12-17)

What this is: every material in the sample garden total, with its unit, how the quantity is worked out, where the price came from, and how far to trust it. Generated from the live takeoff (`scripts/audit/dump-materials.mjs`), so the numbers match the app. Sample = 30 x 24 ft yard, 48 Sample Lane, Meriden CT, 8 beds 4 x 8 ft, Better beds, Excellent fence, drip. Rules 2026-12-15.1, prices 2026-12-15.1.

Unit key: EA each, LF linear foot, CF cubic foot, CY cubic yard, LB pound, LS lump sum (a set or kit bought as one item).

## 1. The headline

Sample total **$9,180.76**. Nothing in it is Verified yet. Split by how much the price can be trusted:

| Status | Dollars | Share |
|---|---|---|
| Lumberyard quote needed (estimate) | $5,777.50 | 63% |
| Proposed (placeholder or one-site listing) | $2,065.62 | 22% |
| App estimate (no store listing) | $1,337.64 | 15% |

Two things stand out. First, most of the money rides on the app's own first price list from Nov 27, not on a Home Depot or Lowe's listing; that includes all the lumber, which is about two-thirds of the total. Second, the total has no sales tax, bulk delivery, or tools (see section 5).

## 2. The stock tank gap, settled

**$14,408.26 (app) vs $10,129.32 (frame) is two separate things:**

1. **$4,190.50: tank count.** The frame and the options map priced **8 tanks, one 2 x 8 ft tank per bed**. The model builds **2 tanks per bed (16)**, because two 2 x 8 tanks fill the 4 x 8 ft footprint the layout reserves. Pricing the model at one tank per bed gives $10,217.76.
2. **$88.44: later changes.** The frame was priced on Dec 15 before the Quikrete change (-$222.00) and the covers (+$310.44). Net +$88.44, the same on every tank size. With that added, the frame numbers match the model to the cent for all four sizes (2x4 $8,664.76, 2x6 $9,494.76, 2x8 $10,217.76, 3x8 $11,681.76 at one per bed).

So the model is not wrong arithmetic. The open question is which design is right, which is Jason's call:

- **A. Two tanks per bed (today, $14,408).** Same growing area as a wood bed, so Grow capacity stays 4 x 8. Costs $4,191 more.
- **B. One 2 x 8 tank per bed ($10,218).** Half the growing area (about 16 sq ft against 32), so Grow would plant roughly half as much, or the layout would need to pack twice as many tanks in the same yard.
- **C. One 3 x 8 tank per bed ($11,682).** Wider, 24 sq ft of area, still less than a wood bed.

**Decided (Jason, 2026-12-16 8:07 PM): A is the default, and the user can switch to one tank per bed.** Built in PR #24 (Bed style, Beds step). One tank halves the plantable area in Grow. Original recommendation: A for the sample, because every other bed style is compared at the same growing area, and show the one-per-bed price as the cheaper alternate. Either way the frame (F16) and options map prices need updating to match the choice.

## 3. Sample garden, every line

Full table also in `docs/cost-audit-sample.csv`. "Status" is the trust level of the price, not of the quantity.

| Scope | Item | Unit | Qty | Each | Extended | How the quantity is worked out | Price source | Status |
|---|---|---|---|---|---|---|---|---|
| bed | Cedar 2×10, 12 ft | EA board (priced per LF x stock length) | 32 | $63.00 | $2,016.00 | (cut list: pieces packed onto stock boards, least total feet) | Lumberyard stock. The app's Nov 27 starting estimate; a yard quote is needed (see docs/cost-audit.md) (2026-11-27) | Lumberyard quote needed (estimate) |
| bed | Cedar 4×4, 14 ft | EA board (priced per LF x stock length) | 4 | $52.50 | $210.00 | (cut list: pieces packed onto stock boards, least total feet) | Lumberyard stock. The app's Nov 27 starting estimate; a yard quote is needed (see docs/cost-audit.md) (2026-11-27) | Lumberyard quote needed (estimate) |
| fence | Cedar 2×8, 8 ft | EA board (priced per LF x stock length) | 1 | $30.00 | $30.00 | (cut list: pieces packed onto stock boards, least total feet) | Lumberyard stock. The app's Nov 27 starting estimate; a yard quote is needed (see docs/cost-audit.md) (2026-11-27) | Lumberyard quote needed (estimate) |
| fence | Cedar 2×8, 12 ft | EA board (priced per LF x stock length) | 9 | $45.00 | $405.00 | (cut list: pieces packed onto stock boards, least total feet) | Lumberyard stock. The app's Nov 27 starting estimate; a yard quote is needed (see docs/cost-audit.md) (2026-11-27) | Lumberyard quote needed (estimate) |
| fence | Cedar 2×8, 14 ft | EA board (priced per LF x stock length) | 5 | $52.50 | $262.50 | (cut list: pieces packed onto stock boards, least total feet) | Lumberyard stock. The app's Nov 27 starting estimate; a yard quote is needed (see docs/cost-audit.md) (2026-11-27) | Lumberyard quote needed (estimate) |
| fence | Cedar 2×8, 16 ft | EA board (priced per LF x stock length) | 10 | $60.00 | $600.00 | (cut list: pieces packed onto stock boards, least total feet) | Lumberyard stock. The app's Nov 27 starting estimate; a yard quote is needed (see docs/cost-audit.md) (2026-11-27) | Lumberyard quote needed (estimate) |
| fence | Cedar 2×4, 16 ft | EA board (priced per LF x stock length) | 43 | $28.00 | $1,204.00 | (cut list: pieces packed onto stock boards, least total feet) | Lumberyard stock. The app's Nov 27 starting estimate; a yard quote is needed (see docs/cost-audit.md) (2026-11-27) | Lumberyard quote needed (estimate) |
| fence | Cattle panel 50", 16 ft | EA panel | 7 | $40.00 | $280.00 | (cut list: pieces packed onto stock boards, least total feet) | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| fence | Cedar 1×2, 8 ft | EA board (priced per LF x stock length) | 16 | $6.00 | $96.00 | (cut list: pieces packed onto stock boards, least total feet) | Provisional, not yet checked against a listing (2026-11-27) | Proposed (placeholder or one-site listing) |
| fence | Cedar 4×4, 14 ft | EA board (priced per LF x stock length) | 20 | $52.50 | $1,050.00 | (cut list: pieces packed onto stock boards, least total feet) | Lumberyard stock. The app's Nov 27 starting estimate; a yard quote is needed (see docs/cost-audit.md) (2026-11-27) | Lumberyard quote needed (estimate) |
| fence | Pressure-treated 2×6, 8 ft | EA board (priced per LF x stock length) | 1 | $10.64 | $10.64 | (cut list: pieces packed onto stock boards, least total feet) | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| bed | #10 × 3" exterior screws, box of 75 | EA box | 6 | $12.00 | $72.00 | 384 screws: 3 per board end per face (D9) | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| bed | 6 mil poly liner, 10 × 25 ft | EA roll | 2 | $25.00 | $50.00 | 296 sq ft, soil side of boards only | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| soil | Screened topsoil, loam or sandy loam | CY | 9.5 | $45.00 | $427.50 | wood mix, net 226.0 cu ft + 10%, half-yard rounding per part (D4) | Provisional, not yet checked against a listing (2026-12-01) | Proposed (placeholder or one-site listing) |
| soil | Finished compost | CY | 5 | $45.00 | $225.00 | wood mix, net 113.0 cu ft + 10%, half-yard rounding per part (D4) | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| fence | Quikrete Concrete Mix 1101, 80 lb bag | EA bag | 100 | $6.18 | $618.00 | 5 per post × 20 (D1) | Home Depot listing, Quikrete 80 lb. Concrete Mix 110180, national price valid to 2026-12-15 (store price may differ; Lowe's not checked) (2026-12-15) | Proposed (placeholder or one-site listing) |
| fence | 3/4" crushed gravel | CF | 7.9 | $2.00 | $15.80 | 6 in in the bottom of every hole | Provisional, not yet checked against a listing (2026-12-01) | Proposed (placeholder or one-site listing) |
| fence | 1/2" × 8" HDG through-bolt, washers, nut | EA set | 68 | $4.00 | $272.00 | 2 per post, plus 1 each side of every beam joint | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| fence | Face-mount hanger for 2×8, HDG | EA | 8 | $4.00 | $32.00 | hung beams: 2 ends × 2 faces | Provisional, not yet checked against a listing (2026-12-01) | Proposed (placeholder or one-site listing) |
| fence | Hanger nails or connector screws, maker's listed, box of 100 | EA box | 1 | $12.00 | $12.00 | 10 per hanger | Provisional, not yet checked against a listing (2026-12-03) | Proposed (placeholder or one-site listing) |
| fence | High-tensile wire, 12.5 ga | LF | 348 | $0.06 | $20.88 | 3 strands at 66, 80, 94 in, only 94 in across the gate; 10% for wraps | Provisional, not yet checked against a listing (2026-12-01) | Proposed (placeholder or one-site listing) |
| fence | Galvanized screw-in offset bracket, 5 in, eye end (no insulator: the wire is not electrified) | EA | 60 | $1.00 | $60.00 | one per strand per post | Provisional, not yet checked against a listing (2026-12-01) | Proposed (placeholder or one-site listing) |
| fence | In-line ratchet wire strainer for 12.5 ga | EA | 14 | $4.00 | $56.00 | one per strand per run | Provisional, not yet checked against a listing (2026-12-03) | Proposed (placeholder or one-site listing) |
| fence | Crimp sleeve for 12.5 ga wire | EA | 56 | $0.25 | $14.00 | 2 per wire end, 2 ends per run | Provisional, not yet checked against a listing (2026-12-03) | Proposed (placeholder or one-site listing) |
| fence | 1 in hex mesh, 3 ft × 50 ft (slit into 1 ft apron strips) | EA roll | 1 | $35.00 | $35.00 | 104.0 lin ft of 1 ft apron | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| fence | Landscape staples, pack of 25 | EA pack | 5 | $8.00 | $40.00 | 12 in O.C. along the apron | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| fence | 1/2 in galvanized hardware cloth, 19 ga, 24 in × 50 ft (low 24 in of every bay and the gate) | EA roll | 3 | $75.00 | $225.00 | 108.0 ft perimeter incl. 4.0 ft gate + 2 × 6 in laps; Jason 2026-12-01 (A2) | Provisional, not yet checked against a listing (2026-12-01) | Proposed (placeholder or one-site listing) |
| fence | 1" HDG poultry staples, box of 250 | EA box | 2 | $8.00 | $16.00 | bottom edge into the kickboard and tacking the top edge before the batten, 6 in O.C.; Jason 2026-12-01 (A2) | Provisional, not yet checked against a listing (2026-12-01) | Proposed (placeholder or one-site listing) |
| fence | 1 1/2" HDG fence staples | LB | 4 | $6.00 | $24.00 | panels to frames | Provisional, not yet checked against a listing (2026-12-01) | Proposed (placeholder or one-site listing) |
| fence | 1 1/4" exterior screws, box of 100 | EA box | 2 | $9.00 | $18.00 | cloth battens, 12 in O.C. (121 screws); M7c redline 2026-12-07 | Provisional, not yet checked against a listing (2026-12-07) | Proposed (placeholder or one-site listing) |
| fence | Exterior screws for rafter tails, 3 in, box | EA box | 3 | $25.00 | $75.00 | 2 per tail | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| gate | Gate hardware set HW-1 to HW-5 (F-501) | LS set | 1 | $120.00 | $120.00 | F-501 | Provisional, not yet checked against a listing (2026-12-01) | Proposed (placeholder or one-site listing) |
| covers | 1/2 in PVC pipe, 10 ft (bed cover hoop) | EA pipe | 24 | $7.56 | $181.44 | 3 per bed. Needed only because the gate is not hung yet: until it is, deer can walk into the open fence. | Home Depot listing, 1/2 in x 10 ft PVC pipe (2026-12-15) | Proposed (placeholder or one-site listing) |
| covers | Deer netting, 7 × 100 ft roll | EA roll | 1 | $129.00 | $129.00 | one roll per 8 beds. Needed only because the gate is not hung yet: until it is, deer can walk into the open fence. | Home Depot listing, 7 x 100 ft deer netting (2026-12-15) | Proposed (placeholder or one-site listing) |
| water | Drip head assembly: Backflow preventer (hose thread), Battery hose timer, Pressure regulator, 25 psi, Inline filter, 150 mesh | LS set | 1 | $74.00 | $74.00 | D-101 | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| water | ½ in mainline tubing, 50 ft | EA roll | 2 | $18.00 | $36.00 | 100 ft along the main path | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| water | Tee and ½ in riser | EA set | 8 | $4.00 | $32.00 | one per bed, one per stock tank | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| water | Emitter tubing, 12 in spacing, 50 ft | EA roll | 4 | $22.00 | $88.00 | 24 runs, 186 ft | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| water | Fittings, end caps and stakes | EA kit | 8 | $6.00 | $48.00 | one per feed | App's first price list (Nov 27) (2026-11-27) | App estimate (no store listing) |
| path | Wood chips, 3 in deep | CY | 4.3 | $0.00 | $0.00 | 464 sq ft | App's first price list (Nov 27); often free from tree services (2026-11-27) | App estimate (no store listing) |

Lumber note: the price book holds a dollar-per-LF figure per species and size (cedar 2x10 $5.25/LF, 2x4 $1.75/LF, 4x4 $3.75/LF, and so on). A board costs that figure times its stock length, so a 12 ft 2x10 is $63. Home Depot and Lowe's price each length on its own, and long boards usually cost more per foot, so this is the line most likely to move.

## 4. Totals for the other choices (same yard, Excellent fence unless noted)

| Choice | Total | Lines |
|---|---|---|
| Sample: Better beds, Excellent fence, drip | $9,180.76 | 40 |
| Pine beds | $7,955.64 | 40 |
| Stock tanks, 2 per bed | $14,408.26 | 40 |
| In-ground beds | $6,102.26 | 32 |
| Good fence | $3,950.14 | 21 |
| Better fence | $4,340.54 | 22 |
| Best fence | $4,883.50 | 34 |
| No fence | $3,260.50 | 12 |

The fence rows change only the fence (and the covers when there is none); the tank and pine rows change only the beds and soil. Per-line tables for each are produced by the same script.

## 5. Findings

1. No sales tax. Connecticut sales tax on materials would add roughly 6.35% (to confirm) = about $580 on the sample. Not in any total.
2. No delivery. Bulk topsoil and compost ($652.50 together) normally come with a delivery fee and a minimum load; bagged is far dearer per CY. Lumber for a 12 to 16 ft board order may need a truck rental or delivery.
3. Crushed gravel is priced $2 per CF (about $54 per CY bulk), but the sample needs only 7.9 CF, which a person would buy as bagged stone at several times that price. Small, but the unit is wrong for the amount.
4. The tool list has no cost: post-hole auger rental, level, drill. Left out on purpose so far; say if a "tools you may need" allowance belongs in the total.
5. Home Depot and Lowe's, not Tractor Supply (Jason 12/15): the tank prices still cite Tractor Supply and Behlen (B-104). Home Depot may not stock a 2 x 8 ft galvanized tank, so check whether a 2 x 8 exists there or whether the size list changes.
6. Placeholders: 17 of 40 lines are flagged Proposed (placeholder, or a single-store listing), $2,066 of the total (see table). The big ones are concrete ($618), hardware cloth ($225), topsoil ($428), gate hardware ($120).
7. Wood chips are $0 on the assumption of a free tree-service load. If it is bought it is about 4.3 CY.
8. The frame and options-map dollar figures are stale in three places: tank count (above), the $88.44, and the bundle prices (frames F01 etc. were patched, the storyboard was not republished).

## 6. Price re-check (Home Depot / Lowe's), status

**Not done: no price here is newly verified.** Tried 2026-12-17: web search finds Home Depot and Lowe's product pages, but the pages show no price without a chosen store (Home Depot: "call your local store"; Lowe's: a "Get Pricing and Availability" button), and Lowe's tank pages list only round or oval tanks, no 2 x 8 ft rectangle. A guessed price would be worse than a dated placeholder, so none was entered. Next step needs a store picked (Meriden CT, or the nearest Home Depot or Lowe's Jason shops at).

Check these first. They are 87% of the sample total. Look up the listed item at the chosen store and write the price next to it:

| Line | Qty | Price in the app now | Store price (fill in) |
|---|---|---|---|
| Cedar 2×10, 12 ft | 32 EA | $63.00 each | |
| Cedar 2×4, 16 ft | 43 EA | $28.00 each | |
| Cedar 4×4, 14 ft | 20 EA | $52.50 each | |
| Quikrete Concrete Mix 1101, 80 lb bag | 100 EA | $6.18 each | |
| Cedar 2×8, 16 ft | 10 EA | $60.00 each | |
| Screened topsoil, loam or sandy loam | 9.5 CY | $45.00 each | |
| Cedar 2×8, 12 ft | 9 EA | $45.00 each | |
| Cattle panel 50", 16 ft | 7 EA | $40.00 each | |
| 1/2" × 8" HDG through-bolt, washers, nut | 68 EA | $4.00 each | |
| Cedar 2×8, 14 ft | 5 EA | $52.50 each | |
| Finished compost | 5 CY | $45.00 each | |
| 1/2 in galvanized hardware cloth, 19 ga, 24 in × 50 ft (low 24 in of every bay and the gate) | 3 EA | $75.00 each | |
| Cedar 4×4, 14 ft | 4 EA | $52.50 each | |
| 1/2 in PVC pipe, 10 ft (bed cover hoop) | 24 EA | $7.56 each | |

## 7. Lumberyard datapoints found 2026-12-17 (NOT entered in the price book)

Read from saved copies of store pages, so dates are unknown to Nov 14 and none is a quote for the Danbury store. Grades differ from what the sheets specify, so treat these as a warning, not a price.

| Item | Price found | Per LF | App uses per LF | Source |
|---|---|---|---|---|
| Cedar 2x10 x 8 ft, #3 rough sawn | as low as $93.20 each | $11.65 | $5.25 | Ring's End product page (store selection needed to confirm) |
| Cedar 2x4, C and better, kiln dried | as low as $7.40 per LF | $7.40 | $1.75 | Ring's End product page |
| Cedar 4x4 x 8 ft fence post | $169.20 per 2-pack, $84.60 each | $10.58 | $3.75 | Home Depot cedar posts list, copy of Nov 14 |

If figures like these are close, the five cedar lumber lines (now $5,777.50 of the sample, flagged C-YARD in the app) are low by a large factor. A quote from Ring's End or a similar yard for the actual sizes and lengths is the next step. The app now carries these lines as "Lumberyard quote needed" instead of looking like store prices.
