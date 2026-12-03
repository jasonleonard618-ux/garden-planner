"""Contractor bid form for one garden: base bid = the owner's picks, alternates = the other levels (add or deduct), unit prices, schedule,
exclusions, signature. Quantities and sheet numbers come from the same model as the drawings.

    python3 bid.py sample-garden.json OUTDIR      -> OUTDIR/BID-01..03.dc.html and bid-print.html
"""
import sys, os, math, html as H
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import model as M

INK = '#141A19'; GREY = '#5E6967'; RULE = '#C9D0CE'; RED = '#C2410C'; TEAL = '#0B3530'; CORAL = '#FF6F47'
SANS = "'Geist', 'Helvetica Neue', Arial, sans-serif"; SERIF = "'Instrument Serif', Georgia, serif"
PW, PH = 816, 1056
FONTS = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&amp;family=Instrument+Serif&amp;display=swap">'
def esc(t): return H.escape(str(t))


def ftin(x):
    from math import floor
    x = round(x * 8) / 8; f = int(x // 12); i = x - f * 12
    w = int(i); r = i - w
    fr = {0: '', 0.125: ' 1/8', 0.25: ' 1/4', 0.375: ' 3/8', 0.5: ' 1/2', 0.625: ' 5/8', 0.75: ' 3/4', 0.875: ' 7/8'}[round(r * 8) / 8]
    return f"{f}'-{w}{fr}\""


def head(g, n, total, title):
    return f'''<header style="display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid {INK}; padding-bottom: 10px">
<div><div style="font-family: {SERIF}; font-size: 28px; line-height: 1">{esc(M.R["brand"]["name"])}</div><div style="font-size: 9px; letter-spacing: 0.1em; color: {GREY}; margin-top: 4px">BID FORM · {esc(title.upper())}</div></div>
<div style="text-align: right; font-size: 10px; line-height: 1.45"><div style="font-weight: 600; font-size: 12px">{esc(g["project"])}</div><div>{esc(g["address"])}</div><div style="color: {GREY}">Plan set Rev {g["rev_no"]} · Issued {esc(g["issued_date"])} · Page {n} of {total}</div></div>
</header>'''


def foot():
    return f'<footer style="margin-top: auto; border-top: 1px solid {RULE}; padding-top: 6px; font-size: 8.5px; color: {GREY}; display: flex; justify-content: space-between"><span>Planning drawings, not for permit. Quantities are for pricing and comparison; bidder verifies in the field.</span><span>{esc(M.R["brand"]["name"])} · {esc(M.R["brand"]["product"].lower())}</span></footer>'


def blank(w='100%'): return f'<span style="display: inline-block; width: {w}; border-bottom: 1px solid {INK}; height: 15px"></span>'


def h2(t): return f'<h2 style="margin: 0 0 6px; font-size: 11px; font-weight: 600; letter-spacing: 0.1em; border-bottom: 1.2px solid {INK}; padding-bottom: 3px">{esc(t.upper())}</h2>'


def tbl(cols, rows, money=()):
    th = ''.join(f'<th style="text-align: {"right" if i in money else "left"}; font-weight: 600; font-size: 8.5px; letter-spacing: 0.06em; color: {GREY}; padding: 4px 5px; border-bottom: 1px solid {INK}; width: {w}">{esc(c.upper())}</th>' for i, (c, w) in enumerate(cols))
    tr = ''
    for r in rows:
        tds = ''
        for i, c in enumerate(r):
            if i in money and c == '':
                tds += f'<td style="padding: 4px 5px; border-bottom: 0.6px solid {RULE}; border-left: 0.6px solid {RULE}; vertical-align: bottom; text-align: right; color: {GREY}; font-size: 9px">$</td>'
            else:
                tds += f'<td style="padding: 4px 5px; border-bottom: 0.6px solid {RULE}; vertical-align: top">{c}</td>'
        tr += f'<tr style="height: 30px">{tds}</tr>'
    return f'<table style="border-collapse: collapse; width: 100%; font-size: 9.5px; line-height: 1.35"><thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table>'


def pick(): return f'<span style="display: inline-block; margin-left: 4px; padding: 1px 6px; border-radius: 8px; background: {TEAL}; color: #fff; font-size: 7.5px; font-weight: 600; letter-spacing: 0.06em">OWNER\'S PICK</span>'


def qty_text(q, u): return f'{q:g} {u}'


def pages(g):
    import sheets_p as S
    bk = M.bed_takeoff(g); ft_ = M.fence_takeoff(g)
    n = len(g['beds']); b = g['bed']; size = f'{b["w_ft"]}\'-0" × {b["l_ft"]}\'-0"'
    lay = ft_['lay']; perim = lay['perim'] / 12; gate = g['fence']['gate_clear_in']
    def soil(tier): return M.bed_soil(g, tier)
    def fence_scope(lf, perim_ft):   # audit 4.8: one wording everywhere
        return f'{lf:.0f} lin ft of fence plus one {ftin(gate)} gate ({perim_ft:.0f} ft perimeter)'
    def soil_txt(tier): return ' and '.join(f'{p["order_yd"]:g} cu yd {p["key"]}' for p in soil(tier)['parts'])
    alt = {t: M.alt_fence_qty(g, t) for t in M.FENCE_TIERS}
    bed_pick, fence_pick = b['tier'], g['fence']['tier']
    index = S.sheet_index(g)[:-1]

    chosen_n = len(M.chosen_alternates())
    alt_intro = ((f'The owner listed {chosen_n} alternate{"s" if chosen_n > 1 else ""} on page 2. Each <b>alternate</b> swaps in another level and is priced as the change from the base bid: '
                  'an add for a higher level, a deduct, written in parentheses, for a lower one. ') if chosen_n else
                 'The owner listed no alternates, so price the base bid only. ') + 'Unit prices cover changes in count or length.'
    # ---------- page 1: project, bidder, instructions
    proj_rows = [('Project', esc(g['project'])), ('Address', esc(g['address'])), ('Owner', blank('70%')),
                 ('Plan set', f'Rev {g["rev_no"]}, issued {esc(g["issued_date"])}'),
                 ('Sheets', esc(', '.join(f'{a}' for a, _ in index))),
                 ('Scope', f'{n} raised beds {size}; critter fence, {fence_scope(ft_["fence_lf"] / 12, perim)}' + ('; drip irrigation' if g.get('drip') else '')),
                 ('Bids due', blank('50%')), ('Return to', blank('70%'))]
    bidder = ['Company', 'Contact name', 'Phone', 'Email', 'Mailing address', 'CT home improvement contractor reg. no.', 'Insurance carrier (liability / workers\' comp)']
    instr = [
        ('Price the base bid and every listed alternate separately, materials and labor. ' if chosen_n else 'Price the base bid, materials and labor. ') + 'Write "no bid" for anything you do not offer.',
        'Quantities and lengths come from the plan set and are for pricing and comparing bids. Check them in the field and note any difference under Clarifications.',
        f'Contractor calls 811 at least two working days before digging and keeps the marks visible. <span style="color: {GREY}">Source: call811.com</span>',
        'Contractor obtains any permits or zoning approvals the town requires (fence height and setbacks are common) and includes the fees, or lists them as an exclusion.',
        'The plan set is a planning set, not for permit. Build to local code, the plan set and each maker\'s instructions; ask the owner before substituting.',
        (f'Frost depth on the plans is {g["frost_in"]}", the {g["state"]} State Building Code value. The town can ask for deeper; confirm with its building department before setting posts and include it in the price.'
         if g['frost_basis'] == 'state-code' else f'Frost depth on the plans ({g["frost_in"]}") is assumed. Confirm it with the town building department before setting posts and include it in the price.'),
    ] + [f'<b>{esc(n["title"])}.</b> ' + esc(n['text'].removeprefix(n['title'] + '. ')) for n in M.GENERAL_NOTES] + [
        'Bid holds for 30 days from the date signed. <span style="color: ' + GREY + '">(practical choice)</span>',
    ]
    p1 = f'''{head(g, 1, 3, "Project and instructions")}
<section style="display: grid; grid-template-columns: 1fr 1fr; gap: 28px">
<div>{h2("Project")}<div style="display: grid; grid-template-columns: 76px 1fr; gap: 7px 10px; font-size: 10px; line-height: 1.4">{"".join(f'<div style="color: {GREY}">{a}</div><div>{v}</div>' for a, v in proj_rows)}</div></div>
<div>{h2("Bidder")}<div style="display: flex; flex-direction: column; gap: 12px; font-size: 10px">{"".join(f'<div style="display: grid; gap: 2px"><span style="color: {GREY}; font-size: 8.5px; letter-spacing: 0.04em">{esc(x.upper())}</span>{blank()}</div>' for x in bidder)}</div></div>
</section>
<section>{h2("Instructions to bidders")}<ol style="margin: 0; padding-left: 18px; font-size: 10px; line-height: 1.5; display: flex; flex-direction: column; gap: 4px">{"".join(f"<li>{x}</li>" for x in instr)}</ol></section>
<section>{h2("How this form is laid out")}<div style="font-size: 10px; line-height: 1.5">The <b>base bid</b> is the owner's plan exactly as drawn: {M.BED_TIERS[g['bed']['tier']]['name']} beds and the {M.FENCE_TIERS[g['fence']['tier']]['name']} fence{', with drip irrigation' if g.get('drip') else ''}. {alt_intro}</div></section>
{foot()}'''

    # ---------- page 2: base bid = the owner's picks; alternates = the other levels, add or deduct
    rank = {'good': 0, 'better': 1, 'best': 2, 'excellent': 3}
    bed_desc = {'good': 'one 2×10 cedar course (9 1/4" tall), 4×4 corner posts',
                'better': 'two 2×10 cedar courses (18 1/2" tall), 4×4 corner posts, liner on the soil side',
                'best': 'two 2×10 cedar courses, 2×6 seat cap, liner, stain outside only'}
    fence_desc = {'good': f'2 ft 1" mesh on steel T-posts, 1 ft apron, {ftin(gate)} gate kit',
                  'better': f'4 ft welded wire, 18" floppy top, 2 ft apron, T-posts, {ftin(gate)} gate kit',
                  'best': '8 ft deer fence on 4×4 PT posts, 1" mesh on the bottom 2 ft, apron, 8 ft gate',
                  'excellent': 'Cedar-framed cattle-panel bays, kickboard, deer wires to 8 ft, doubled 2×8 pergola beam with rafter tails, cedar gate with header and hardware, '
                               f'{M.R["rabbitCloth"]["heightIn"]["value"]}" tall galvanized hardware cloth, {M.R["rabbitCloth"]["mesh"]["value"].split(" in")[0]}" mesh, continuous around the whole perimeter including the gate'
                               + (f' ({M.count("hw-cloth-2x50")} rolls)' if fence_pick == 'excellent' else '')}
    def bed_sheets(t): return f'A-101, {M.BED_TIERS[t]["sheet"]}' + (', B-201' if t == bed_pick else '')
    def fence_sheets(t): return ('A-101, F-100, ' if t == fence_pick else 'A-101, ') + M.FENCE_TIERS[t]['sheet'] + (', F-201, F-501' if t == fence_pick and t == 'excellent' else (', F-501' if t == 'excellent' else ''))
    def fence_q(t):
        if t == fence_pick: return f'{len(lay["posts"])} posts' + (f' at {ftin(ft_["post_len"])}' if t == 'excellent' else '')
        return f'{alt[t]["posts"]} posts'
    bn, fn = M.BED_TIERS[bed_pick]['name'], M.FENCE_TIERS[fence_pick]['name']
    base = [
        ['1', '<b>General conditions</b><br>Mobilization, 811 locate, permits per instruction 4, layout of garden, clean-up and haul-away', 'A-101', '1', 'LS', '', '', ''],
        ['2', f'<b>Raised beds, {bn} level</b><br>{n} beds {size}, {bed_desc[bed_pick]}', bed_sheets(bed_pick), str(n), 'ea', '', '', ''],
    ] + [
        [f'3{"ab"[i]}', f'<b>{esc(p["desc"])}, deliver and mix</b><br>{round(p["frac"] * 100)}% of the {soil(bed_pick)["name"].lower()} by volume, beds filled to 1" below top; name the supplier', 'B-201', f'{p["order_yd"]:g}', 'cu yd', '', '', '']
        for i, p in enumerate(soil(bed_pick)['parts'])
    ] + [
        ['4', f'<b>Critter fence, {fn} level</b><br>{fence_scope(ft_["fence_lf"] / 12, perim)[0].upper() + fence_scope(ft_["fence_lf"] / 12, perim)[1:]}. {fence_desc[fence_pick]}', fence_sheets(fence_pick), f'{ft_["fence_lf"] / 12:.0f}', 'lin ft', '', '', ''],
    ]
    if g.get('drip'):
        base.append(['5', '<b>Drip irrigation</b><br>Backflow preventer, timer, 25 psi regulator, filter, 1/2" main, 3 lines of emitter tubing per bed', 'D-101', str(n), 'beds', '', '', ''])
    base.append(['', '<b>Base bid total</b>, the owner\'s plan as drawn', '', '', '', '', '', ''])
    # A6: only the alternates the owner put on the bid, in the owner's order. None = base bid only.
    alts = []; chosen = M.chosen_alternates()
    for k, a in enumerate(chosen, 1):
        kind, t = a['id'].split('-', 1)
        if kind == 'beds':
            sign = 'Add' if rank[t] > rank[bed_pick] else 'Deduct'
            alts.append([f'A{k}', f'<b>Beds, {M.BED_TIERS[t]["name"]} level</b> in lieu of {bn} <span style="color: {GREY}">({sign.lower()})</span><br>{bed_desc[t][0].upper() + bed_desc[t][1:]}; soil {soil_txt(t)}', bed_sheets(t), f'{n} ea', '', '', ''])
        elif kind == 'fence':
            sign = 'Add' if rank[t] > rank[fence_pick] else 'Deduct'
            alts.append([f'A{k}', f'<b>Fence, {M.FENCE_TIERS[t]["name"]} level</b> in lieu of {fn} <span style="color: {GREY}">({sign.lower()})</span><br>{fence_scope(alt[t]["fence_lf"], alt[t]["lf"])[0].upper() + fence_scope(alt[t]["fence_lf"], alt[t]["lf"])[1:]}. {fence_desc[t]}', fence_sheets(t), fence_q(t), '', '', ''])
        elif a['id'] == 'water-nodrip':
            alts.append([f'A{k}', f'<b>Delete drip irrigation</b> <span style="color: {GREY}">(deduct)</span><br>Owner waters by hand or soaker hose', 'D-101', f'{n} beds', '', '', ''])
    if not alts:
        alts.append(['', '<b>None.</b> The owner listed no alternates: price the base bid only.', '', '', '', '', ''])
    p2 = f'''{head(g, 2, 3, "Base bid and alternates")}
<section>{h2("Base bid: the owner's plan as drawn")}{tbl([("Item", "6%"), ("Description", "38%"), ("Sheets", "13%"), ("Qty", "7%"), ("Unit", "7%"), ("Material", "10%"), ("Labor", "9%"), ("Total", "10%")], base, money=(5, 6, 7))}</section>
<section>{h2("Alternates the owner listed: add or deduct")}{tbl([("Alt", "6%"), ("Description", "40%"), ("Sheets", "14%"), ("Key quantities", "11%"), ("Material", "10%"), ("Labor", "9%"), ("Add or (deduct)", "10%")], alts, money=(4, 5, 6))}</section>
<section style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; font-size: 10px">
<div style="display: grid; gap: 4px"><span style="color: {GREY}; font-size: 8.5px; letter-spacing: 0.04em">ALTERNATES ACCEPTED (OWNER FILLS IN)</span>{blank()}</div>
<div style="display: grid; gap: 4px"><span style="color: {GREY}; font-size: 8.5px; letter-spacing: 0.04em">CONTRACT SUM, BASE BID PLUS ACCEPTED ALTERNATES</span>{blank()}</div>
</section>
{foot()}'''

    # ---------- page 3: unit prices, schedule, exclusions, signature
    ucols = ['Base bid'] + [f'Alt A{k}' for k in range(1, len(M.chosen_alternates()) + 1)]
    units = [
        [f'Add or delete one raised bed {size}', 'ea', ''],
        ['Add or delete fence, per lin ft', 'lin ft', ''],
        ['Ledge or boulder in a post hole, remove or core', 'per hole', ''],
        ['Hand-dig a post hole where a machine cannot reach', 'per hole', ''],
        ['Extra topsoil, delivered and placed', 'cu yd', ''],
        ['Extra compost, delivered and placed', 'cu yd', ''],
        ['Soil test of the filled mix, UConn lab standard test, sample and mail', 'ea', ''],
        ['Owner-requested change, labor', 'hour', ''],
    ]
    sched = ['Earliest start date', 'Working days to complete', 'Longest material lead time', 'Weather or ground limits (frozen ground, wet soil)']
    clar = ['Permit fees', 'Haul-away of sod and spoil', 'Paths between beds', 'Plants, seed, mulch', 'Hose bib or water supply for drip', 'Repair of lawn outside the work area']
    p3 = f'''{head(g, 3, 3, "Unit prices, schedule, terms")}
<section>{h2("Unit prices")}{tbl([("Item", f"{88 - 10 * len(ucols)}%"), ("Unit", "12%")] + [(c, "10%") for c in ucols], [[a, b_] + [''] * len(ucols) for a, b_, _ in units], money=tuple(range(2, 2 + len(ucols))))}</section>
<section style="display: grid; grid-template-columns: 1fr 1fr; gap: 28px">
<div>{h2("Schedule")}<div style="display: flex; flex-direction: column; gap: 12px; font-size: 10px">{"".join(f'<div style="display: grid; gap: 2px"><span style="color: {GREY}; font-size: 8.5px; letter-spacing: 0.04em">{esc(x.upper())}</span>{blank()}</div>' for x in sched)}</div></div>
<div>{h2("Included?  Check one")}<table style="border-collapse: collapse; width: 100%; font-size: 9.5px">{"".join(f'<tr style="height: 24px"><td style="border-bottom: 0.6px solid {RULE}">{esc(x)}</td><td style="width: 44px; border-bottom: 0.6px solid {RULE}">&#9744; Yes</td><td style="width: 40px; border-bottom: 0.6px solid {RULE}">&#9744; No</td></tr>' for x in clar)}</table></div>
</section>
<section>{h2("Exclusions and clarifications")}<div style="display: flex; flex-direction: column; gap: 10px">{"".join(blank() for _ in range(5))}</div></section>
<section>{h2("Signature")}<div style="font-size: 10px; line-height: 1.5; margin-bottom: 10px">The bidder has seen the plan set listed on page 1 and offers to do the work above for the prices written on this form. Addenda received: {blank("120px")}</div>
<div style="display: grid; grid-template-columns: 2fr 1.4fr 1fr; gap: 16px; font-size: 8.5px; color: {GREY}; letter-spacing: 0.04em">{"".join(f'<div style="display: grid; gap: 3px">{blank()}<span>{x}</span></div>' for x in ("SIGNATURE", "NAME AND TITLE", "DATE"))}</div></section>
{foot()}'''
    return [p1, p2, p3]


def wrap_page(body):
    return f'<div style="width: {PW}px; height: {PH}px; box-sizing: border-box; padding: 44px 48px 30px; background: #FFFFFF; font-family: {SANS}; color: {INK}; display: flex; flex-direction: column; gap: 18px; overflow: hidden">{body}</div>'


def dc_page(title, body):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{esc(title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONTS}
<style>
body{{margin:0}}
a{{color:#1F6B5E}}a:hover{{color:#0B3530}}
</style>
</helmet>
{wrap_page(body)}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview": {{"width": {PW}, "height": {PH}}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''


def build(path, out):
    g = M.load(path)
    ps = pages(g)
    os.makedirs(out, exist_ok=True)
    for i, p in enumerate(ps):
        open(os.path.join(out, f'BID-0{i + 1}.dc.html'), 'w').write(dc_page(f'Bid form, page {i + 1}', p))
    printable = f'<!doctype html><html><head><meta charset="utf-8">{FONTS}<style>@page{{size: 8.5in 11in; margin: 0}} body{{margin:0}} .pg{{page-break-after: always}}</style></head><body>' + \
        ''.join(f'<div class="pg">{wrap_page(p)}</div>' for p in ps) + '</body></html>'
    open(os.path.join(out, 'bid-print.html'), 'w').write(printable)


if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2]); print('ok')
