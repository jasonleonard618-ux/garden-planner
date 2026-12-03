"""M5: Excellent pergola framing and the cedar gate, drawn the same way on every sheet that shows them.

A2 layout (Jason, 2026-12-01): the beams on the north and south sides run through past the corner; the east and west
beams hang between them on face-mount hangers. Every size comes from rules.json and every position (rafter tails,
through-bolts, hangers, ply joints) from the takeoff's beam runs. Nothing here works out a quantity.

  top_section()   enlarged section through the fence at a post: beam plies, bolts, rafter tail, deer-wire standoffs
  corner_plan()   hung beam at a corner, plan: run-through beam, face-mount hangers, bolts, tails
  beam_plan()     the garden's pergola beam layout plan (F-100), piece by piece from the takeoff
  gate_elev()     the Excellent cedar gate in elevation (F-501 detail 1, F-104 views 2 and 4, F-100 elevations)
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheets import *

EX = RULES['excellent']; BM = EX['beam']; WR = EX['wire']
TOP = RULES['fenceTiers']['excellent']['heightAboveGrade']          # 108: post tops, beam tops
PLY_T = RULES['lumber']['2x8']['t']; PLY_D = RULES['lumber']['2x8']['w']
T4 = RULES['lumber']['2x4']['t']; W4 = RULES['lumber']['2x4']['w']
POST = RULES['footing']['post']; HP = POST / 2
BOT = TOP - PLY_D                                                    # bottom of the beam
TAIL = EX['tailLen']; STRANDS = EX['wireStrands']; SO = WR['standoffIn']['value']
BOLT_Z = [TOP - z for z in BM['boltRowsFromTop']['value']]
CED = '#F6F1E8'
# Excellent gate, F-501 frame (inches; x from the hinge post's inner face, z from grade)
GC = RULES['site']['defaultGateClear']
GATE = dict(L=0.5, R=GC - 0.5, B=1.0, T=73.0, rail=W4, mid=25.0, hdr0=82.75, hdr1=90.0, latch=40.0, pull=(31.0, 37.0))


def bubble(x, y, n, sheet, r=13):
    """Detail reference bubble: number over sheet."""
    return (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="#fff" stroke="{INK}" stroke-width="1.1"/><line x1="{x - r:.1f}" y1="{y:.1f}" x2="{x + r:.1f}" y2="{y:.1f}" stroke="{INK}" stroke-width="0.8"/>'
            f'<text x="{x:.1f}" y="{y - 3:.1f}" font-family="{SANS}" font-size="9.5" font-weight="600" text-anchor="middle" fill="{INK}">{n}</text>'
            f'<text x="{x:.1f}" y="{y + 9.5:.1f}" font-family="{SANS}" font-size="7" text-anchor="middle" fill="{INK}">{esc(sheet)}</text>')


def cut_line(v, x, z0, z1, n, sheet, look='left'):
    """Section cut on an elevation: chain line through (x, z0..z1), bubble at the top with the viewing arrow."""
    a = v.P(x, z0); b = v.P(x, z1)
    v.add(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{INK}" stroke-width="0.9" stroke-dasharray="10 3 2 3"/>')
    d = -1 if look == 'left' else 1
    v.add(f'<path d="M{b[0]:.1f} {b[1] - 13:.1f} l{d * 22:.1f} 13 l{-d * 22:.1f} 13 z" fill="{INK}"/>')
    v.add(bubble(b[0], b[1], n, sheet))


def enlarge_ring(v, x, z, r_in, n, sheet, dx=40, dy=-30):
    """Dashed circle around the part of a view that is drawn larger elsewhere, tagged with that detail's bubble."""
    c = v.P(x, z); r = r_in * v.s
    v.add(f'<circle cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="{r:.1f}" fill="none" stroke="{INK}" stroke-width="0.8" stroke-dasharray="6 3"/>')
    ex, ey = c[0] + r * 0.72 * (1 if dx > 0 else -1), c[1] - r * 0.7
    v.add(f'<line x1="{ex:.1f}" y1="{ey:.1f}" x2="{c[0] + dx:.1f}" y2="{c[1] + dy:.1f}" stroke="{INK}" stroke-width="{LW["hair"]}"/>')
    v.add(bubble(c[0] + dx + (13 if dx > 0 else -13), c[1] + dy, n, sheet))


def _label(v, x, z, lines, lx, ly):
    """Leader from a model point to a text block at (lx, ly) px (F-100 style, no keynote squares)."""
    c = v.P(x, z)
    v.add(f'<circle cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="1.6" fill="{INK}"/><polyline points="{c[0]:.1f},{c[1]:.1f} {lx - 14:.1f},{ly:.1f} {lx - 3:.1f},{ly:.1f}" fill="none" stroke="{INK}" stroke-width="{LW["hair"]}"/>')
    for i, t in enumerate(lines):
        v.add(f'<text x="{lx:.1f}" y="{ly + 3 + i * 10:.1f}" font-family="{SANS}" font-size="7.6" fill="{INK}" letter-spacing="0.03em">{esc(t)}</text>')


def _bolt_side(v, z, x0, x1):
    """A through-bolt seen from the side: shank, washer and head at x0, washer and nut at x1."""
    v.line(x0 - 0.5, z, x1 + 0.7, z, 'heavy')
    v.rect(x0 - 0.18, z - 0.69, 0.18, 1.38, 'light', fill=INK); v.rect(x0 - 0.68, z - 0.38, 0.5, 0.76, 'light', fill=INK)
    v.rect(x1, z - 0.69, 0.18, 1.38, 'light', fill=INK); v.rect(x1 + 0.18, z - 0.42, 0.45, 0.84, 'light', fill=INK)


def _break_h(v, x0, x1, z):
    a = v.P(x0, z); b = v.P(x1, z); m = (a[0] + b[0]) / 2
    v.add(f'<path d="M{a[0] - 4:.1f} {a[1]:.1f} H{m - 5:.1f} l2 -6 l3 12 l2 -6 H{b[0] + 4:.1f}" fill="#fff" stroke="{INK}" stroke-width="0.8"/>')


def _break_v(v, x, z0, z1):
    a = v.P(x, z0); b = v.P(x, z1); m = (a[1] + b[1]) / 2
    v.add(f'<path d="M{a[0]:.1f} {a[1] + 4:.1f} V{m + 5:.1f} l-6 -2 l12 -3 l-6 -2 V{b[1] - 4:.1f}" fill="#fff" stroke="{INK}" stroke-width="0.8"/>')


# ------------------------------------------------------------------ enlarged section at the beam

def top_section(ox, oy_top, scale, mode='keys', lx=None, z0=60):
    """Section through the fence at a post, cut square to the fence line, top part only. Outside is to the left.
    (ox, oy_top) = px of the post centre at the top of the post. mode='keys': keynote squares (F-104);
    mode='text': leader labels in a column at lx px (F-100). Returns (svg, bottom px)."""
    v = View(ox, 0, scale); v.oy = oy_top + TOP * v.s
    # post with a break line below
    v.rect(-HP, z0, POST, TOP - z0, 'cut', fill='#fff'); _break_h(v, -HP - 1, HP + 1, z0)
    # panel frame top rail on the outside face (the panel frame sits below this view)
    top_rail = 8 + RULES['panel']['heightIn'] + T4
    if top_rail > z0:
        v.rect(-HP - T4, z0, T4, top_rail - z0, 'light', fill=CED)
    # beam plies, cut: one each face of the post, top flush with the post top
    for cx in (-HP - PLY_T / 2, HP + PLY_T / 2):
        c = v.P(cx, BOT + PLY_D / 2); v.add(endgrain(c[0], c[1], PLY_T * v.s, PLY_D * v.s))
    for z in BOLT_Z: _bolt_side(v, z, -HP - PLY_T, HP + PLY_T)
    # rafter tail on edge across the top of the beam, 24 in long, centred; two toe-screws
    v.rect(-TAIL / 2, TOP, TAIL, W4, 'med', fill=CED)
    for sx in (-1, 1):
        a = v.P(sx * (HP + PLY_T + 1.2), TOP + 1.1); b = v.P(sx * (HP + 0.8), TOP - 1.2)
        v.add(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{INK}" stroke-width="1.2"/>')
    # deer wires: offset brackets screwed into the outside face of the post, wire through the eye
    for z in [s for s in STRANDS if s > z0 + 2]:
        v.line(-HP, z, -HP - SO, z, 'heavy'); v.circle(-HP - SO, z, 0.55, 'med', fill='#fff')
        p = v.P(-HP - SO, z); v.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="1.7" fill="{INK}"/>')
    # dimensions: strand spacing and the clear gap under the beam (right side), standoff, tail
    zs = [s for s in STRANDS if s > z0 + 2] + [BOT, TOP]
    dx_, do = (TAIL / 2 + 2, 18) if mode == 'keys' else (-TAIL / 2 - 1, -14)
    for i, (za, zb) in enumerate(zip(zs, zs[1:])):
        lbl = fmt_ft(zb - za) + (' CLEAR' if zb == BOT and mode == 'keys' else '')
        v.dim(dx_, za, dx_, zb, do if mode == 'keys' or i % 2 == 0 else do - 14, lbl, size=8)
    top = [s for s in STRANDS if s > z0 + 2][-1]
    v.dim(-HP - SO, top - 3, -HP, top - 3, 12, fmt_ft(SO), size=8)
    v.dim(-TAIL / 2, TOP + W4, TAIL / 2, TOP + W4, -12, fmt_ft(TAIL) + ' TAIL', size=8)
    v.text(-TAIL / 2, z0 + 1, 'OUTSIDE', 8, col=GREY, weight=600, dy=-4)
    v.text(TAIL / 2, z0 + 1, 'GARDEN', 8, col=GREY, weight=600, anchor='end', dy=-4)
    mid = STRANDS[1] if STRANDS[1] > z0 + 2 else top
    if mode == 'keys':
        v.key(0, (z0 + BOT) / 2 + 4, 1, 34, 0)
        v.key(-HP - PLY_T / 2, BOT + 1.2, 10, -60, 6)
        v.key(HP + PLY_T + 0.6, BOLT_Z[1], 32, 40, 34)
        v.key(TAIL / 2 - 3, TOP + W4 / 2, 11, 10, -34)
        v.key(-HP - SO / 2, mid, 33, -30, 30)
        v.key(-HP - SO, top, 8, -34, -16)
    else:
        lx = lx if lx is not None else ox + 120
        L = [((HP, z0 + 8), ['4×4 CEDAR POST']),
             ((-HP - SO / 2, mid), [f'{fmt_ft(SO)} OFFSET BRACKET AND', 'DEER WIRE, SEE F-104']),
             ((HP + PLY_T / 2, BOT + 1.0), ['DOUBLED 2×8 CEDAR BEAM,', 'A PLY EACH FACE']),
             ((HP + PLY_T + 0.7, BOLT_Z[0]), ['(2) 1/2" × 8" HDG', 'THROUGH-BOLTS']),
             ((TAIL / 2 - 3, TOP + W4 / 2), ['2×4 CEDAR RAFTER TAIL,', '(2) 3" SCREWS'])]
        prev = -1e9
        for (m, lines) in sorted(L, key=lambda q: v.P(*q[0])[1]):
            y = max(v.P(*m)[1], prev + 24); prev = y
            _label(v, m[0], m[1], lines, lx, y)
    return v.svg(), v.P(0, z0)[1]


# ------------------------------------------------------------------ hung beam at a corner, plan

def corner_plan(ox, oy, scale, ext=34):
    """Plan at a corner post: the run-through beam (horizontal on the sheet) passes the corner, the hung beam
    (vertical) ends on face-mount hangers against the run-through beam's inside ply. Garden is up and to the right."""
    v = View(ox, oy, scale)
    rp = EX['runThroughPast']; hi = EX['hangInset']; tc = BM['tailCornerClearIn']['value']; oc = EX['tailOC']
    # beams cut in plan; the tails sit on top of them, above the cut, so they are dashed
    for y0 in (-HP - PLY_T, HP):
        v.rect(-rp, y0, rp + ext, PLY_T, 'med', fill=CED)
    for x0 in (-HP - PLY_T, HP):
        v.rect(x0, hi, PLY_T, ext - hi, 'med', fill=CED)
    v.rect(-HP, -HP, POST, POST, 'cut', fill='#fff')
    a = v.P(-HP, -HP); b = v.P(HP, HP)
    v.add(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{INK}" stroke-width="0.5"/><line x1="{a[0]:.1f}" y1="{b[1]:.1f}" x2="{b[0]:.1f}" y2="{a[1]:.1f}" stroke="{INK}" stroke-width="0.5"/>')
    # face-mount hangers: seat around each hung ply end, flanges on the carrying ply's face
    for x0 in (-HP - PLY_T, HP):
        v.poly([(x0 - 1.1, hi + 0.12), (x0 - 0.12, hi + 0.12), (x0 - 0.12, hi + 2.6), (x0 + PLY_T + 0.12, hi + 2.6), (x0 + PLY_T + 0.12, hi + 0.12), (x0 + PLY_T + 1.1, hi + 0.12)], 'heavy', closed=False)
    # through-bolts at the corner post (both rows line up in plan)
    _bolt_side_plan(v, 0, -HP - PLY_T, HP + PLY_T)
    # rafter tails: run-through side from its end at the beam's 12 in run past; hung side clear of those tails
    for x in [-rp + i * oc for i in range(int((rp + ext) // oc) + 1) if -rp + i * oc <= ext - 1]:
        v.rect(x - T4 / 2, -TAIL / 2, T4, TAIL, 'light', fill='none', dash='4 2')
    for y in [tc + i * oc for i in range(4) if tc + i * oc <= ext - 1]:
        v.rect(-TAIL / 2, y - T4 / 2, TAIL, T4, 'light', fill='none', dash='4 2')
    _break_v(v, ext, -TAIL / 2 - 2, TAIL / 2 + 2); _break_h(v, -TAIL / 2 - 2, TAIL / 2 + 2, ext)
    v.dim(-rp, -TAIL / 2, 0, -TAIL / 2, 16, fmt_ft(rp), size=8)
    v.dim(-TAIL / 2, 0, -TAIL / 2, hi, -16, fmt_ft(hi), size=8)
    v.dim(-TAIL / 2 - 0.01, 0, -TAIL / 2 - 0.01, tc, -40, fmt_ft(tc) + ' TO 1ST TAIL', size=8)
    v.text(ext - 2, ext - 4, 'GARDEN', 8, col=GREY, weight=600, anchor='end')
    v.text(-rp, -TAIL / 2 - 3, 'OUTSIDE', 8, col=GREY, weight=600, dy=26)
    v.key(ext - 8, -HP - PLY_T / 2, 10, 24, 34)
    v.key(HP + PLY_T + 0.8, hi + 1.5, 31, 54, -6)
    v.key(0, HP + PLY_T + 0.6, 32, 46, 30)
    v.key(-TAIL / 2 + 3, tc, 11, -30, -34)
    v.key(HP + PLY_T / 2, ext - 6, 10, 40, 0)
    return v.svg(), v


def _bolt_side_plan(v, x, y0, y1):
    v.line(x, y0 - 0.5, x, y1 + 0.7, 'heavy')
    v.rect(x - 0.69, y0 - 0.18, 1.38, 0.18, 'light', fill=INK); v.rect(x - 0.38, y0 - 0.68, 0.76, 0.5, 'light', fill=INK)
    v.rect(x - 0.69, y1, 1.38, 0.18, 'light', fill=INK); v.rect(x - 0.42, y1 + 0.18, 0.84, 0.45, 'light', fill=INK)


# ------------------------------------------------------------------ the garden's beam layout plan (F-100)

def beam_plan(v, lay, tags=True):
    """Pergola beam layout for one garden, in plan at View v: every ply piece, joint, hanger and through-bolt
    column from the takeoff's beam runs. Plies are drawn 2.5x their offset so they read at small scale."""
    out_txt = []
    for sd in lay['sides']:
        b = sd.get('beamrun')
        if not b: continue
        (ax, ay), (ux, uy) = sd['a'], sd['u']; nx, ny = uy, -ux          # outward normal (counter-clockwise outline)
        P = lambda s, o: (ax + ux * s + nx * o, ay + uy * s + ny * o)
        off = HP + PLY_T / 2
        k = 3.0   # exaggeration of the ply offset, drawing only
        for face, o in (('outside', off * k), ('inside', -off * k)):
            for (s0, s1) in b['faces'][face]:
                p0, p1 = P(s0 + 0.6, o), P(s1 - 0.6, o)
                v.line(*p0, *p1, 'heavy' if b['runThrough'] else 'med')
            for (s0, s1) in b['faces'][face][:-1]:
                q0, q1 = P(s1, o - 3), P(s1, o + 3)
                v.line(*q0, *q1, 'med')
        for h in b['hangers']:
            o = off * k * (1 if h['face'] == 'outside' else -1)
            d = 1 if h['s'] < sd['L'] / 2 else -1
            c = P(h['s'], o); w = v.P(*c)
            v.add(f'<path d="M{w[0]:.1f} {w[1]:.1f} m-3 -3 h6 v6 h-6 z" fill="{RED}" stroke="none" transform="rotate(0)"/>')
        for bt in b['bolts']:
            c0, c1 = P(bt['s'], off * k + 4), P(bt['s'], -off * k - 4)
            v.line(*c0, *c1, 'hair')
    return out_txt


# ------------------------------------------------------------------ Excellent cedar gate, elevation

def gate_elev(v, x0=0.0, mirror=False, from_garden=True, full=True, wires=True, gc=None):
    """F-501 gate frame drawn into View v. x0 = inner face of the hinge-side post; mirror=True puts the hinge on the right.
    full=False drops the hardware close-ups (small-scale elevations). Seen from outside, the hinges (garden face) are hidden.
    Returns dict of model points for keynotes."""
    G = GATE; gc = gc or GC
    G = dict(G, R=gc - 0.5)
    X = (lambda x: x0 + gc - x) if mirror else (lambda x: x0 + x)
    def R_(x, z, w, h, *a, **k):
        xa, xb = sorted((X(x), X(x + w))); v.rect(xa, z, xb - xa, h, *a, **k)
    def Pl(pts, *a, **k): v.poly([(X(x), z) for x, z in pts], *a, **k)
    L, R, B, T, r = G['L'], G['R'], G['B'], G['T'], G['rail']
    mid0 = G['mid'] - r / 2
    # infill: cattle panel, hardware cloth over the lower 24 in (A2)
    cloth = RULES['rabbitCloth']['heightIn']['value']
    xa, xb = sorted((X(L + r), X(R - r)))
    v.hatch(xa, B + r, xb - xa, T - B - 2 * r, 'panel', 'x')
    v.hatch(xa, B + r, xb - xa, min(cloth, T - B) - r, 'mesh', 'x')
    # frame: stiles, three rails, the brace in the upper bay (hinge side low, latch side high), cedar
    R_(L, B, r, T - B, 'med', fill=CED); R_(R - r, B, r, T - B, 'med', fill=CED)
    R_(L + r, B, R - L - 2 * r, r, 'med', fill=CED); R_(L + r, T - r, R - L - 2 * r, r, 'med', fill=CED)
    R_(L + r, mid0, R - L - 2 * r, r, 'med', fill=CED)
    Pl([(L + r, mid0 + r), (L + r, mid0 + r + 3.75), (R - r, T - r), (R - r, T - r - 3.75)], 'med', fill=CED)
    # anti-sag cable HW-4: top hinge corner to bottom latch corner, with the turnbuckle
    v.line(X(L + 2), T - 2, X(R - 2), B + 2, 'light', col=RED, dash='4 2')
    # header (doubled 2x8) and sill
    R_(-POST, G['hdr0'], gc + 2 * POST, G['hdr1'] - G['hdr0'], 'med', fill=CED)
    R_(-0.25, -1.5, gc + 0.5, 1.5, 'med', fill='#E9E2D3')
    # hinges (garden face): solid seen from the garden, hidden (dashed) from outside
    for zc in (T - r / 2, G['mid'], B + r / 2):
        pts = [(-2.8, zc - 1.5), (0.6, zc - 1.5), (0.6, zc - 0.75), (12.5, zc - 0.4), (12.5, zc + 0.4), (0.6, zc + 0.75), (0.6, zc + 1.5), (-2.8, zc + 1.5)]
        if from_garden: Pl(pts, 'med', fill=INK)
        else: Pl(pts, 'hair', dash='2 2')
    # latch bar at 40 in and the pull 6 in below it on the latch stile (HW-2, HW-3; same place on F-501 detail 4)
    if full:
        R_(gc - 6, G['latch'] - 0.5, 8.5, 1, 'med', fill=INK); R_(gc + 1, G['latch'] - 2, 2, 3.5, 'med', fill='#fff')
    pc_ = R - r / 2
    R_(pc_ - 0.5, G['pull'][0], 1, G['pull'][1] - G['pull'][0], 'med', fill=INK)
    if wires:
        for z in WR['gateStrands']['value']: v.line(X(0), z, X(gc), z, 'light')
    return dict(X=X, brace=((L + r + R - r) / 2, (mid0 + r + T - r) / 2 + 1), cable=(L + (R - L) * 0.3, T - 2 - (T - B - 4) * 0.3),
                pull=(pc_, sum(G['pull']) / 2), header=(gc / 2, (G['hdr0'] + G['hdr1']) / 2), latch=(gc - 2, G['latch']),
                hinge=(6, T - r / 2), mid=(gc * 0.3, G['mid']), cloth=(gc * 0.7, 12), sill=(gc / 2, -0.75))
