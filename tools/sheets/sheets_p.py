"""Sheets drawn to one garden: A-101 layout, B-201 bed framing + cut list, F-100 fence layout + posts,
F-201 fence cut list. Uses the shared drafting kit (draft.py, sheets.py) copied to /tmp/claude-0/cd.

    python3 sheets_p.py sample-garden.json OUTDIR
"""
import sys, os, math, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheets import *          # page, titleblock, notes_col, keynotes, numbered, table, src, pc, sheet_frame, W, Hh + draft kit
import model as M

CEDAR = '#F6F1E8'
CALL811 = src('<a href="https://call811.com">call811.com</a>')
UGA_LINK = '<a href="https://extension.uga.edu/publications/detail.html?number=C1027-9">UGA Extension C1027-9</a>'
UGA = src(UGA_LINK)


def ft(x): return fmt_ft(x)


DRAWN_HERE = ['A-101', 'B-201', 'F-100', 'F-201', 'D-101']       # sheets this generator draws to the garden
TITLES = {'G-001': 'Cover, site plan', 'A-101': 'Garden layout', 'B-201': 'Bed framing, cut list', 'F-100': 'Fence layout, posts',
          'F-201': 'Fence cut list', 'F-501': 'Gate details', 'D-101': 'Drip', 'E-101': 'Grow-light frame'}


ORDER = ['A-101', 'B-101', 'B-102', 'B-103', 'B-104', 'B-201', 'F-100', 'F-101', 'F-102', 'F-103', 'F-104', 'F-201', 'F-501', 'D-101']


def issued_sheets(g):
    """Audit 5.17 + A6: the set is exactly the sheets that go out: the drawn-to-garden sheets, the standard sheets for the
    owner's picks (bed level, fence level, gate details for Excellent, drip if chosen), plus the standard sheets for the
    alternates the owner put on the bid (A5: a listed alternate's sheet goes out). No alternates chosen = base bid only.
    A garden file can list them itself in "issued"."""
    if g.get('issued'):
        return list(g['issued'])
    out = {'A-101', M.BED_TIERS[g['bed']['tier']]['sheet'], 'B-201', 'F-100', M.FENCE_TIERS[g['fence']['tier']]['sheet'], 'F-201'}
    if g['fence']['tier'] == 'excellent': out.add('F-501')
    if g.get('drip'): out.add('D-101')
    for a in M.chosen_alternates(): out.update(a['sheets'])
    return [no for no in ORDER if no in out]


def sheet_title(no):
    for k, v in M.BED_TIERS.items():
        if v['sheet'] == no: return f'Bed, {v["name"].lower()}'
    for k, v in M.FENCE_TIERS.items():
        if v['sheet'] == no: return f'Fence, {v["name"].lower()}'
    return TITLES.get(no, no)


def sheet_index(g):
    rows = [(no, sheet_title(no) + (' ●' if no in DRAWN_HERE else '')) for no in issued_sheets(g)]
    rows.append(('●', 'Drawn to this garden'))
    return rows


def tb(g, no, title, level):
    b = M.R['brand']
    return titleblock(no, title, level, sheet_index(g), g['project'], g['address'], g['issued_date'], f'{g["rev_no"]} · Issued {g["issued_date"]}', b)


def general_notes(no):
    """A3/A7: general notes word for word from rules.json; the footing note only on sheets with concrete posts."""
    return ('General notes', numbered(gn_items(no)))


def offset_poly(ring, d):
    """Outward offset of a counter-clockwise polygon by d (mitred corners)."""
    n = len(ring); lines = []
    for i in range(n):
        a, b = ring[i], ring[(i + 1) % n]
        L = math.dist(a, b); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        nx, ny = uy, -ux
        lines.append(((a[0] + nx * d, a[1] + ny * d), (ux, uy)))
    out = []
    for i in range(n):
        (p, u), (q, v) = lines[i - 1], lines[i]
        den = u[0] * v[1] - u[1] * v[0]
        t = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / den
        out.append((p[0] + u[0] * t, p[1] + u[1] * t))
    return out


def gate_geom(g, lay):
    """Hinge point, leaf length, opening direction and the widest swing before the leaf meets a bed: all from the takeoff."""
    gt = M.gate()
    s = lay['sides'][g['fence']['gate_side']]
    hinge = (gt['hinge']['x'], gt['hinge']['y'])
    u = (gt['closedDir']['x'], gt['closedDir']['y']); n = (-u[1], u[0])   # inward normal of a counter-clockwise outline
    bed = int(re.sub(r'\D', '', gt['blockedBy'])) if gt['blockedBy'] and re.search(r'\d', gt['blockedBy']) else None
    return dict(side=s, hinge=hinge, u=u, n=n, leaf=gt['leafIn'], max_deg=gt['maxOpenDeg'] if gt['maxOpenDeg'] < 90 else 90,
                bed=bed if gt['maxOpenDeg'] < 90 else None, clear=gt['clearanceAt90In'], path=gt['pathWidthAtGateIn'])


def draw_gate(v, gg, w='med'):
    hx, hy = gg['hinge']; ux, uy = gg['u']; nx, ny = gg['n']; L = gg['leaf']; d = gg['max_deg']
    t = math.radians(d)
    ex, ey = hx + (ux * math.cos(t) + nx * math.sin(t)) * L, hy + (uy * math.cos(t) + ny * math.sin(t)) * L
    v.line(hx, hy, ex, ey, 'heavy')
    a = v.P(hx + ux * L, hy + uy * L); b = v.P(ex, ey); r = L * v.s
    v.add(f'<path d="M{a[0]:.1f} {a[1]:.1f} A{r:.1f} {r:.1f} 0 0 0 {b[0]:.1f} {b[1]:.1f}" fill="none" stroke="{INK}" stroke-width="0.6" stroke-dasharray="5 3"/>')
    v.line(hx, hy, hx + ux * L, hy + uy * L, 'light', dash='4 2')
    return (ex, ey)


def posts_plan(v, lay, size=None):
    for p in lay['posts']:
        x, y = p['xy']; h = M.POST / 2
        v.rect(x - h, y - h, M.POST, M.POST, 'med', fill=INK)


def fence_lines(v, lay, gg):
    for s in lay['sides']:
        a = s['a']; ux, uy = s['u']
        segs = [(0, s['L'])] if not s['gate'] else [(0, s['gate'][0]), (s['gate'][1], s['L'])]
        for s0, s1 in segs:
            v.line(a[0] + ux * s0, a[1] + uy * s0, a[0] + ux * s1, a[1] + uy * s1, 'heavy')


def plan_fit(ring, box_w, box_h, mx, my):
    xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
    Wd, Hd = max(xs) - min(xs), max(ys) - min(ys)
    return std(min((box_w - mx) / Wd, (box_h - my) / Hd), 'floor'), min(xs), min(ys), Wd, Hd


# ============================================================ A-101

def sheet_A101(g, bt, ft_):
    lay = ft_['lay']; ring = g['outline']; gg = gate_geom(g, lay)
    s, x0, y0, Wd, Hd = plan_fit(ring, 1120, 980, 300, 300)
    ox = 60 + 170 + (1120 - 330 - Wd * s) / 2 - x0 * s
    oy = 70 + 70 + Hd * s + y0 * s
    v = View(ox, oy, s)
    v.poly(offset_poly(ring, 12), 'med', col=RED, dash='7 4')
    fence_lines(v, lay, gg); posts_plan(v, lay)
    for b in g['beds']:
        v.rect(b['x'], b['y'], b['w'], b['l'], 'heavy', fill=CEDAR)
        cx, cy = b['x'] + b['w'] / 2, b['y'] + b['l'] / 2
        c = v.P(cx, cy + 10)
        v.add(f'<circle cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="15" fill="#fff" stroke="{INK}" stroke-width="1.2"/><text x="{c[0]:.1f}" y="{c[1] + 5:.1f}" font-family="{SANS}" font-size="15" font-weight="600" text-anchor="middle" fill="{INK}">{b["n"]}</text>')
        v.text(cx, cy - 8, f'{ft(b["w"])} × {ft(b["l"])}', 9, anchor='middle', dy=6)
        v.text(cx, cy - 8, f'{bt["name"].upper()}, {round(ft_bed_h(g))}" TALL', 7.5, anchor='middle', col=GREY, dy=19)
    gend = draw_gate(v, gg)
    # paths: label the gaps between bed columns / rows
    cols = sorted({b['x'] for b in g['beds']}); rows = sorted({b['y'] for b in g['beds']})
    W_, L_ = g['beds'][0]['w'], g['beds'][0]['l']
    for xa, xb in zip(cols, cols[1:]):
        gx = (xa + W_ + xb) / 2
        main = abs(gx - g['fence']['gate_center_ft'] * 12) < 6
        v.text(gx, rows[-1] + L_ / 2, ('MAIN PATH ' if main else 'PATH ') + ft(xb - xa - W_), 8, anchor='middle', col=GREY, weight=600, rot=-90, dx=3)
    for ya, yb in zip(rows, rows[1:]):
        v.text(cols[0] + W_ / 2, (ya + L_ + yb) / 2, 'PATH ' + ft(yb - ya - L_), 8, anchor='middle', col=GREY, weight=600, dy=3)
    # dimensions: south chain to bed edges, gate chain, overall; west chain + overall
    xs = sorted({0, Wd} | {b['x'] for b in g['beds']} | {b['x'] + b['w'] for b in g['beds']})
    ys = sorted({0, Hd} | {b['y'] for b in g['beds']} | {b['y'] + b['l'] for b in g['beds']})
    for a, b in zip(xs, xs[1:]): v.dim(a, 0, b, 0, 62)
    gs = lay['sides'][g['fence']['gate_side']]
    gc = g['fence']['gate_center_ft'] * 12; hw = g['fence']['gate_clear_in'] / 2
    if gs['name'] == 'South':
        for a, b, lb in ((0, gc - hw, None), (gc - hw, gc + hw, ft(2 * hw) + ' CLEAR'), (gc + hw, Wd, None)): v.dim(a, 0, b, 0, 98, lb)
    v.dim(0, 0, Wd, 0, 134)
    for a, b in zip(ys, ys[1:]): v.dim(0, a, 0, b, -62)
    v.dim(0, 0, 0, Hd, -98)
    # name each string so nobody reads bed spacing as post spacing (Jason, 11/30)
    ex = ox + Wd * s + 14
    for off, t in ((62, 'BED + PATH SPACING'), (98, 'GATE OPENING' if gs['name'] == 'South' else None), (134, 'OVERALL, CORNER POSTS')):
        if t: v.add(f'<text x="{ex:.1f}" y="{oy + off + 3:.1f}" font-family="{SANS}" font-size="7.5" font-weight="600" fill="{GREY}" letter-spacing="0.04em">{t}</text>')
    ty_ = oy - Hd * s - 14
    for off, t in ((62, 'BED + PATH SPACING'), (98, 'OVERALL')):
        X = ox - off
        v.add(f'<text x="{X + 3:.1f}" y="{ty_:.1f}" font-family="{SANS}" font-size="7.5" font-weight="600" fill="{GREY}" letter-spacing="0.04em" transform="rotate(-90 {X + 3:.1f} {ty_:.1f})">{t}</text>')
    v.add(f'<text x="{ox:.1f}" y="{oy + 168:.1f}" font-family="{SANS}" font-size="8.5" font-weight="600" fill="{INK}" letter-spacing="0.04em">NOTE: DIMENSIONS ON THIS PLAN LOCATE BEDS AND PATHS. THEY ARE NOT POST SPACING. FOR POSTS, SEE F-100.</text>')
    # control points at the corners
    for k, (px, py) in enumerate(ring):
        pv, nx_ = ring[k - 1], ring[(k + 1) % len(ring)]
        bx = (px - pv[0]) / math.dist((px, py), pv) + (px - nx_[0]) / math.dist((px, py), nx_)
        by = (py - pv[1]) / math.dist((px, py), pv) + (py - nx_[1]) / math.dist((px, py), nx_)
        L = math.hypot(bx, by); c = v.P(px, py)
        X, Y = c[0] + bx / L * 44, c[1] - by / L * 44
        v.add(f'<circle cx="{X:.1f}" cy="{Y:.1f}" r="10" fill="#fff" stroke="{INK}" stroke-width="1"/><text x="{X:.1f}" y="{Y + 4:.1f}" font-family="{SANS}" font-size="10.5" font-weight="600" text-anchor="middle" fill="{INK}">{"ABCDEFGH"[k]}</text>')
    # keynotes, leaders out to the east margin
    E = max(p[0] for p in ring); N = max(p[1] for p in ring)
    kx = 150
    v.key(E, N * 0.8, 1, kx, 0)
    p12 = [p for p in lay['posts'] if p['kind'] == 'corner'][2]['xy']
    v.key(p12[0] + 1.75, p12[1] - 1.75, 2, kx, 34)
    v.key(E + 12, N * 0.45, 3, kx - 25, 0)
    hx, hy = gg['hinge']; kxp, kyp = hx + (gend[0] - hx) * 0.35, hy + (gend[1] - hy) * 0.35
    v.key(kxp, kyp, 4, (E - kxp) * s + kx, 0)
    eb = max(g['beds'], key=lambda b: (b['x'], -b['y']))
    v.key(eb['x'] + eb['w'], eb['y'] + 18, 5, (E - eb['x'] - eb['w']) * s + kx, 0)
    svg = [v.svg(), north(int(ox + E * s + 150), 90)]
    svg.append(view_title(60, min(1110, oy - y0 * s + 190), 1120, 1, 'A-101', 'Garden layout plan', lab(v)))
    # notes column
    diag = [math.dist(ring[0], ring[2]), math.dist(ring[1], ring[3])] if len(ring) == 4 else None
    steps = [
        f'Call 811 at least two working days before digging. {CALL811}',
        'Measure from the fence line. The dimension strings on this plan locate beds and paths, from corner post centres to bed faces. They are not post spacing; posts are laid out on F-100.',
        'Set corner A, then B, C and D from the dimensions. Pull string lines just outside the posts.',
        (f'Check square: diagonals A–C and B–D both {ft(diag[0])}. Adjust until they match within 1/2".' if diag and abs(diag[0] - diag[1]) < 0.5 else 'Check each corner with a 3-4-5 triangle.') + ' ' + pc(),
        'Mark posts from F-100. Mark beds from the schedule below, corner nearest A first.',
        f'Gate starts on the {gg["side"]["name"].lower()} side; move it to suit your yard.',
        f'Build beds per {bt["sheet"]} and B-201; fence per F-100, {ft_["lay"] and M.FENCE_TIERS[g["fence"]["tier"]]["sheet"]} and F-201.',
    ]
    rows = [[f'<b>{b["n"]}</b>', f'{ft(b["w"])} × {ft(b["l"])}', f'{ft(b["x"])} E, {ft(b["y"])} N', f'{round(M.bed_cuft(b["n"]))}'] for b in sorted(g['beds'], key=lambda b: b['n'])]
    checks = []
    if gg['bed']:
        checks.append(f'Gate opens about {gg["max_deg"]}° before it meets Bed {gg["bed"]}. It still clears the path. For a full 90° swing, move that bed or swing the gate out. <span style="color: {RED}; font-weight: 600">Owner to decide.</span>')
    else:
        checks.append(f'Gate swings a full 90° and clears the nearest bed by {ft(gg["clear"])}, so a wheelbarrow can come straight in. ' + (esc(g['layout_note']) if g.get('layout_note') else ''))
    checks.append(f'Every bed keeps at least {ft(min_edge(g))} from the fence, room to walk the edge and work on the fence. ' + pc())
    kn = keynotes([
        (1, f'Fence line, {M.FENCE_TIERS[g["fence"]["tier"]]["name"].lower()} level. Posts and bays on F-100.'),
        (2, 'Corner post. All posts tagged on F-100.'),
        (3, f'{ft(M.R["fenceTiers"][g["fence"]["tier"]]["apronIn"])} apron outside the fence. Fence height and apron follow {UGA_LINK}.'),
        (4, f'{ft(g["fence"]["gate_clear_in"])} gate, swings in. See F-501.'),
        (5, f'Raised bed, {bt["name"].lower()} level. See {bt["sheet"]}, cut list on B-201.'),
    ])
    html = notes_col(1240, 40, 296, [
        general_notes('A-101'),
        ('Layout', numbered(steps)),
        ('Bed schedule', table(['Bed', 'Size', 'SW corner from A', 'Soil cu ft'], rows, ['14%', '30%', '38%', '18%'])),
        ('Checks', numbered(checks)),
        ('Keynotes', kn),
    ])
    lvl = f'{bt["name"]} beds · {M.FENCE_TIERS[g["fence"]["tier"]]["name"]} fence'
    return page('A-101 Garden layout', sheet_frame(''.join(svg), html, tb(g, 'A-101', 'Garden layout', lvl))), gg


def ft_bed_h(g): return M.bed_takeoff(g)['h']


def min_edge(g):
    ring = g['outline']; xs = [p[0] for p in ring]; ys = [p[1] for p in ring]
    return min(min(b['x'] - min(xs), max(xs) - b['x'] - b['w'], b['y'] - min(ys), max(ys) - b['y'] - b['l']) for b in g['beds'])


# ============================================================ cutting diagrams

def stock_txt(pk):
    return ', '.join(f'{n} × {f}\'' for f, n in pk['by_len'].items())


def cutdiag(x, y, w, pk, title):
    """Stock boards drawn to proportion, one row per cutting pattern."""
    out = [f'<text x="{x}" y="{y}" font-family="{SANS}" font-size="10.5" font-weight="600" letter-spacing="0.06em" fill="{INK}">{esc(title.upper())}</text>',
           f'<text x="{x + w}" y="{y}" font-family="{SANS}" font-size="9.5" text-anchor="end" fill="{GREY}">{esc(stock_txt(pk))} · offcut {round(pk["waste_in"] / 12, 1)} ft</text>',
           f'<line x1="{x}" y1="{y + 5}" x2="{x + w}" y2="{y + 5}" stroke="{INK}" stroke-width="1"/>']
    Lmax = pk['stock_ft'] * 12; k = (w - 44) / Lmax; yy = y + 14
    for (sf, pat), n in pk['patterns']:
        L = sf * 12; bw = L * k
        out.append(f'<text x="{x}" y="{yy + 13}" font-family="{SANS}" font-size="10" font-weight="600" fill="{INK}">× {n}</text>')
        bx = x + 44
        out.append(f'<rect x="{bx:.1f}" y="{yy}" width="{bw:.1f}" height="18" fill="url(#cd-hatch)" stroke="{INK}" stroke-width="0.7"/>')
        cx = bx
        for tag, ln in pat:
            pw = ln * k
            out.append(f'<rect x="{cx:.1f}" y="{yy}" width="{pw:.1f}" height="18" fill="{CEDAR}" stroke="{INK}" stroke-width="0.9"/>')
            lbl = f'{tag} · {ft(ln)}' if pw > 62 else (tag if pw > 16 else '')
            if lbl: out.append(f'<text x="{cx + pw / 2:.1f}" y="{yy + 12.5}" font-family="{SANS}" font-size="8.5" text-anchor="middle" fill="{INK}">{esc(lbl)}</text>')
            cx += pw + M.KERF * k
        rest = L - sum(p[1] for p in pat) - M.KERF * len(pat)
        if rest * k > 44: out.append(f'<text x="{bx + bw - 4:.1f}" y="{yy + 12.5}" font-family="{SANS}" font-size="8" text-anchor="end" fill="{GREY}">{esc(ft(max(rest, 0)))}</text>')
        if sf * 12 < Lmax: out.append(f'<text x="{bx + bw + 6:.1f}" y="{yy + 12.5}" font-family="{SANS}" font-size="8.5" fill="{GREY}">{sf}\'</text>')
        yy += 25
    return ''.join(out), yy - y


HATCH = f'<defs><pattern id="cd-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#fff"/><line x1="0" y1="0" x2="0" y2="6" stroke="{LIGHT}" stroke-width="0.8"/></pattern></defs>'


def order_rows(packs):
    rows = []
    for m, pk in packs.items():
        name = ('Cedar ' if m != 'panel' else '') + M.NOMINAL[m]
        if m == '2x6' and any(t == 'SL' for (f, pat), _ in pk['patterns'] for t, _ in pat): name = 'PT 2×6, ground contact'
        for f, n in pk['by_len'].items():
            rows.append([esc(name), f'{f}\'-0"', f'<b>{n}</b>', f'{n * f} ft'])
    return rows


# ============================================================ B-201

def soil_section(g, bk):
    """6 · Section through a bed showing the fill line. 1 1/2" = 1'-0" on the ARCH D sheet (50 px per inch, so 6.25 px per real inch)."""
    b = g['bed']; t = M.BED_TIERS[b['tier']]; W_ = b['w_ft'] * 12; h = bk['h']; d = M.fill_depth(b['tier']); k = 6.25
    x0, gy = 22, 30 + h * k
    sm = bk['soil']; mix = ' + '.join(f'{round(p["frac"] * 3) if sm["kind"] == "wood" else 1}/{3 if sm["kind"] == "wood" else 2} {p["key"].upper()}' for p in sm['parts'])
    o = [f'<svg width="420" height="{gy + 70:.0f}" viewBox="0 0 420 {gy + 70:.0f}" role="img" aria-label="Section through a bed at the soil line" style="margin-top: 18px; display: block">']
    o.append(f'<defs><pattern id="soilh" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><circle cx="1.5" cy="1.5" r="0.6" fill="{INK}"/><circle cx="4.5" cy="4.5" r="0.45" fill="{INK}"/></pattern></defs>')
    o.append(f'<rect x="{x0 + 1.5 * k}" y="{gy - d * k}" width="{(W_ - 3) * k}" height="{d * k}" fill="url(#soilh)" stroke="none"/>')
    for xx in (x0, x0 + (W_ - 1.5) * k):
        for c in range(t['courses']):
            o.append(f'<rect x="{xx}" y="{gy - (c + 1) * 9.25 * k}" width="{1.5 * k}" height="{9.25 * k}" fill="{CEDAR}" stroke="{INK}" stroke-width="1.2"/>')
    o.append(f'<line x1="{x0 - 30}" y1="{gy}" x2="{x0 + W_ * k + 30}" y2="{gy}" stroke="{INK}" stroke-width="2"/>')
    o.append(f'<line x1="{x0 + 1.5 * k}" y1="{gy - d * k}" x2="{x0 + (W_ - 1.5) * k}" y2="{gy - d * k}" stroke="{INK}" stroke-width="0.8" stroke-dasharray="5 3"/>')
    xr = x0 + W_ * k + 14
    o.append(f'<line x1="{xr}" y1="{gy}" x2="{xr}" y2="{gy - d * k}" stroke="{INK}" stroke-width="0.6"/><line x1="{xr - 4}" y1="{gy}" x2="{xr + 4}" y2="{gy}" stroke="{INK}" stroke-width="0.6"/><line x1="{xr - 4}" y1="{gy - d * k}" x2="{xr + 4}" y2="{gy - d * k}" stroke="{INK}" stroke-width="0.6"/>')
    o.append(f'<text x="{xr + 6}" y="{gy - d * k / 2 + 3}" font-family="{SANS}" font-size="9" fill="{INK}">{esc(ft(d))} FILL</text>')
    o.append(f'<text x="{xr + 6}" y="{gy - d * k - 4}" font-family="{SANS}" font-size="9" fill="{INK}">1" BELOW TOP</text>')
    o.append(f'<rect x="{x0 + W_ * k / 2 - 112}" y="{gy - d * k / 2 - 17}" width="224" height="32" fill="#fff" stroke="{INK}" stroke-width="0.6"/>')
    o.append(f'<text x="{x0 + W_ * k / 2}" y="{gy - d * k / 2 - 4}" text-anchor="middle" font-family="{SANS}" font-size="9" font-weight="600" fill="{INK}">{esc(mix)}</text>')
    o.append(f'<text x="{x0 + W_ * k / 2}" y="{gy - d * k / 2 + 9}" text-anchor="middle" font-family="{SANS}" font-size="8.5" fill="{GREY}">MIXED, NOT LAYERED. NO GRAVEL LAYER.</text>')
    o.append(f'<text x="{x0 + W_ * k / 2}" y="{gy + 14}" text-anchor="middle" font-family="{SANS}" font-size="8.5" fill="{GREY}">EXISTING GRADE, LOOSEN BEFORE FILLING</text>')
    o.append(view_title(0, gy + 30, 420, 6, 'B-201', 'Section at soil line', '1 1/2" = 1\'-0"'))
    o.append('</svg>')
    o.append(f'<div style="font-size: 9.5px; color: {GREY}; margin: 2px 0 0 46px">No gravel in the bottom: UW-Madison XHT1278 and UMD Extension. Loosening the grade first is a practical choice.</div>')
    return ''.join(o)


def soil_block(g, bk):
    """Soil fill: the mix, cubic yards of each part for all beds, and what to check before planting."""
    sm = bk['soil']; n = bk['n']; d = M.fill_depth(g['bed']['tier'])
    rows = [[esc(p['desc']), f'{round(p["frac"] * 100)}%', f'{p["net_yd"]:g}', f'<b>{p["order_yd"]:g}</b>'] for p in sm['parts']]
    rows.append(['<b>Total</b>', '100%', f'{sm["yd"]:g}', f'<b>{sum(p["order_yd"] for p in sm["parts"]):g}</b>'])
    steps = [
        f'Mix by volume and fill to 1" below the top board ({ft(d)} deep), {round(sm["cuft"] / n)} cu ft per bed. Same mix at every bed level. {src(sm["src"])}',
        f'Order column adds about 10% for settling, rounded up to the half yard. {pc()}',
        'Ask the yard where the topsoil came from and whether it was screened. Skip free fill. For compost, ask for the US Composting Council STA seal. ' + src('UConn HGEC, What to Know Before You Buy Topsoil (2026)'),
        'Before planting, send a sample of the filled mix for a standard soil test. Add lime and fertilizer only as the report says. ' + src(M.SOIL_TEST),
        'Do not grow food in soil with total lead over 400 ppm. ' + src('UMD Extension, Soil fill for raised beds (2024)'),
    ]
    return table(['Part', 'Share', 'In place cu yd', 'Order cu yd'], rows, ['46%', '14%', '20%', '20%']) + numbered(steps)


def sheet_B201(g, bt, bk):
    b = g['bed']; t = M.BED_TIERS[b['tier']]; W_, L_ = b['w_ft'] * 12, b['l_ft'] * 12; h = bk['h']; cap = t['cap']
    svg = [HATCH]
    s = std(min(620 / L_, 330 / (W_ + 4)), 'floor')
    ext = 2.5 if cap else 0
    # 1 framing plan
    py = 110 + (W_ + ext) * s
    v = View(130, py, s)
    if cap:
        v.poly([(-2.5, -2.5), (L_ + 2.5, -2.5), (L_ + 2.5, W_ + 2.5), (-2.5, W_ + 2.5)], 'light', dash='6 3')
    v.rect(0, 0, L_, 1.5, 'cut', fill='#fff'); v.rect(0, W_ - 1.5, L_, 1.5, 'cut', fill='#fff')
    v.rect(0, 1.5, 1.5, W_ - 3, 'cut', fill='#fff'); v.rect(L_ - 1.5, 1.5, 1.5, W_ - 3, 'cut', fill='#fff')
    for (px, py_) in ((1.5, 1.5), (L_ - 5, 1.5), (L_ - 5, W_ - 5), (1.5, W_ - 5)):
        v.rect(px, py_, 3.5, 3.5, 'med', fill='#fff'); v.line(px, py_, px + 3.5, py_ + 3.5, 'hair'); v.line(px + 3.5, py_, px, py_ + 3.5, 'hair')
    o = 14 if cap else 0
    v.dim(0, 0, L_, 0, 34 + o); v.dim(0, 0, 0, W_, -34 - o)
    v.dim(1.5, W_, L_ - 1.5, W_, -30 - o, 'INSIDE ' + ft(L_ - 3)); v.dim(L_, 1.5, L_, W_ - 1.5, 34 + o, 'INSIDE ' + ft(W_ - 3))
    if cap: v.dim(-2.5, W_ + 2.5, L_ + 2.5, W_ + 2.5, -64, 'CAP ' + ft(L_ + 5))
    tags = [('S', L_ * 0.3, 1.5, 0, -46), ('E', L_ - 1.5, W_ * 0.5, -70, 0), ('P', L_ - 5, W_ - 5, -50, 40), ('E', 1.5, W_ * 0.5, 70, 0)]
    if cap: tags.append(('C1', L_ * 0.6, W_ + 1.2, 0, 50)); tags.append(('C2', -0.5, W_ * 0.25, 64, 0))
    for tg, x, y, dx, dy in tags: svg.append(tagmark(v, x, y, tg, dx, dy))
    svg.append(v.svg()); svg.append(view_title(60, py + 90, 700, 1, 'B-201', f'Framing plan, typical bed (all {bk["n"]})', lab(v)))
    # 2 long elevation and 3 end elevation
    y2 = py + 210 + h * s
    e = View(130, y2, s)
    for c in range(t['courses']): e.rect(0, c * 9.25, L_, 9.25, 'med', fill=CEDAR)
    for px in (1.5, L_ - 5): e.rect(px, -2, 3.5, h + 2, 'light', dash='4 2')
    e.line(-10, 0, L_ + 10, 0, 'heavy')
    if cap: e.rect(-2.5, h, L_ + 5, 1.5, 'med', fill=CEDAR)
    e.dim(L_, 0, L_, h, 30); e.dim(L_, -2, L_, 0, 30, '2"') if False else None
    e.dim(0, -2, L_, -2, 30)
    svg.append(tagmark(e, L_ * 0.25, 4.6, 'S', 0, -40 - (h - 9.25) * s))
    svg.append(e.svg()); svg.append(view_title(60, y2 + 64, 700, 2, 'B-201', 'Elevation, long side', lab(e)))
    # 3 end elevation (same scale) and 4 corner plan detail
    y3 = y2 + 150 + h * s
    q = View(130, y3, s)
    q.rect(0, 0, 1.5, h, 'cut', fill='#fff'); q.rect(W_ - 1.5, 0, 1.5, h, 'cut', fill='#fff')
    for c in range(t['courses']): q.rect(1.5, c * 9.25, W_ - 3, 9.25, 'med', fill=CEDAR)
    for px in (1.5, W_ - 5): q.rect(px, -2, 3.5, h + 2, 'light', dash='4 2')
    q.line(-10, 0, W_ + 10, 0, 'heavy')
    if cap: q.rect(-2.5, h, W_ + 5, 1.5, 'med', fill=CEDAR)
    q.dim(1.5, -2, W_ - 1.5, -2, 30, ft(W_ - 3) + ' END BOARD'); q.dim(W_, 0, W_, h, 30)
    svg.append(tagmark(q, W_ * 0.5, 4.6, 'E', 0, -40 - (h - 9.25) * s))
    svg.append(q.svg()); svg.append(view_title(60, y3 + 64, 340, 3, 'B-201', 'Elevation, end', lab(q)))
    d = View(560, y3 - 10, 12.5)
    d.rect(0, 0, 14, 1.5, 'cut', fill='#fff'); d.rect(0, 1.5, 1.5, 12.5, 'cut', fill='#fff')
    d.rect(1.5, 1.5, 3.5, 3.5, 'med', fill='#fff'); d.line(1.5, 1.5, 5, 5, 'hair'); d.line(5, 1.5, 1.5, 5, 'hair')
    d.line(0.3, 3.25, 4.6, 3.25, 'light', dash='3 2'); d.line(3.25, 0.3, 3.25, 4.6, 'light', dash='3 2')
    d.dim(14, 0, 14, 1.5, 22, '1 1/2"'); d.dim(0, 14, 1.5, 14, -18, '1 1/2"')
    d.text(8, 12.5, 'INSIDE', 8.5, col=GREY, weight=600); d.text(-1.5, -3.5, 'OUTSIDE', 8.5, col=GREY, weight=600, anchor='end')
    svg.append(tagmark(d, 10, 0.75, 'S', 0, 40)); svg.append(tagmark(d, 0.75, 10, 'E', -44, 0)); svg.append(tagmark(d, 5, 5, 'P', 50, -36))
    d.text(6, 2.6, '(3) SCREWS PER BOARD END', 7.5, col=GREY)
    svg.append(d.svg()); svg.append(view_title(440, y3 + 64, 320, 4, 'B-201', 'Corner, plan', lab(d)))
    svg.append(f'<text x="560" y="{y3 + 40:.0f}" font-family="{SANS}" font-size="9" fill="{GREY}">Dashed: (3) screws each board into post (B-102 keynote 4)</text>') if False else None
    # cut list, middle column
    parts = bk['parts']; n = bk['n']
    rows = [[f'<b>{tg}</b>', esc('Cedar ' + M.NOMINAL[m] + ', ' + desc.lower()), f'<b>{esc(ft(ln))}</b>', str(q), str(q * n), esc(note)] for tg, m, desc, ln, q, note in parts]
    cut_html = f'<div style="position: absolute; left: 800px; top: 40px; width: 420px; font-family: {SANS}; color: {INK}">' + \
        sec(f'3 · Cut list, {n} beds', table(['Tag', 'Piece', 'Length', 'Bed', 'Total', 'Note'], rows, ['8%', '27%', '13%', '8%', '9%', '35%'])) + '</div>'
    yy = 90 + 36 * len(rows) + 40; cx = 800
    for m, pk in bk['packs'].items():
        d, hgt = cutdiag(cx, yy, 420, pk, f'4 · {M.NOMINAL[m]} cedar'); svg.append(d); yy += hgt + 26
    svg.append(f'<text x="{cx}" y="{yy}" font-family="{SANS}" font-size="9.5" fill="{GREY}">Diagrams to proportion, not to scale. Hatched = offcut. 1/8" kerf per cut.</text>')
    cut_html += f'<div style="position: absolute; left: 800px; top: {yy + 36}px; width: 420px; font-family: {SANS}; color: {INK}">' + \
        sec(f'5 · Soil fill, {n} beds', f'<div style="font-size: 10.5px; line-height: 1.42">{soil_block(g, bk)}</div>') + \
        soil_section(g, bk) + '</div>'
    notes = [
        f'Standard details, fasteners and finishes: {t["sheet"]}. This sheet sizes them to {n} beds of {ft(W_)} × {ft(L_)}.',
        'Stock lengths tried: 8, 10, 12, 14, 16 ft, alone and mixed. The plan keeps the least total footage, then the fewest boards. ' + pc(),
        'A piece as long as the board uses it as delivered; square both ends first.',
        'Use the straightest boards for sides; the rest for end boards and posts.',
    ]
    html = cut_html + notes_col(1240, 40, 296, [
        general_notes('B-201'),
        ('Order', table(['Material', 'Stock', 'Qty', 'Footage'], order_rows(bk['packs']), ['46%', '18%', '14%', '22%'])),
        ('Also order', table(['Item', 'Qty', 'Note'], [[esc(a), f'{q} {u}', esc(nt)] for a, q, u, nt in bk['other']], ['40%', '22%', '38%'])),
        ('Notes', numbered(notes)),
    ])
    lvl = f'Beds · {t["name"]} ({round(h)}" tall{", seat cap" if cap else ""})'
    return page('B-201 Bed framing and cut list', sheet_frame(''.join(svg), html, tb(g, 'B-201', 'Bed framing, cut list', lvl)))


def tagmark(v, x, y, tg, dx, dy):
    a = v.P(x, y); b = (a[0] + dx, a[1] + dy); w = 10 + 6.5 * len(tg)
    return (f'<circle cx="{a[0]:.1f}" cy="{a[1]:.1f}" r="1.8" fill="{INK}"/><line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{INK}" stroke-width="{LW["hair"]}"/>'
            f'<rect x="{b[0] - w / 2:.1f}" y="{b[1] - 9:.1f}" width="{w:.1f}" height="18" rx="9" fill="#fff" stroke="{INK}" stroke-width="0.9"/>'
            f'<text x="{b[0]:.1f}" y="{b[1] + 3.6:.1f}" font-family="{SANS}" font-size="10" font-weight="600" text-anchor="middle" fill="{INK}">{esc(tg)}</text>')


def footing_detail(ft_, x0, y0, sc=6.25):
    """Detail 6/F-100: typical post footing, section. Numbers come from the post schedule so the two always agree.
    Bottom of concrete at frost depth, 6" gravel below, post bottom 2" into the gravel, concrete crowned 1 1/2" (F-100 note 3, F-104 detail 6, Build 03b)."""
    frost = ft_['frost']; emb = ft_['embed']; F = M.FOOTING; gv = F['gravelBelow']; hole_r = F['holeDia'] / 2; post = F['post']; crown = F['crown']
    v = View(x0 + 98 * sc / 6.25, y0 + 22 * sc, sc)  # 1 1/2" or 1" = 1'-0"; origin = grade at post centre
    bl = F['bellIn']['value']; bh = F['bellHeightIn']['value']   # A1: belled slightly at the bottom
    E = hole_r + bl + 4; bot = frost + gv
    hole = [(-hole_r, 0.2), (-hole_r, -(frost - bh)), (-hole_r - bl, -frost), (hole_r + bl, -frost), (hole_r, -(frost - bh)), (hole_r, 0.2)]
    v.hatch(-E, -bot, 2 * E, bot, 'earth', 'x')
    v.rect(-hole_r - bl, -bot, 2 * (hole_r + bl), gv, 'light', fill='url(#gravel)')
    v.poly(hole[:5] + [(hole_r, 0.2), (post / 2, crown), (-post / 2, crown)], 'med', fill='#fff')
    v.poly(hole + [(post / 2, crown), (-post / 2, crown)], 'med', fill='url(#concrete)')
    v.line(-E - 3, 0, -hole_r, 0, 'heavy'); v.line(hole_r, 0, E + 3, 0, 'heavy')
    top = 20
    v.rect(-post / 2, -emb, post, emb + top, 'cut', fill='#fff')
    a = v.P(-post / 2 - 2, top); b = v.P(post / 2 + 2, top)   # break line
    v.add(f'<path d="M{a[0]:.1f} {a[1]:.1f} h7 l3 -6 l4 12 l3 -6 h{b[0] - a[0] - 17:.1f}" fill="#fff" stroke="{INK}" stroke-width="0.9"/>')
    v.line(-E - 3, -frost, E + 3, -frost, 'light', col=RED, dash='6 3')
    v.dim(-E, 0, -E, -emb, -12, ft(emb), size=8)
    v.dim(-E, 0, -E, -frost, -30, ft(frost), size=8)
    v.dim(-E, -frost, -E, -bot, -30, ft(gv), size=8)
    v.dim(-hole_r - bl, -bot, hole_r + bl, -bot, 14, f'BELL {2 * bl + F["holeDia"]:g}"', size=8)
    labels = [(post / 2, 12, ['4×4 CEDAR POST,', 'SEE POST SCHEDULE']),
              (post / 2 + 0.8, crown - 0.4, ['CONCRETE CROWNED 1 1/2"', 'ABOVE GRADE, SHEDS WATER']),
              (hole_r - 1.5, -16, ['CONCRETE FILL,', f'{F["holeDia"]:g}" DIA HOLE, BELLED', 'AT THE BOTTOM (A1)']),
              (E, -frost, [f'BOTTOM OF CONCRETE AT', f'FROST DEPTH, {frost}" HERE (NOTE 2)']),
              (post / 2 - 0.5, -emb + 1, ['POST BOTTOM 2" INTO', 'GRAVEL FOR DRAINAGE']),
              (hole_r - 1, -bot + 2, [f'{gv:g}" COMPACTED 3/4"', 'GRAVEL'])]
    f = sc / 6.25; ly = [y0 + k * f for k in (40, 120, 240, 330, 376, 420)]
    for i in range(1, len(ly)): ly[i] = max(ly[i], ly[i - 1] + 26)
    lx = x0 + 168 * f + 30 * (1 - f)
    for (mx, my, lines), yy in zip(labels, ly):
        c = v.P(mx, my)
        v.add(f'<circle cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="1.6" fill="{INK}"/><polyline points="{c[0]:.1f},{c[1]:.1f} {lx - 18:.1f},{yy:.1f} {lx - 4:.1f},{yy:.1f}" fill="none" stroke="{INK}" stroke-width="{LW["hair"]}"/>')
        for i, t in enumerate(lines):
            v.add(f'<text x="{lx:.1f}" y="{yy + 3 + i * 11:.1f}" font-family="{SANS}" font-size="7.8" fill="{INK}" letter-spacing="0.03em">{esc(t)}</text>')
    return v.svg() + view_title(x0, y0 + 22 * sc + bot * sc + 44, 296, 6, 'F-100', 'Post footing, typical', lab(v))


def detail_tag(x, y, num, sheet):
    return (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="13" fill="#fff" stroke="{INK}" stroke-width="1.1"/><line x1="{x - 13:.1f}" y1="{y:.1f}" x2="{x + 13:.1f}" y2="{y:.1f}" stroke="{INK}" stroke-width="0.8"/>'
            f'<text x="{x:.1f}" y="{y - 3:.1f}" font-family="{SANS}" font-size="9.5" font-weight="600" text-anchor="middle" fill="{INK}">{num}</text>'
            f'<text x="{x:.1f}" y="{y + 9.5:.1f}" font-family="{SANS}" font-size="7" text-anchor="middle" fill="{INK}">{esc(sheet)}</text>')


# ============================================================ F-100

def elev_marker(x, y, n, sheet, deg):
    """Elevation callout on a plan: bubble with a solid arrow pointing the way the elevation looks (deg: 0 = up)."""
    return (f'<g transform="translate({x:.1f} {y:.1f})"><g transform="rotate({deg:.1f})"><path d="M-12 -3 L0 -24 L12 -3 Z" fill="{INK}"/></g>'
            f'<circle r="13" fill="#fff" stroke="{INK}" stroke-width="1.2"/><line x1="-13" y1="0" x2="13" y2="0" stroke="{INK}" stroke-width="0.8"/>'
            f'<text y="-3" font-family="{SANS}" font-size="9.5" font-weight="600" text-anchor="middle" fill="{INK}">{n}</text>'
            f'<text y="9.5" font-family="{SANS}" font-size="7" text-anchor="middle" fill="{INK}">{esc(sheet)}</text></g>')


def beam_rows(lay):
    """Beam schedule rows straight from the takeoff's beam runs (lengths are the pieces it counted)."""
    rows = []
    for sd in lay['sides']:
        b = sd.get('beamrun')
        if not b: continue
        pcs = lambda f: esc(', '.join(ft(x1 - x0) for x0, x1 in b['faces'][f]))
        rows.append([esc(sd['name']), 'Runs through' if b['runThrough'] else f'Hung, {len(b["hangers"])} hangers', pcs('outside'), pcs('inside'),
                     str(sum(x['n'] for x in b['bolts'])), str(len(b['tailsAt']))])
    return rows


def sheet_F100(g, ft_, gg):
    import framing as FR
    lay = ft_['lay']; ring = g['outline']; tier = M.FENCE_TIERS[g['fence']['tier']]
    exc = g['fence']['tier'] == 'excellent' and any(sd.get('beamrun') for sd in lay['sides'])
    svg = []
    s, x0, y0, Wd, Hd = plan_fit(ring, 700, 600, 250, 230)
    ox = 40 + 125 + (700 - 250 - Wd * s) / 2 - x0 * s; oy = 58 + 110 + Hd * s + y0 * s
    v = View(ox, oy, s)
    for b in g['beds']: v.rect(b['x'], b['y'], b['w'], b['l'], 'light', col=LIGHT, dash='3 2')
    v.poly(offset_poly(ring, 12), 'light', col=RED, dash='7 4')
    fence_lines(v, lay, gg); posts_plan(v, lay); draw_gate(v, gg)
    # post tags outward, bay chains outward
    for sd in lay['sides']:
        ux, uy = sd['u']; nx, ny = uy, -ux
        for p in sd['posts'][:-1]:
            x, y = p['xy']; c = v.P(x, y)
            if p['kind'] == 'corner':
                continue
            sh = 0
            if p['kind'] == 'gate': sh = -14 if abs(p['s'] - sd['gate'][0]) < 1e-6 else 14
            X, Y = c[0] - nx * 16 + ux * sh, c[1] + ny * 16 - uy * sh
            v.add(f'<text x="{X:.1f}" y="{Y + 3:.1f}" font-family="{SANS}" font-size="8.5" font-weight="600" text-anchor="middle" fill="{INK}">{p["tag"]}</text>')
        pts = [p['s'] for p in sd['posts'][:-1]] + [sd['L']]
        a = sd['a']
        for s0, s1 in zip(pts, pts[1:]):
            gate = sd['gate'] and abs(s0 - sd['gate'][0]) < 1e-6
            v.dim(a[0] + ux * s0, a[1] + uy * s0, a[0] + ux * s1, a[1] + uy * s1, dim_off(sd, 58), ft(s1 - s0) + (' GATE' if gate else ''), size=8.5)
        v.dim(a[0], a[1], a[0] + ux * sd['L'], a[1] + uy * sd['L'], dim_off(sd, 90), size=9)
    for sd in lay['sides']:  # corner tags on the bisector
        p = sd['posts'][0]; c = v.P(*p['xy']); pv = lay['sides'][sd['i'] - 1]['u']; u = sd['u']
        bx, by = pv[1] + u[1], -pv[0] - u[0]
        L = math.hypot(bx, by)
        X, Y = c[0] + bx / L * 34, c[1] - by / L * 34
        v.add(f'<text x="{X:.1f}" y="{Y + 3:.1f}" font-family="{SANS}" font-size="8.5" font-weight="600" text-anchor="middle" fill="{INK}">{p["tag"]}</text>')
    # elevation callouts keyed to 2-5 (redline 2): outside each side's midpoint, arrow looking at the fence
    for k, sd in enumerate(lay['sides']):
        (ax, ay), (ux, uy) = sd['a'], sd['u']; nx, ny = uy, -ux
        m = v.P(ax + ux * sd['L'] / 2, ay + uy * sd['L'] / 2)
        X, Y = m[0] + nx * 132, m[1] - ny * 132
        v.add(elev_marker(X, Y, k + 2, 'F-100', math.degrees(math.atan2(-nx, -ny))))
    # detail callout 6/F-100 between two east-side line posts, outside the fence, clear of tags and dimension lines
    east = max(lay['sides'], key=lambda sd: sum(p['xy'][0] for p in sd['posts']) / len(sd['posts']))
    lp = sorted([p for p in east['posts'] if p['kind'] == 'line'], key=lambda p: p['xy'][1])
    p0, p1 = (lp[0], lp[1]) if len(lp) > 1 else (east['posts'][0], lp[0])
    a_ = v.P(*p0['xy']); b_ = v.P(*p1['xy'])
    bx_, by_ = a_[0] + 38, (a_[1] + b_[1]) / 2
    v.add(f'<line x1="{a_[0]:.1f}" y1="{a_[1]:.1f}" x2="{bx_ - 9:.1f}" y2="{by_ + 9:.1f}" stroke="{INK}" stroke-width="{LW["hair"]}"/><circle cx="{a_[0]:.1f}" cy="{a_[1]:.1f}" r="1.8" fill="{INK}"/>')
    v.add(detail_tag(bx_, by_, 6, 'F-100'))
    v.add(f'<text x="{bx_:.1f}" y="{by_ - 18:.1f}" font-family="{SANS}" font-size="7.5" font-weight="600" text-anchor="middle" fill="{GREY}">TYP.</text>')
    svg.append(v.svg()); svg.append(north(int(ox + Wd * s + 70), 70))
    plan_bottom = oy - y0 * s + 152
    svg.append(view_title(40, plan_bottom, 690, 1, 'F-100', 'Fence layout plan, posts tagged', lab(v)))
    # developed elevations, viewed from outside
    longest = max(sd['L'] for sd in lay['sides']) + 24
    es = std(min(440 / longest, 1.05), 'floor')
    yy = 40; title_y = 0
    for k, sd in enumerate(lay['sides']):
        title_y = elev_side(svg, sd, ft_, 755, yy + 26 + 120 * es / 1.0417, es, k + 2, cut=(exc and k == 0))
        yy += 140 * es / 1.0417 + 120
    # right column: general notes + notes, framing section 8 (Excellent), footing 6 with its title on the elevations' bottom line
    frost = ft_['frost']; emb = ft_['embed']
    fsc = 3.125; bot = frost + M.FOOTING['gravelBelow']
    svg.append(footing_detail(ft_, 1240, title_y - 44 - (22 + bot) * fsc, fsc))
    if exc:
        sec_svg, sec_bot = FR.top_section(1300, 548, 4.1667, mode='text', lx=1392, z0=62)
        svg.append(sec_svg)
        svg.append(view_title(1240, sec_bot + 14, 296, 8, 'F-100', 'Framing at post, section', lab(View(0, 0, 4.1667))))
    # post schedule
    kinds = {}
    for p in lay['posts']: kinds.setdefault(p['kind'], []).append(p['tag'])
    prow = [[esc(k.capitalize()), esc(tag_range(v_)), str(len(v_)), f'4×4 cedar, {ft(ft_["post_len"])} (buy {ft_["packs"]["4x4"]["stock_ft"]}\')', f'{ft(ft_["post_len"] - emb)} up, {ft(emb)} down', f'{M.FOOTING["holeDia"]:g}" dia × {ft(frost + M.FOOTING["gravelBelow"])}'] for k, v_ in kinds.items()]
    prow_c = [[r[0], r[1], r[2], r[3] + '<br>' + r[4], r[5]] for r in prow]
    bay_tbl = sec('Bay schedule', table(['Side', 'Length', 'Bays', 'Post spacing O.C.'], [[esc(sd['name']), ft(sd['L']), str(sum(r['bays'] for r in sd['runs'] if not r['gate'])) + (' + gate' if sd['gate'] else ''), esc(', '.join(f'{r["bays"]} @ {ft(r["oc"])}' for r in sd['runs'] if not r['gate']))] for sd in lay['sides']], ['18%', '18%', '20%', '44%']))
    post_tbl = sec('Post schedule', table(['Type', 'Tags', 'Qty', 'Post', 'Above / below grade', 'Hole, 6/F-100'], prow, ['11%', '22%', '7%', '26%', '18%', '16%']))
    top = plan_bottom + 56
    if exc:
        # 7: pergola beam layout plan, piece by piece from the takeoff (A2: long sides run through, the others hang)
        bs, bx0, by0, bW, bH = plan_fit(ring, 330, 260, 60, 60)
        box = View(40 + 30 + (300 - bW * bs) / 2 - bx0 * bs, top + 20 + bH * bs + by0 * bs, bs)
        bv = View(box.ox, box.oy, bs)
        bv.poly(ring, 'hair', col=LIGHT)
        for p in lay['posts']: bv.rect(p['xy'][0] - 1.75, p['xy'][1] - 1.75, 3.5, 3.5, 'light', fill=INK)
        FR.beam_plan(bv, lay)
        for sd in lay['sides']:
            b = sd.get('beamrun')
            if not b: continue
            (ax, ay), (ux, uy) = sd['a'], sd['u']; nx, ny = uy, -ux
            m = bv.P(ax + ux * sd['L'] / 2, ay + uy * sd['L'] / 2)
            ang = math.degrees(math.atan2(-uy, ux)); ang = ang - 180 if ang >= 90 - 1e-6 else ang + 180 if ang < -90 - 1e-6 else ang
            X, Y = m[0] + nx * 22, m[1] - ny * 22
            bv.add(f'<text x="{X:.1f}" y="{Y + 3:.1f}" font-family="{SANS}" font-size="7.5" font-weight="600" text-anchor="middle" fill="{INK}" transform="rotate({ang:.1f} {X:.1f} {Y:.1f})">{"RUNS THROUGH" if b["runThrough"] else "HUNG"}</text>')
        svg.append(bv.svg())
        plan7_title = top + 20 + bH * bs + 46
        svg.append(view_title(40, plan7_title, 340, 7, 'F-100', 'Pergola beam layout plan', lab(bv)))
        nb = sum(x['n'] for sd in lay['sides'] if sd.get('beamrun') for x in sd['beamrun']['bolts']); nh = sum(len(sd['beamrun']['hangers']) for sd in lay['sides'] if sd.get('beamrun'))
        beam_tbl = sec('Beam schedule, 7/F-100', table(['Side', 'Beam', 'Outside ply pieces', 'Inside ply pieces', 'Bolts', 'Tails'], beam_rows(lay), ['9%', '17%', '30%', '30%', '7%', '7%']) +
                       f'<div style="font-size: 9.5px; color: {GREY}">Ply joints on posts: heavy tick on 7 and the elevations. Hangers: red. {nb} through-bolts, {nh} hangers (8/F-104). Plies drawn spread apart to read at this scale.</div>')
        post_c = sec('Post schedule', table(['Type', 'Tags', 'Qty', 'Post, above / below grade', 'Hole'], prow_c, ['14%', '27%', '9%', '30%', '20%']))
        right = f'<div style="position: absolute; left: 400px; top: {top}px; width: 330px; font-family: {SANS}; color: {INK}; display: flex; flex-direction: column; gap: 12px">' + post_c + bay_tbl + '</div>'
        left = f'<div style="position: absolute; left: 40px; top: {max(plan7_title + 50, 1000):.0f}px; width: 690px; font-family: {SANS}; color: {INK}; display: flex; flex-direction: column; gap: 12px">' + beam_tbl + '</div>'
        sched = right + left
    else:
        sched = f'<div style="position: absolute; left: 40px; top: {top}px; width: 690px; font-family: {SANS}; color: {INK}; display: flex; flex-direction: column; gap: 14px">' + post_tbl + bay_tbl + '</div>'
    notes = [
        f'Bays split each run between corners and gate posts into equal spaces no wider than {ft(lay["max_bay"])} O.C. ({tier["sheet"]}).',
        f'Frost depth used: {frost}". {esc(g.get("frost_note", ""))}',
        f'Bottom of concrete at frost depth ({M.FOOTING["minDepth"]["value"]:g}" min) over {M.FOOTING["gravelBelow"]:g}" of gravel; post bottom {M.FOOTING["postIntoGravel"]:g}" into the gravel; concrete crowned 1 1/2". Detail 6 (same as ' + tier['sheet'] + ' detail 6).',
        'Elevations are drawn as seen from outside the garden, left to right.',
        f'Fence height and apron follow {UGA_LINK}.',
    ]
    if exc:
        notes.insert(3, 'Pergola beam: joints centred on posts and staggered face to face (elevations, beam schedule). Connections: 8/F-100 and 7, 8/F-104. ' + pc())
    html = sched + notes_col(1240, 40, 296, [general_notes('F-100'), ('Notes', numbered(notes))])
    return page('F-100 Fence layout', sheet_frame(''.join(svg), html, tb(g, 'F-100', 'Fence layout, posts', f'Fence · {tier["name"]} ({len(lay["posts"])} posts)')))


def sec(h, body):
    return f'<section style="display: flex; flex-direction: column; gap: 4px"><h3 style="margin: 0; font-size: 11.5px; font-weight: 600; letter-spacing: 0.08em; border-bottom: 1.4px solid {INK}; padding-bottom: 3px">{esc(h.upper())}</h3>{body}</section>'


def tag_range(tags):
    nums = sorted(int(t[1:]) for t in tags); out = []; i = 0
    while i < len(nums):
        j = i
        while j + 1 < len(nums) and nums[j + 1] == nums[j] + 1: j += 1
        out.append(f'P{nums[i]}' if i == j else f'P{nums[i]}–P{nums[j]}'); i = j + 1
    return ', '.join(out)


def dim_off(sd, px):
    """Dimension offset that lands outside the garden. dim() puts +off below / right of the line as drawn."""
    ux, uy = sd['u']
    if abs(uy) < 1e-9:   # horizontal side
        return px if ux > 0 else -px     # south side (runs east) -> below; north side (runs west) -> above
    return px if uy > 0 else -px         # east side (runs north) -> right; west side (runs south) -> left


def elev_side(svg, sd, ft_, x, gy, s, num, cut=False):
    """Developed elevation of one side, seen from outside: s runs left to right. Beam pieces, tails and the gate as the
    takeoff counted them (M5). Returns the view title's y."""
    import framing as FR
    emb = ft_['embed']; a0, a1, f1, f2, long_side, nt = sd['beam']; b = sd['beamrun']
    v = View(x + 40 + max(0, -a0) * s, gy, s)
    pts = [p['s'] for p in sd['posts'][:-1]] + [sd['L']]
    tags = [p['tag'] for p in sd['posts']]
    gstr = M.R['excellent']['wire']['gateStrands']['value']
    v.line(min(a0, 0) - 12, 0, max(a1, sd['L']) + 12, 0, 'heavy')
    for sa, sb in zip(pts, pts[1:]):
        gate = sd['gate'] and abs(sa - sd['gate'][0]) < 1e-6
        c0, c1 = sa + 1.75, sb - 1.75
        if gate:
            gt = M.gate(); hinge_s = (gt['hinge']['x'] - sd['a'][0]) * sd['u'][0] + (gt['hinge']['y'] - sd['a'][1]) * sd['u'][1]
            FR.gate_elev(v, x0=c0, mirror=abs(hinge_s - c0) > abs(hinge_s - c1), from_garden=False, full=False, wires=False, gc=c1 - c0)
            for z in gstr: v.line(sa, z, sb, z, 'hair')
        else:
            v.rect(c0, -1, c1 - c0, 9, 'med', fill=CEDAR)
            v.rect(c0, 8, c1 - c0, 50, 'med'); v.hatch(c0 + 1.5, 9.5, c1 - c0 - 3, 47, 'cd-panel', 'x')
            for z in M.R['excellent']['wireStrands']: v.line(sa, z, sb, z, 'hair')
    for p in pts:
        v.rect(p - 1.75, 0, 3.5, 108, 'med', fill='#fff'); v.rect(p - 1.75, -emb, 3.5, emb, 'light', dash='3 2')
    v.rect(a0, 100.75, a1 - a0, 7.25, 'med', fill=CEDAR)
    for (s0, s1) in f1[:-1]: v.line(s1, 100.75, s1, 108, 'heavy')
    for (s0, s1) in f2[:-1]:
        p = v.P(s1, 99); v.add(f'<path d="M{p[0]:.1f} {p[1]:.1f} l-3 5 h6 z" fill="{INK}"/>')
    for t in b['tailsAt']:
        v.rect(t - 0.75, 108, 1.5, 3.5, 'hair', fill=CEDAR)
    for p, tg in zip(pts, tags):
        v.text(p, 112, tg, 8, anchor='middle', weight=600, dy=-10)
    for sa, sb in zip(pts, pts[1:]): v.dim(sa, -emb, sb, -emb, 16, ft(sb - sa), size=8)
    if cut:   # 8/F-100: framing section cut through the beam at the second post
        FR.cut_line(v, pts[1], 60, 148, 8, 'F-100', look='left')
    svg.append(v.svg())
    ty = gy + emb * s + 40
    svg.append(view_title(x, ty, 450, num, 'F-100', f'{sd["name"]} side, from outside', lab(v)))
    return ty


# ============================================================ F-201

def sheet_F201(g, ft_):
    lay = ft_['lay']; tier = M.FENCE_TIERS[g['fence']['tier']]
    svg = [HATCH]
    # cut list table: tag, piece, length, qty
    cnt = {}
    for m, ps in ft_['pieces'].items():
        for tg, ln in ps: cnt[(tg, m, round(ln, 3))] = cnt.get((tg, m, round(ln, 3)), 0) + 1
    order = ['PS', 'K', 'R', 'V', 'CP', 'B', 'T', 'H', 'G1', 'G2', 'G3', 'SL', 'GP']
    def base(tg):
        for o in sorted(order, key=len, reverse=True):
            if tg.startswith(o) and (tg[len(o):].isdigit() or tg[len(o):] == ''): return o
        return tg
    keys = sorted(cnt, key=lambda k: (order.index(base(k[0])), k[0]))
    rows = [[f'<b>{esc(tg)}</b>', esc(M.PART_NAMES[base(tg)][0]), f'<b>{esc(ft(ln))}</b>', str(cnt[(tg, m, ln)]), esc(M.PART_NAMES[base(tg)][1])] for tg, m, ln in keys]
    cut_html = f'<div style="position: absolute; left: 40px; top: 40px; width: 700px; font-family: {SANS}; color: {INK}">' + sec('1 · Cut list, whole fence and gate', table(['Tag', 'Piece', 'Length', 'Qty', 'Where'], rows, ['8%', '30%', '13%', '7%', '42%'])) + '</div>'
    # beam layout diagram, under the table
    by = 120 + 17.5 * len(rows) + 40
    svg.append(f'<text x="40" y="{by:.0f}" font-family="{SANS}" font-size="11.5" font-weight="600" letter-spacing="0.08em" fill="{INK}">2 · BEAM PIECES BY SIDE</text><line x1="40" y1="{by + 5:.0f}" x2="740" y2="{by + 5:.0f}" stroke="{INK}" stroke-width="1.4"/>')
    longest = max(sd['L'] for sd in lay['sides']) + 24; k = 600 / longest; yy = by + 24
    blen = {}
    for m, ps in ft_['pieces'].items():
        for tg, ln in ps:
            if tg.startswith('B'): blen[round(ln, 3)] = tg
    for sd in lay['sides']:
        a0, a1, f1, f2, long_side, nt = sd['beam']
        svg.append(f'<text x="40" y="{yy + 10:.0f}" font-family="{SANS}" font-size="9.5" font-weight="600" fill="{INK}">{esc(sd["name"].upper())}</text>')
        X0 = 130 + 12 * k
        for pp in [p['s'] for p in sd['posts'][:-1]] + [sd['L']]:
            svg.append(f'<line x1="{X0 + pp * k:.1f}" y1="{yy - 4:.1f}" x2="{X0 + pp * k:.1f}" y2="{yy + 36:.1f}" stroke="{LIGHT}" stroke-width="0.8" stroke-dasharray="2 2"/>')
        for row, (face, ps) in enumerate((('out', f1), ('in', f2))):
            ry = yy + row * 18
            svg.append(f'<text x="96" y="{ry + 11:.0f}" font-family="{SANS}" font-size="8.5" fill="{GREY}">{face}</text>')
            for s0, s1 in ps:
                tg = blen.get(round(s1 - s0, 3), 'B')
                svg.append(f'<rect x="{X0 + s0 * k:.1f}" y="{ry}" width="{(s1 - s0) * k:.1f}" height="14" fill="{CEDAR}" stroke="{INK}" stroke-width="0.9"/>'
                           f'<text x="{X0 + (s0 + s1) / 2 * k:.1f}" y="{ry + 10.5:.1f}" font-family="{SANS}" font-size="8" text-anchor="middle" fill="{INK}">{esc(tg)} · {esc(ft(s1 - s0))}</text>')
        yy += 54
    svg.append(f'<text x="40" y="{yy:.0f}" font-family="{SANS}" font-size="9.5" fill="{GREY}">Dashed lines = post centres. Beam pieces measured end to end; short sides end 3 1/4" inside the corner post centres.</text>')
    # cutting diagrams
    cy = 50
    for m in ['4x4', '2x8', '2x4', '2x6', 'panel']:
        if m not in ft_['packs']: continue
        pk = ft_['packs'][m]
        nm = {'4x4': '4×4 cedar posts', '2x8': '2×8 cedar', '2x4': '2×4 cedar', '2x6': '2×6 PT sill', 'panel': 'Cattle panel, 16 ft × 50 in'}[m]
        d, hgt = cutdiag(790, cy, 420, pk, f'3 · {nm}'); svg.append(d); cy += hgt + 22
    # A2: 24 in hardware cloth, walked around the perimeter (gate included) roll by roll, laps at each splice
    rc = M.R['rabbitCloth']
    if g['fence']['tier'] in rc['tiers']:
        roll = rc['rollFt']['value'] * 12; lap = rc['spliceLapIn']['value']
        rolls = [[]]; left = roll
        for sd in lay['sides']:
            need = sd['L']
            while need > 1e-6:
                take = min(need, left); rolls[-1].append((sd['name'], take)); need -= take; left -= take
                if left <= 1e-6 and need > 1e-6: rolls.append([]); left = roll - lap
        svg.append(f'<text x="790" y="{cy + 10:.0f}" font-family="{SANS}" font-size="11.5" font-weight="600" letter-spacing="0.08em" fill="{INK}">3 · HARDWARE CLOTH, {rc["heightIn"]["value"]:g} IN × {rc["rollFt"]["value"]:g} FT</text>'
                   f'<text x="1210" y="{cy + 10:.0f}" font-family="{SANS}" font-size="9" text-anchor="end" fill="{GREY}">{len(rolls)} rolls · {lap:g}" laps</text>'
                   f'<line x1="790" y1="{cy + 15:.0f}" x2="1210" y2="{cy + 15:.0f}" stroke="{INK}" stroke-width="1.4"/>')
        kk = 376 / roll; yy2 = cy + 26
        for i, segs in enumerate(rolls):
            x = 834 + (lap * kk if i else 0)
            svg.append(f'<text x="790" y="{yy2 + 11:.0f}" font-family="{SANS}" font-size="9.5" font-weight="600" fill="{INK}">ROLL {i + 1}</text>'
                       f'<rect x="834" y="{yy2}" width="{roll * kk:.1f}" height="14" fill="url(#cd-hatch)" stroke="{INK}" stroke-width="0.9"/>')
            if i: svg.append(f'<rect x="834" y="{yy2}" width="{lap * kk:.1f}" height="14" fill="{RED}" fill-opacity="0.35" stroke="{INK}" stroke-width="0.6"/>')
            for nm, ln in segs:
                svg.append(f'<rect x="{x:.1f}" y="{yy2}" width="{ln * kk:.1f}" height="14" fill="{CEDAR}" stroke="{INK}" stroke-width="0.9"/>')
                lbl = f'{nm} · {ft(ln)}' if ln * kk > 70 else (nm[0] if ln * kk > 10 else '')
                if lbl: svg.append(f'<text x="{x + ln * kk / 2:.1f}" y="{yy2 + 10.5:.1f}" font-family="{SANS}" font-size="8" text-anchor="middle" fill="{INK}">{esc(lbl)}</text>')
                x += ln * kk
            yy2 += 24
        svg.append(f'<text x="790" y="{yy2 + 4:.0f}" font-family="{SANS}" font-size="9.5" fill="{GREY}">Covers the low {rc["heightIn"]["value"]:g}" of every bay and the gate, outside face, in order around</text>'
                   f'<text x="790" y="{yy2 + 17:.0f}" font-family="{SANS}" font-size="9.5" fill="{GREY}">the fence. Red = {lap:g}" lap onto the previous roll. Short pieces are lettered by side. (A2)</text>')
        cy = yy2 + 40
    svg.append(f'<text x="790" y="{cy:.0f}" font-family="{SANS}" font-size="9.5" fill="{GREY}">Diagrams to proportion, not to scale. Hatched = offcut. 1/8" kerf per cut.</text>')
    notes = [
        f'Members per {tier["sheet"]} (bays) and F-501 (gate). Lengths are from this garden\'s post spacing on F-100.',
        'Cut kickboards, rails and panels after the posts are set: measure each bay and trim to fit. Lengths here are for ordering. ' + pc(),
        'Gate brace G3 is listed long; cut it to fit the assembled frame.',
        f'Concrete: {ft_["bags_per_post"]} bags per post at {M.FOOTING["bagYieldCuFt"]["value"]:g} cu ft per 50 lb bag (bag label; check yours).',
    ]
    cut_html += f'<div style="position: absolute; left: 40px; top: 860px; width: 700px; font-family: {SANS}; font-size: 10.5px; line-height: 1.42; color: {INK}">' + sec(*general_notes('F-201')) + '</div>'
    html = cut_html + notes_col(1240, 40, 296, [
        ('Order', table(['Material', 'Stock', 'Qty', 'Footage'], order_rows(ft_['packs']), ['46%', '18%', '14%', '22%'])),
        ('Also order', table(['Item', 'Qty', 'Note'], [[esc(a), f'{q} {u}', esc(nt)] for a, q, u, nt in ft_['other']], ['40%', '20%', '40%'])),
        ('Notes', numbered(notes)),
    ])
    return page('F-201 Fence cut list', sheet_frame(''.join(svg), html, tb(g, 'F-201', 'Fence cut list', f'Fence · {tier["name"]} ({round(ft_["fence_lf"] / 12)} lin ft + gate)')))


def build(path, out):
    g = M.load(path)
    bt = M.BED_TIERS[g['bed']['tier']]
    bk = M.bed_takeoff(g); ft_ = M.fence_takeoff(g)
    os.makedirs(out, exist_ok=True)
    a, gg = sheet_A101(g, bt, ft_)
    files = {'CD-A-101': a, 'CD-B-201': sheet_B201(g, bt, bk), 'CD-F-100': sheet_F100(g, ft_, gg), 'CD-F-201': sheet_F201(g, ft_)}
    if g.get('drip'):
        import drip
        files['CD-D-101'] = drip.sheet(g, ft_, gg)
    for k, html in files.items():
        html = html.replace('url(#cd-panel)', 'url(#panel)')
        open(os.path.join(out, k + '.dc.html'), 'w').write(html)
    return g, bk, ft_, gg


if __name__ == '__main__':
    build(sys.argv[1], sys.argv[2])
    print('ok')
