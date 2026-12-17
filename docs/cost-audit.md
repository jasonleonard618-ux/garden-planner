# Hortara cost audit (2026-12-17)

What this is: every material in the sample garden total, with its unit, how the quantity is worked out, where the price came from, and how far to trust it. Generated from the live takeoff (`scripts/audit/dump-materials.mjs`), so the numbers match the app. Sample = 30 x 24 ft yard, 48 Sample Lane, Meriden CT, 8 beds 4 x 8 ft, Better beds, Excellent fence, drip. Rules 2026-12-15.1, prices 2026-12-15.1.

Unit key: EA each, LF linear foot, CF cubic foot, CY cubic yard, LB pound, LS lump sum (a set or kit bought as one item).

## 1. The headline

Sample total **$11,948.07** (was $9,180.76 before the audit). Nothing in it is Verified in a store yet. Split by how much the price can be trusted:

| Status | Dollars | Share |
|---|---|---|
| Audited Dec 16: range midpoint (estimate), lumberyard length (get a quote) | $5,023.70 | 42% |
| Audited Dec 16: range midpoint (estimate) | $4,531.66 | 38% |
| Audited Dec 16: store listing or item number | $2,392.72 | 20% |
| App estimate (no store listing) | $0.00 | 0% |

History: until Dec 16 the prices were hand-typed round figures from the Nov 26 build screen (no store, no date). On Dec 16 Jason's market audit (hortara-sample-prices-audited.xlsx) replaced them; the app now carries those prices (price book 2026-12-17.2). Jason's rules: use our own data where it is better than the sheet; carry the lower price when a lumberyard and Home Depot differ; use the grade the build recommends, else the lower grade (the sheets name no cedar grade). The cedar 4x4 uses the Home Depot 2-pack price ($84.60 a post at 8 ft, so $148.05 at 14 ft) instead of the sheet's $6 per foot. The total has no sales tax, bulk delivery, or tools (see section 5).

## 2. The stock tank gap, settled

*Figures in this section are at the Nov 27 starting prices, when the gap arose. At the Dec 16 audited prices the model gives $16,294.86 for two tanks per bed.*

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
| bed | Cedar 2×10, 12 ft | EA board (priced per LF x stock length) | 32 | $78.68 | $2,517.76 | (cut list: pieces packed onto stock boards, least total feet) | Market audit 2026-12-16 (Jason): HD rough green western red cedar #00513, 2x10x12 at $78.68 (estimated from the online list); lower grade, as no source names one (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| bed | Cedar 4×4, 14 ft | EA board (priced per LF x stock length) | 4 | $148.05 | $592.20 | (cut list: pieces packed onto stock boards, least total feet) | Market audit 2026-12-16 (Jason): HD western red cedar 4x4x8 sold as a 2-pack at $169.20 = $84.60 a post (saved page, Nov 14); 14 ft is a lumberyard length, so this is a floor (2026-12-16) | Audited Dec 16: range midpoint (estimate), lumberyard length (get a quote) |
| fence | Cedar 2×8, 8 ft | EA board (priced per LF x stock length) | 1 | $34.00 | $34.00 | (cut list: pieces packed onto stock boards, least total feet) | Market audit 2026-12-16 (Jason): regional cedar 2x8, about $34 at 8 ft to $68 at 16 ft (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate), lumberyard length (get a quote) |
| fence | Cedar 2×8, 12 ft | EA board (priced per LF x stock length) | 9 | $51.00 | $459.00 | (cut list: pieces packed onto stock boards, least total feet) | Market audit 2026-12-16 (Jason): regional cedar 2x8, about $34 at 8 ft to $68 at 16 ft (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate), lumberyard length (get a quote) |
| fence | Cedar 2×8, 14 ft | EA board (priced per LF x stock length) | 5 | $59.50 | $297.50 | (cut list: pieces packed onto stock boards, least total feet) | Market audit 2026-12-16 (Jason): regional cedar 2x8, about $34 at 8 ft to $68 at 16 ft (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate), lumberyard length (get a quote) |
| fence | Cedar 2×8, 16 ft | EA board (priced per LF x stock length) | 10 | $68.00 | $680.00 | (cut list: pieces packed onto stock boards, least total feet) | Market audit 2026-12-16 (Jason): regional cedar 2x8, about $34 at 8 ft to $68 at 16 ft (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate), lumberyard length (get a quote) |
| fence | Cedar 2×4, 16 ft | EA board (priced per LF x stock length) | 43 | $24.68 | $1,061.24 | (cut list: pieces packed onto stock boards, least total feet) | Market audit 2026-12-16 (Jason): HD S4S cedar #281800, 2x4x16 at $24.68 with the 10% discount on 35 or more (2026-12-16) | Audited Dec 16: store listing or item number |
| fence | Cattle panel 50", 16 ft | EA panel | 7 | $37.99 | $265.93 | (cut list: pieces packed onto stock boards, least total feet) | Market audit 2026-12-16 (Jason): Tractor Supply Max 50 10-line #3502077, $37.99 to $42.99 (Tractor Supply, not Home Depot or Lowe's) (2026-12-16) | Audited Dec 16: store listing or item number |
| fence | Cedar 1×2, 8 ft | EA board (priced per LF x stock length) | 16 | $5.98 | $95.68 | (cut list: pieces packed onto stock boards, least total feet) | Market audit 2026-12-16 (Jason): HD select tight knot cedar 7/8x2x8 at $5.98 (2026-12-16) | Audited Dec 16: store listing or item number |
| fence | Cedar 4×4, 14 ft | EA board (priced per LF x stock length) | 20 | $148.05 | $2,961.00 | (cut list: pieces packed onto stock boards, least total feet) | Market audit 2026-12-16 (Jason): HD western red cedar 4x4x8 sold as a 2-pack at $169.20 = $84.60 a post (saved page, Nov 14); 14 ft is a lumberyard length, so this is a floor (2026-12-16) | Audited Dec 16: range midpoint (estimate), lumberyard length (get a quote) |
| fence | Pressure-treated 2×6, 8 ft | EA board (priced per LF x stock length) | 1 | $11.00 | $11.00 | (cut list: pieces packed onto stock boards, least total feet) | Market audit 2026-12-16 (Jason): ground-contact pressure-treated 2x6x8, about $11 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| bed | #10 × 3" exterior screws, box of 75 | EA box | 6 | $13.50 | $81.00 | 384 screws: 3 per board end per face (D9) | Market audit 2026-12-16 (Jason): exterior structural screws, 75 ct, about $12 to $15 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| bed | 6 mil poly liner, 10 × 25 ft | EA roll | 2 | $27.00 | $54.00 | 296 sq ft, soil side of boards only | Market audit 2026-12-16 (Jason): 6 mil poly sheeting 10x25, about $24 to $30 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| soil | Screened topsoil, loam or sandy loam | CY | 9.5 | $47.50 | $451.25 | wood mix, net 226.0 cu ft + 10%, half-yard rounding per part (D4) | Market audit 2026-12-16 (Jason): CT bulk topsoil, midpoint of $40 to $55 a cu yd, delivery not included (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| soil | Finished compost | CY | 5 | $52.50 | $262.50 | wood mix, net 113.0 cu ft + 10%, half-yard rounding per part (D4) | Market audit 2026-12-16 (Jason): CT bulk compost, midpoint of $45 to $60 a cu yd, delivery not included (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | Quikrete Concrete Mix 1101, 80 lb bag | EA bag | 100 | $6.47 | $647.00 | 5 per post × 20 (D1) | Market audit 2026-12-16 (Jason): HD Quikrete #110180, $6.47 online ($6.98 at local CT stores) (2026-12-16) | Audited Dec 16: store listing or item number |
| fence | 3/4" crushed gravel | CF | 7.9 | $2.75 | $21.73 | 6 in in the bottom of every hole | Market audit 2026-12-16 (Jason): 3/4 in crushed gravel, midpoint of $2.00 to $3.50 a cu ft (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | 1/2" × 8" HDG through-bolt, washers, nut | EA set | 68 | $4.25 | $289.00 | 2 per post, plus 1 each side of every beam joint | Market audit 2026-12-16 (Jason): HDG through-bolt, washers and nut, about $3.50 to $5.00 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | Face-mount hanger for 2×8, HDG | EA | 8 | $4.00 | $32.00 | hung beams: 2 ends × 2 faces | Market audit 2026-12-16 (Jason): Simpson Strong-Tie LUS28Z, about $3.50 to $4.50 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | Hanger nails or connector screws, maker's listed, box of 100 | EA box | 1 | $14.00 | $14.00 | 10 per hanger | Market audit 2026-12-16 (Jason): Simpson connector screws, 100 ct, about $12 to $16 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | High-tensile wire, 12.5 ga | LF | 348 | $0.07 | $22.62 | 3 strands at 66, 80, 94 in, only 94 in across the gate; 10% for wraps | Market audit 2026-12-16 (Jason): 12.5 ga high-tensile wire, about $0.05 to $0.08 a ft (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | Galvanized screw-in offset bracket, 5 in, eye end (no insulator: the wire is not electrified) | EA | 60 | $1.25 | $75.00 | one per strand per post | Market audit 2026-12-16 (Jason): galvanized screw-in offset bracket, about $1.00 to $1.50 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | In-line ratchet wire strainer for 12.5 ga | EA | 14 | $5.00 | $70.00 | one per strand per run | Market audit 2026-12-16 (Jason): in-line ratchet wire strainer, about $4 to $6 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | Crimp sleeve for 12.5 ga wire | EA | 56 | $0.30 | $16.80 | 2 per wire end, 2 ends per run | Market audit 2026-12-16 (Jason): crimp sleeve, 12.5 ga, about $0.25 to $0.35 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | 1 in hex mesh, 3 ft × 50 ft (slit into 1 ft apron strips) | EA roll | 1 | $34.64 | $34.64 | 104.0 lin ft of 1 ft apron | Market audit 2026-12-16 (Jason): HD Acorn Hardware #PN13650, 1 in x 3 ft x 50 ft (2026-12-16) | Audited Dec 16: store listing or item number |
| fence | Landscape staples, pack of 25 | EA pack | 5 | $8.00 | $40.00 | 12 in O.C. along the apron | Market audit 2026-12-16 (Jason): 6 in 11-ga landscape staples, 25 ct, about $7 to $9 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | 1/2 in galvanized hardware cloth, 19 ga, 24 in × 50 ft (low 24 in of every bay and the gate) | EA roll | 3 | $40.00 | $120.00 | 108.0 ft perimeter incl. 4.0 ft gate + 2 × 6 in laps; Jason 2026-12-01 (A2) | Market audit 2026-12-16 (Jason): VEVOR HDG 1/2 in 19 ga 24 in x 50 ft, $36.79 to $40.04 online (big-box $60 to $75) (2026-12-16) | Audited Dec 16: store listing or item number |
| fence | 1" HDG poultry staples, box of 250 | EA box | 2 | $8.00 | $16.00 | bottom edge into the kickboard and tacking the top edge before the batten, 6 in O.C.; Jason 2026-12-01 (A2) | Market audit 2026-12-16 (Jason): 1 in HDG poultry staples, 250 ct, about $7.29 to $9.00 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | 1 1/2" HDG fence staples | LB | 4 | $7.00 | $28.00 | panels to frames | Market audit 2026-12-16 (Jason): 1 1/2 in HDG fence staples, about $6 to $8 a lb (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | 1 1/4" exterior screws, box of 100 | EA box | 2 | $10.00 | $20.00 | cloth battens, 12 in O.C. (121 screws); M7c redline 2026-12-07 | Market audit 2026-12-16 (Jason): 1 1/4 in exterior screws, 100 ct, about $9 to $11 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| fence | Exterior screws for rafter tails, 3 in, box | EA box | 3 | $30.00 | $90.00 | 2 per tail | Market audit 2026-12-16 (Jason): 3 in exterior screws, box, about $25 to $35 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| gate | Gate hardware set HW-1 to HW-5 (F-501) | LS set | 1 | $120.00 | $120.00 | F-501 | Market audit 2026-12-16 (Jason): gate hardware set HW-1 to HW-5, about $100 to $140 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| covers | 1/2 in PVC pipe, 10 ft (bed cover hoop) | EA pipe | 24 | $4.51 | $108.24 | 3 per bed. Needed only because the gate is not hung yet: until it is, deer can walk into the open fence. | Market audit 2026-12-16 (Jason): HD IPEX Sch 40 1/2 in x 10 ft #319692959 ($3.61 each at 8 or more) (2026-12-16) | Audited Dec 16: store listing or item number |
| covers | Deer netting, 7 × 100 ft roll | EA roll | 1 | $59.99 | $59.99 | one roll per 8 beds. Needed only because the gate is not hung yet: until it is, deer can walk into the open fence. | Market audit 2026-12-16 (Jason): Ace Tenax $69.99 or HD OGETFUUR $49.99; midpoint (2026-12-16) | Audited Dec 16: store listing or item number |
| water | Drip head assembly: Backflow preventer (hose thread), Battery hose timer, Pressure regulator, 25 psi, Inline filter, 150 mesh | LS set | 1 | $82.00 | $82.00 | D-101 | Market audit 2026-12-16 (Jason): drip head assembly D-101, about $70 to $95 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| water | ½ in mainline tubing, 50 ft | EA roll | 2 | $17.50 | $35.00 | 100 ft along the main path | Market audit 2026-12-16 (Jason): 1/2 in mainline tubing, 50 ft, about $15 to $20 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| water | Tee and ½ in riser | EA set | 8 | $4.25 | $34.00 | one per bed, one per stock tank | Market audit 2026-12-16 (Jason): tee and 1/2 in riser, about $3.50 to $5.00 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| water | Emitter tubing, 12 in spacing, 50 ft | EA roll | 4 | $24.00 | $96.00 | 24 runs, 186 ft | Market audit 2026-12-16 (Jason): 1/2 in emitter tubing, 12 in spacing, 50 ft, about $20 to $28 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| water | Fittings, end caps and stakes | EA kit | 8 | $6.50 | $52.00 | one per feed | Market audit 2026-12-16 (Jason): fittings, end caps and stakes kit, about $5 to $8 (estimate) (2026-12-16) | Audited Dec 16: range midpoint (estimate) |
| path | Wood chips, 3 in deep | CY | 4.3 | $0.00 | $0.00 | 464 sq ft | App's first price list (Nov 27); often free from tree services (2026-11-27) | App estimate (no store listing) |

Lumber note: the price book holds a dollar-per-LF figure per species and size (cedar 2x10 $5.25/LF, 2x4 $1.75/LF, 4x4 $3.75/LF, and so on). A board costs that figure times its stock length, so a 12 ft 2x10 is $63. Home Depot and Lowe's price each length on its own, and long boards usually cost more per foot, so this is the line most likely to move.

## 4. Totals for the other choices (same yard, Excellent fence unless noted)

| Choice | Total | Lines |
|---|---|---|
| Sample: Better beds, Excellent fence, drip | $11,948.07 | 40 |
| Pine beds | $9,838.99 | 40 |
| Stock tanks, 2 per bed | $16,294.86 | 40 |
| In-ground beds | $7,915.86 | 32 |
| Good fence | $4,789.56 | 21 |
| Better fence | $5,181.04 | 22 |
| Best fence | $5,730.90 | 34 |
| No fence | $4,240.21 | 12 |

The fence rows change only the fence (and the covers when there is none); the tank and pine rows change only the beds and soil. Per-line tables for each are produced by the same script.

## 5. Findings

1. No sales tax. Connecticut sales tax on materials would add roughly 6.35% (to confirm) = about $580 on the sample. Not in any total.
2. No delivery. Bulk topsoil and compost ($652.50 together) normally come with a delivery fee and a minimum load; bagged is far dearer per CY. Lumber for a 12 to 16 ft board order may need a truck rental or delivery.
3. Crushed gravel is priced $2 per CF (about $54 per CY bulk), but the sample needs only 7.9 CF, which a person would buy as bagged stone at several times that price. Small, but the unit is wrong for the amount.
4. The tool list has no cost: post-hole auger rental, level, drill. Left out on purpose so far; say if a "tools you may need" allowance belongs in the total.
5. Home Depot and Lowe's, not Tractor Supply (Jason 12/15): the tank prices still cite Tractor Supply and Behlen (B-104). Home Depot may not stock a 2 x 8 ft galvanized tank, so check whether a 2 x 8 exists there or whether the size list changes.
6. After the Dec 16 audit, 31 of the 40 sample lines are range midpoints (estimates) and 9 name a store listing or item number. None is checked in a store; the cedar 2x8 and 4x4 are lumberyard lengths that need a quote.
7. Wood chips are $0 on the assumption of a free tree-service load. If it is bought it is about 4.3 CY.
8. The frame and options-map dollar figures are stale in three places: tank count (above), the $88.44, and the bundle prices (frames F01 etc. were patched, the storyboard was not republished).

## 6. Price re-check (Home Depot / Lowe's), status

**Not done: no price here is newly verified.** Tried 2026-12-17: web search finds Home Depot and Lowe's product pages, but the pages show no price without a chosen store (Home Depot: "call your local store"; Lowe's: a "Get Pricing and Availability" button), and Lowe's tank pages list only round or oval tanks, no 2 x 8 ft rectangle. A guessed price would be worse than a dated placeholder, so none was entered. Next step needs a store picked (Meriden CT, or the nearest Home Depot or Lowe's Jason shops at).

Check these first. They are 90% of the sample total. Look up the listed item at the chosen store and write the price next to it:

| Line | Qty | Price in the app now | Store price (fill in) |
|---|---|---|---|
| Cedar 4×4, 14 ft | 20 EA | $148.05 each | |
| Cedar 2×10, 12 ft | 32 EA | $78.68 each | |
| Cedar 2×4, 16 ft | 43 EA | $24.68 each | |
| Cedar 2×8, 16 ft | 10 EA | $68.00 each | |
| Quikrete Concrete Mix 1101, 80 lb bag | 100 EA | $6.47 each | |
| Cedar 4×4, 14 ft | 4 EA | $148.05 each | |
| Cedar 2×8, 12 ft | 9 EA | $51.00 each | |
| Screened topsoil, loam or sandy loam | 9.5 CY | $47.50 each | |
| Cedar 2×8, 14 ft | 5 EA | $59.50 each | |
| 1/2" × 8" HDG through-bolt, washers, nut | 68 EA | $4.25 each | |
| Cattle panel 50", 16 ft | 7 EA | $37.99 each | |
| Finished compost | 5 CY | $52.50 each | |
| 1/2 in galvanized hardware cloth, 19 ga, 24 in × 50 ft (low 24 in of every bay and the gate) | 3 EA | $40.00 each | |
| Gate hardware set HW-1 to HW-5 (F-501) | 1 LS set | $120.00 each | |

## 7. Lumberyard datapoints found 2026-12-17 (reference; the price book follows the audit sheet and the Home Depot 4x4 price)

Read from saved copies of store pages, so dates are unknown to Nov 14 and none is a quote for the Danbury store. Grades differ from what the sheets specify, so treat these as a warning, not a price.

| Item | Price found | Per LF | App uses per LF | Source |
|---|---|---|---|---|
| Cedar 2x10 x 8 ft, #3 rough sawn | as low as $93.20 each | $11.65 | $5.25 | Ring's End product page (store selection needed to confirm) |
| Cedar 2x4, C and better, kiln dried | as low as $7.40 per LF | $7.40 | $1.75 | Ring's End product page |
| Cedar 4x4 x 8 ft fence post | $169.20 per 2-pack, $84.60 each | $10.58 | $3.75 | Home Depot cedar posts list, copy of Nov 14 |

If figures like these are close, the five cedar lumber lines (now $5,777.50 of the sample, flagged C-YARD in the app) are low by a large factor. A quote from Ring's End or a similar yard for the actual sizes and lengths is the next step. The app now carries these lines as "Lumberyard quote needed" instead of looking like store prices.
