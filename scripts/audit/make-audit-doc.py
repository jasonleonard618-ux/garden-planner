"""Builds docs/cost-audit.md and a CSV from /tmp/dump.json (scripts/audit/dump-materials.mjs). Run: python3 scripts/audit/make-audit-doc.py"""
import json, csv, collections
d = json.load(open('/tmp/dump.json')); S = {r['name']: r for r in d}
U = {'boards':'EA board (priced per LF x stock length)','panels':'EA panel','cu yd':'CY','cu ft':'CF','ft':'LF','boxes':'EA box','rolls':'EA roll','bags':'EA bag','sets':'EA set','set':'LS set','kits':'EA kit','kit':'LS kit','packs':'EA pack','posts':'EA post','ea':'EA','tanks':'EA tank','blocks':'EA block','cans':'EA can','gate':'LS gate','pipes':'EA pipe','lb':'LB'}
def status(l):
    s = l['src'] or ''
    if (l['src'] or '').startswith('Market audit'):
        base = 'Audited Dec 16: store listing or item number' if not l['ph'] else 'Audited Dec 16: range midpoint (estimate)'
        return base + (', lumberyard length (get a quote)' if l.get('ch') == 'lumberyard' else '')
    if l.get('ch') == 'lumberyard': return 'Lumberyard quote needed (estimate)'
    if l['ph']: return 'Proposed (placeholder or one-site listing)'
    if s.startswith('Light & Loam starting estimate'): return 'App estimate (no store listing)'
    if s.startswith('Tractor Supply'): return 'Listing from Tractor Supply/Behlen (not HD/Lowe\'s)'
    if 'free' in s or 'often free' in s: return 'Free (assumed)'
    return 'Other'
def short(s): return (s or '').replace('Light & Loam starting estimate (the app\'s first price list, src/lib/build.ts until M11)','App\'s first price list (Nov 27)')
def rule(r, l):
    m = [c for c in r['counts'] if c['sku'] == l['sku'] or (l['sku'] in c['sku'])]
    f = [c['from'] for c in r['counts'] if c['sku'] == l['sku'] and abs(c['qty']-l['qty'])<1e-6]
    return (f[0] if f else '(cut list: pieces packed onto stock boards, least total feet)')
r = S['sample']
rows = []
for l in r['lines']:
    rows.append([l['scope'], l['item'], U.get(l['unit'], l['unit']), l['qty'], l['unitUsd'], round(l['extUsd'],2), rule(r,l), short(l['src']) or 'cut-list board; price = $/LF in price book', l['asOf'], status(l)])
with open('docs/cost-audit-sample.csv','w',newline='') as f:
    w = csv.writer(f); w.writerow(['scope','item','unit','qty','unit price','extended','quantity rule','price source','price date','status']); w.writerows(rows)
by = collections.defaultdict(float)
for x in rows: by[x[9]] += x[5]
tot = sum(by.values())
o = []
o.append('# Hortara cost audit (2026-12-17)\n')
o.append('What this is: every material in the sample garden total, with its unit, how the quantity is worked out, where the price came from, and how far to trust it. Generated from the live takeoff (`scripts/audit/dump-materials.mjs`), so the numbers match the app. Sample = 30 x 24 ft yard, 48 Sample Lane, Meriden CT, 8 beds 4 x 8 ft, Better beds, Excellent fence, drip. Rules 2026-12-15.1, prices 2026-12-15.1.\n')
o.append('Unit key: EA each, LF linear foot, CF cubic foot, CY cubic yard, LB pound, LS lump sum (a set or kit bought as one item).\n')
o.append(f'## 1. The headline\n\nSample total **${r["total"]:,.2f}** (was $9,180.76 before the audit). Nothing in it is Verified in a store yet. Split by how much the price can be trusted:\n')
o.append('| Status | Dollars | Share |\n|---|---|---|')
for k,v in sorted(by.items(), key=lambda kv:-kv[1]): o.append(f'| {k} | ${v:,.2f} | {v/tot:.0%} |')
o.append('')
o.append('History: until Dec 16 the prices were hand-typed round figures from the Nov 26 build screen (no store, no date). On Dec 16 Jason\'s market audit (hortara-sample-prices-audited.xlsx) replaced them; the app now carries those prices (price book 2026-12-17.2). Jason\'s rules: use our own data where it is better than the sheet; carry the lower price when a lumberyard and Home Depot differ; use the grade the build recommends, else the lower grade (the sheets name no cedar grade). The cedar 4x4 uses the Home Depot 2-pack price ($84.60 a post at 8 ft, so $148.05 at 14 ft) instead of the sheet\'s $6 per foot. The total has no sales tax, bulk delivery, or tools (see section 5).\n')
o.append('## 2. The stock tank gap, settled\n')
o.append('*Figures in this section are at the Nov 27 starting prices, when the gap arose. At the Dec 16 audited prices the model gives $16,294.86 for two tanks per bed.*\n')
o.append('**$14,408.26 (app) vs $10,129.32 (frame) is two separate things:**\n')
o.append('1. **$4,190.50: tank count.** The frame and the options map priced **8 tanks, one 2 x 8 ft tank per bed**. The model builds **2 tanks per bed (16)**, because two 2 x 8 tanks fill the 4 x 8 ft footprint the layout reserves. Pricing the model at one tank per bed gives $10,217.76.')
o.append('2. **$88.44: later changes.** The frame was priced on Dec 15 before the Quikrete change (-$222.00) and the covers (+$310.44). Net +$88.44, the same on every tank size. With that added, the frame numbers match the model to the cent for all four sizes (2x4 $8,664.76, 2x6 $9,494.76, 2x8 $10,217.76, 3x8 $11,681.76 at one per bed).\n')
o.append('So the model is not wrong arithmetic. The open question is which design is right, which is Jason\'s call:\n')
o.append('- **A. Two tanks per bed (today, $14,408).** Same growing area as a wood bed, so Grow capacity stays 4 x 8. Costs $4,191 more.')
o.append('- **B. One 2 x 8 tank per bed ($10,218).** Half the growing area (about 16 sq ft against 32), so Grow would plant roughly half as much, or the layout would need to pack twice as many tanks in the same yard.')
o.append('- **C. One 3 x 8 tank per bed ($11,682).** Wider, 24 sq ft of area, still less than a wood bed.\n')
o.append('**Decided (Jason, 2026-12-16 8:07 PM): A is the default, and the user can switch to one tank per bed.** Built in PR #24 (Bed style, Beds step). One tank halves the plantable area in Grow. Original recommendation: A for the sample, because every other bed style is compared at the same growing area, and show the one-per-bed price as the cheaper alternate. Either way the frame (F16) and options map prices need updating to match the choice.\n')
o.append('## 3. Sample garden, every line\n')
o.append('Full table also in `docs/cost-audit-sample.csv`. "Status" is the trust level of the price, not of the quantity.\n')
o.append('| Scope | Item | Unit | Qty | Each | Extended | How the quantity is worked out | Price source | Status |\n|---|---|---|---|---|---|---|---|---|')
for x in rows:
    q = f'{x[3]:g}'
    o.append(f'| {x[0]} | {x[1]} | {x[2]} | {q} | ${x[4]:,.2f} | ${x[5]:,.2f} | {x[6]} | {x[7]} ({x[8]}) | {x[9]} |')
o.append('')
o.append('Lumber note: the price book holds a dollar-per-LF figure per species and size (cedar 2x10 $5.25/LF, 2x4 $1.75/LF, 4x4 $3.75/LF, and so on). A board costs that figure times its stock length, so a 12 ft 2x10 is $63. Home Depot and Lowe\'s price each length on its own, and long boards usually cost more per foot, so this is the line most likely to move.\n')
o.append('## 4. Totals for the other choices (same yard, Excellent fence unless noted)\n')
o.append('| Choice | Total | Lines |\n|---|---|---|')
for k,lab in [('sample','Sample: Better beds, Excellent fence, drip'),('pine','Pine beds'),('tank1','Stock tanks, 2 per bed'),('ground','In-ground beds'),('good','Good fence'),('better','Better fence'),('best','Best fence'),('nofence','No fence')]:
    o.append(f'| {lab} | ${S[k]["total"]:,.2f} | {len(S[k]["lines"])} |')
o.append('\nThe fence rows change only the fence (and the covers when there is none); the tank and pine rows change only the beds and soil. Per-line tables for each are produced by the same script.\n')
o.append('## 5. Findings\n')
F = [
 'No sales tax. Connecticut sales tax on materials would add roughly 6.35% (to confirm) = about $580 on the sample. Not in any total.',
 'No delivery. Bulk topsoil and compost ($652.50 together) normally come with a delivery fee and a minimum load; bagged is far dearer per CY. Lumber for a 12 to 16 ft board order may need a truck rental or delivery.',
 'Crushed gravel is priced $2 per CF (about $54 per CY bulk), but the sample needs only 7.9 CF, which a person would buy as bagged stone at several times that price. Small, but the unit is wrong for the amount.',
 'The tool list has no cost: post-hole auger rental, level, drill. Left out on purpose so far; say if a "tools you may need" allowance belongs in the total.',
 'Home Depot and Lowe\'s, not Tractor Supply (Jason 12/15): the tank prices still cite Tractor Supply and Behlen (B-104). Home Depot may not stock a 2 x 8 ft galvanized tank, so check whether a 2 x 8 exists there or whether the size list changes.',
 'After the Dec 16 audit, 31 of the 40 sample lines are range midpoints (estimates) and 9 name a store listing or item number. None is checked in a store; the cedar 2x8 and 4x4 are lumberyard lengths that need a quote.',
 'Wood chips are $0 on the assumption of a free tree-service load. If it is bought it is about 4.3 CY.',
 'The frame and options-map dollar figures are stale in three places: tank count (above), the $88.44, and the bundle prices (frames F01 etc. were patched, the storyboard was not republished).',
]
for i,f in enumerate(F,1): o.append(f'{i}. {f}')
o.append('\n## 6. Price re-check (Home Depot / Lowe\'s), status\n')
o.append('**Not done: no price here is newly verified.** Tried 2026-12-17: web search finds Home Depot and Lowe\'s product pages, but the pages show no price without a chosen store (Home Depot: "call your local store"; Lowe\'s: a "Get Pricing and Availability" button), and Lowe\'s tank pages list only round or oval tanks, no 2 x 8 ft rectangle. A guessed price would be worse than a dated placeholder, so none was entered. Next step needs a store picked (Meriden CT, or the nearest Home Depot or Lowe\'s Jason shops at).\n')
top = sorted(rows, key=lambda x: -x[5])[:14]
o.append('Check these first. They are '+f'{sum(x[5] for x in top)/tot:.0%}'+' of the sample total. Look up the listed item at the chosen store and write the price next to it:\n')
o.append('| Line | Qty | Price in the app now | Store price (fill in) |\n|---|---|---|---|')
for x in top: o.append(f'| {x[1]} | {x[3]:g} {x[2].split(" ")[0] if x[2].startswith("EA") else x[2]} | ${x[4]:,.2f} each | |')
o.append('')
o.append('## 7. Lumberyard datapoints found 2026-12-17 (reference; the price book follows the audit sheet and the Home Depot 4x4 price)\n')
o.append('Read from saved copies of store pages, so dates are unknown to Nov 14 and none is a quote for the Danbury store. Grades differ from what the sheets specify, so treat these as a warning, not a price.\n')
o.append('| Item | Price found | Per LF | App uses per LF | Source |\n|---|---|---|---|---|')
o.append('| Cedar 2x10 x 8 ft, #3 rough sawn | as low as $93.20 each | $11.65 | $5.25 | Ring\'s End product page (store selection needed to confirm) |')
o.append('| Cedar 2x4, C and better, kiln dried | as low as $7.40 per LF | $7.40 | $1.75 | Ring\'s End product page |')
o.append('| Cedar 4x4 x 8 ft fence post | $169.20 per 2-pack, $84.60 each | $10.58 | $3.75 | Home Depot cedar posts list, copy of Nov 14 |')
o.append('\nIf figures like these are close, the five cedar lumber lines (now $5,777.50 of the sample, flagged C-YARD in the app) are low by a large factor. A quote from Ring\'s End or a similar yard for the actual sizes and lengths is the next step. The app now carries these lines as "Lumberyard quote needed" instead of looking like store prices.\n')
open('docs/cost-audit.md','w').write('\n'.join(o))
ph = sum(x[5] for x in rows if x[9].startswith('Proposed')); print('placeholder $',round(ph,2), 'lines', sum(1 for x in rows if x[9].startswith('Proposed')), 'of', len(rows)); print({k:round(v,2) for k,v in by.items()})
lum = sum(x[5] for x in rows if 'Cedar' in x[1] or 'Pressure' in x[1] or 'Cattle' in x[1]); print('lumber+panel', lum, lum/tot)
