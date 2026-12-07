"""F-104 Fence, Excellent (standard sheet), redrawn in M5 with the A2 pergola framing details and the 12/2 redlines:
framing plan at the corner and gate, elevation whose gate matches F-501, enlarged 1 1/2" section at the beam (3 → 7),
typical bay matching the elevation, hung-beam corner plan, deer wires spelled out. Sizes from rules.json."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheets import *
import framing as FR
from framing import TOP, BOT, PLY_T, PLY_D, POST, HP, CED, STRANDS, SO, TAIL, GC, GATE

UGA = src('<a href="https://extension.uga.edu/publications/detail.html?number=C1027-9">UGA Extension C1027-9</a>')
NO = 'F-104'
EXC = RULES['fenceTiers']['excellent']; BAY = EXC['maxBayOC']; APRON = EXC['apronIn']
PANEL = RULES['panel']['heightIn']; KICK = RULES['lumber']['2x8']['w']; T4 = RULES['lumber']['2x4']['t']; W4 = RULES['lumber']['2x4']['w']
CLOTH = RULES['rabbitCloth']['heightIn']['value']
MR_TOP = RULES['rabbitCloth']['midRailTopIn']['value']; BT_T, BT_W = RULES['lumber']['1x2']['t'], RULES['lumber']['1x2']['w']   # M7c 12/7: mid-rail + cloth batten
OC = RULES['excellent']['tailOC']
GATE_STRANDS = RULES['excellent']['wire']['gateStrands']['value']


def tails_even(a, b):
    """Generic sheet: tails evenly spaced between a and b, 16 in O.C. max (same rule as the takeoff)."""
    import math
    n = math.ceil((b - a) / OC - 1e-9) + 1
    return [a + (b - a) * i / (n - 1) for i in range(n)]


def bay_elev(v, xs, gate_i=None, wire_dots=True):
    """Bays between posts at xs (gate between xs[gate_i] and xs[gate_i+1]): kickboard, panel frame, strands, cloth."""
    for i, (a, b) in enumerate(zip(xs, xs[1:])):
        c0, c1 = a + HP, b - HP
        if i == gate_i:
            continue
        v.rect(c0, -1, c1 - c0, KICK, 'med', fill=CED)
        v.rect(c0, KICK - 1, c1 - c0, PANEL + T4, 'med'); v.hatch(c0 + 1.5, KICK + 0.5, c1 - c0 - 3, PANEL - 1, 'panel', 'x')
        v.line(c0, KICK - 1 + PANEL + T4 - T4, c1, KICK - 1 + PANEL + T4 - T4, 'light')
        v.rect(c0 + T4, MR_TOP - W4, c1 - c0 - 2 * T4, W4, 'light', fill=CED)                     # mid-rail behind the cloth top
        v.rect(c0 + T4, CLOTH - BT_W / 2, c1 - c0 - 2 * T4, BT_W, 'med', fill=CED)                 # 1x2 batten over the cloth edge
        for z in STRANDS: v.line(a, z, b, z, 'light')
    if wire_dots:
        for x in xs:
            for z in STRANDS:
                p = v.P(x - HP - 0.4, z); v.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="1.5" fill="{INK}"/>')


def plan_view(svg):
    """1: partial framing plan, corner and gate (3/8"). South side along x (run-through beam), west side along y (hung)."""
    v = View(150, 430, 1.6)
    ext = 30; run_x = [0, BAY, 2 * BAY, 2 * BAY + GC + POST]; run_y = [0, BAY, 2 * BAY]
    v.rect(0, 0, run_x[-1] + ext, run_y[-1] + ext, 'hair', fill='#F2F7F3', col='#F2F7F3')
    v.line(0, 0, run_x[-2] + HP, 0, 'heavy'); v.line(0, 0, 0, run_y[-1], 'heavy')
    v.line(run_x[-1] - HP, 0, run_x[-1] + ext, 0, 'heavy'); v.line(run_x[-1] + ext, 0, run_x[-1] + ext + 20, 0, 'light', dash='8 5')
    v.line(0, run_y[-1], 0, run_y[-1] + ext, 'light', dash='8 5')
    v.line(-APRON, -APRON, run_x[-1] + ext, -APRON, 'light', col=RED, dash='5 3'); v.line(-APRON, -APRON, -APRON, run_y[-1] + ext, 'light', col=RED, dash='5 3')
    rp = RULES['excellent']['runThroughPast']; hi = RULES['excellent']['hangInset']; tc = RULES['excellent']['beam']['tailCornerClearIn']['value']
    # beams: run-through (south) passes the corner; hung (west) ends on hangers 3 1/4" off the corner post centre
    for o in (-HP - PLY_T, HP): v.rect(-rp, o, run_x[-1] + ext + rp, PLY_T, 'light', fill=CED)
    for o in (-HP - PLY_T, HP): v.rect(o, hi, PLY_T, run_y[-1] + ext - hi, 'light', fill=CED)
    for x in tails_even(-rp, run_x[-1] + ext - 6): v.rect(x - 0.75, -TAIL / 2, 1.5, TAIL, 'hair', dash='3 2')   # above the cut: dashed
    for y in tails_even(tc, run_y[-1] + ext - 6): v.rect(-TAIL / 2, y - 0.75, TAIL, 1.5, 'hair', dash='3 2')
    for x in run_x: v.rect(x - HP, -HP, POST, POST, 'med', fill=INK)
    for y in run_y[1:]: v.rect(-HP, y - HP, POST, POST, 'med', fill=INK)
    # hangers at the hung beam's end
    for o in (-HP - PLY_T, HP):
        a = v.P(o - 0.6, hi); v.add(f'<rect x="{a[0]:.1f}" y="{a[1] - 4:.1f}" width="{(PLY_T + 1.2) * v.s:.1f}" height="4" fill="{RED}"/>')
    # gate, in-swing, hinge on the corner side
    g0, g1 = run_x[2] + HP, run_x[3] - HP
    a = v.P(g0 + 0.5, 0); b = v.P(g0 + 0.5, GC - 1); c = v.P(g1 - 0.5, 0)
    v.add(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{INK}" stroke-width="1.2"/><path d="M{b[0]:.1f} {b[1]:.1f} A {(GC - 1) * v.s:.1f} {(GC - 1) * v.s:.1f} 0 0 1 {c[0]:.1f} {c[1]:.1f}" fill="none" stroke="{INK}" stroke-width="0.6" stroke-dasharray="4 3"/>')
    v.dim(0, 0, BAY, 0, 46, fmt_ft(BAY) + ' O.C. MAX'); v.dim(BAY, 0, 2 * BAY, 0, 46, fmt_ft(BAY) + ' O.C. MAX'); v.dim(g0, 0, g1, 0, 46, fmt_ft(GC) + ' CLR')
    v.dim(0, 0, 0, BAY, -46, fmt_ft(BAY) + ' O.C. MAX')
    v.key(BAY * 1.5, 0, 1, 0, -70); v.key(-APRON, BAY * 1.6, 3, -40, 0); v.key(g0 + 24, 28, 6, 40, -50)
    v.key(BAY * 0.4, HP + PLY_T, 10, 0, -96); v.key(-HP - PLY_T, BAY * 1.2, 10, -40, 0)
    v.key(BAY * 1.0, TAIL / 2 - 1, 11, 0, -54); v.key(HP + PLY_T, hi + 0.5, 31, 70, -6)
    FR.enlarge_box(v, -HP - PLY_T - 14, -HP - PLY_T - 6, HP + PLY_T + 16, hi + 18, 8, NO, dx=-58, dy=58)
    svg.append(f'<text x="{v.P(150, 150)[0]:.1f}" y="{v.P(150, 150)[1]:.1f}" font-family="{SANS}" font-size="11" fill="{GREY}" letter-spacing="0.08em">GARDEN</text>')
    svg.append(north(452, 74))
    svg.append(v.svg()); svg.append(view_title(40, 520, 430, 1, NO, 'Partial framing plan, corner and gate', lab(v)))


def elevation(svg, emb):
    """2: elevation, typical bays and gate, seen from outside (3/8"). The gate is F-501's, hinges on the garden face."""
    s = std(1.5625)
    v = View(548, 0, s); v.oy = 470 - (emb + 6) * v.s
    xs = [0, BAY, 2 * BAY, 2 * BAY + GC + POST]
    v.hatch(-14, -emb - 6, xs[-1] + 28, emb + 6, 'earth', 'x'); v.line(-14, 0, xs[-1] + 14, 0, 'heavy')
    bay_elev(v, xs, gate_i=2)
    for x in xs: v.rect(x - HP, -emb, POST, TOP + emb, 'med', fill='#fff')
    FR.gate_elev(v, x0=xs[2] + HP, from_garden=False, full=False)
    v.line(-12, CLOTH, xs[-1] + 12, CLOTH, 'med', col=RED, dash='6 3')
    v.rect(-12, BOT, xs[-1] + 24, PLY_D, 'med', fill=CED)
    for x in tails_even(-12, xs[-1] + 12): v.rect(x - 0.75, TOP, 1.5, W4, 'hair', fill=CED)
    v.dim(0, -emb, BAY, -emb, 18, fmt_ft(BAY) + ' O.C.'); v.dim(BAY, -emb, 2 * BAY, -emb, 18, fmt_ft(BAY) + ' O.C.'); v.dim(2 * BAY + HP, -emb, xs[-1] - HP, -emb, 18, fmt_ft(GC) + ' CLR')
    v.dim(xs[-1] + 6, 0, xs[-1] + 6, TOP, 22, fmt_ft(TOP) + ' POST'); v.dim(xs[-1] + 6, 0, xs[-1] + 6, CLOTH, 46, fmt_ft(CLOTH) + ' CLOTH')
    v.dim(-HP, 0, -HP, -emb, -22, fmt_ft(emb))
    FR.cut_line(v, BAY, 58, 122, 7, NO)
    v.key(BAY * 0.3, 40, 4, -70, -30); v.key(BAY * 0.5, 3, 5, -60, 30); v.key(BAY * 0.2, CLOTH, 30, -60, 0)
    v.key(BAY * 0.25, BOT + 3, 10, 0, -(126 - BOT) * v.s); v.key(BAY * 1.4, TOP + 2, 11, 0, -(124 - TOP) * v.s)
    v.key(BAY * 1.75, 80, 8, 0, -(124 - 80) * v.s); v.key(2 * BAY + HP + GC / 2, 50, 6, 30, -(124 - 50) * v.s)
    svg.append(v.svg()); svg.append(view_title(500, 520, 430, 2, NO, 'Elevation, typical bays and gate, from outside', lab(v)))


COL_X = 1118       # post centre of the stacked column: 7 above 6, same scale, post on one line (redline 2026-12-03)
COL_S = 4.1667     # 1" = 1'-0"


def enlarged(svg):
    """7: enlarged section at the beam (part of section 3), 1" = 1'-0", directly above footing 6 at the same scale."""
    z0 = 60
    s_svg, _ = FR.top_section(COL_X, 520 - 50 - (TOP - z0) * COL_S, COL_S, mode='keys', z0=z0)
    svg.append(s_svg); svg.append(view_title(COL_X - 168, 520, 280, 7, NO, 'Section at beam, enlarged', lab(View(0, 0, COL_S))))


def section(svg, emb, BG):
    """3: section through the fence (1/2"), with the enlargement ring for 7."""
    sx = View(160, BG, 2.0833)
    sx.hatch(-34, -emb - 12, 64, emb + 12, 'earth', 'x'); sx.line(-34, 0, 30, 0, 'heavy')
    footing(sx, 0, crown=False)
    sx.rect(-HP, -emb, POST, TOP + emb, 'cut', fill='#fff')
    mx = -HP - 0.4
    sx.rect(-HP - T4, KICK, T4, PANEL, 'med', fill='#fff'); sx.rect(-HP - T4, 0, T4, KICK, 'med', fill=CED)
    for z in STRANDS:
        sx.line(-HP, z, -HP - SO, z, 'med'); p = sx.P(-HP - SO, z); sx.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="2" fill="{INK}"/>')
    sx.line(mx - 1.9, 0, mx - 1.9, CLOTH, 'heavy', col=RED)
    sx.rect(-HP - T4, MR_TOP - W4, T4, W4, 'cut', fill=CED)                                          # mid-rail, cut
    sx.rect(mx - 1.9 - BT_T, CLOTH - BT_W / 2, BT_T, BT_W, 'cut', fill=CED)                          # batten, cut
    for cx in (-HP - PLY_T / 2, HP + PLY_T / 2): c = sx.P(cx, BOT + PLY_D / 2); sx.add(endgrain(c[0], c[1], PLY_T * sx.s, PLY_D * sx.s))
    sx.rect(-TAIL / 2, TOP, TAIL, W4, 'med', fill=CED)
    sx.line(mx, 0.3, mx - APRON, 0.3, 'heavy', col=RED)
    for x in (mx - APRON * 0.4, mx - APRON + 1):
        p = sx.P(x, 0.3); sx.add(f'<path d="M{p[0] - 4:.1f} {p[1] + 6:.1f} V{p[1] - 1:.1f} H{p[0] + 4:.1f} V{p[1] + 6:.1f}" fill="none" stroke="{INK}" stroke-width="1"/>')
    sx.text(-33, -emb - 10, 'OUTSIDE', 9, col=GREY, weight=600, dy=14); sx.text(29, -emb - 10, 'GARDEN', 9, col=GREY, weight=600, anchor='end', dy=14)
    sx.dim(14, 0, 14, 96, 30, "8'-0\""); sx.dim(14, -emb, 14, 0, 30, fmt_ft(emb) + ' MIN')
    sx.dim(mx - APRON, 0, mx, 0, -22, fmt_ft(APRON))
    FR.enlarge_box(sx, -TAIL / 2 - 1, 57, TAIL / 2 + 1, TOP + W4 + 2, 7, NO, dx=40, dy=-16)
    sx.key(mx - APRON * 0.5, 0.3, 3, -36, 46); sx.key(mx - 2.5, 40, 4, -60, 0); sx.key(-HP - T4 / 2, 4, 5, -50, -20)
    sx.key(mx - 1.9, CLOTH * 0.7, 30, -46, -20); sx.key(0, 30, 1, 40, -10)
    sx.key(mx - 1.9 - BT_T, CLOTH, 35, -40, -22); sx.key(-HP - T4 / 2, MR_TOP - W4 / 2, 36, 56, 22)
    svg.append(sx.svg()); svg.append(view_title(40, 1110, 240, 3, NO, 'Section through fence', lab(sx)))


def gate_view(svg, emb, gvb, BG):
    """4: gate elevation seen from the garden (1/2"), the same gate as F-501 detail 1."""
    v = View(350, BG, 2.0833)
    v.hatch(-12, -gvb - 3, GC + 24, gvb + 3, 'earth', 'x'); v.line(-12, 0, GC + 12, 0, 'heavy')
    for x0 in (-POST, GC):
        footing(v, x0 + HP); v.rect(x0, -emb, POST, TOP + emb, 'med', fill='#fff')
    v.rect(-10, BOT, GC + 20, PLY_D, 'med', fill=CED)
    for x in (-6, 10, 26, 42, 58): v.rect(x - 0.75, TOP, 1.5, W4, 'hair', fill=CED)
    m = FR.gate_elev(v, x0=0, from_garden=True, full=True)
    v.dim(0, TOP + W4 + 2, GC, TOP + W4 + 2, -10, fmt_ft(GC) + ' CLEAR', size=8.5)
    v.dim(GC + POST, GATE['B'], GC + POST, GATE['T'], 22, fmt_ft(GATE['T'] - GATE['B']), size=8.5)
    # F-501 references (redline 2026-12-03): dotted radius-corner boxes around the parts drawn larger there, and a
    # proper plan cut for 2/F-501; the whole view is 1/F-501 (named in the title).
    T_, r_ = GATE['T'], GATE['rail']
    FR.enlarge_box(v, -POST - 1.5, T_ - r_ / 2 - 4, 14, T_ - r_ / 2 + 4, 3, 'F-501', dx=-34, dy=-2)
    FR.enlarge_box(v, -POST - 1.5, GATE['hdr0'] - 1.5, 9, GATE['hdr1'] + 1.5, 6, 'F-501', dx=-34, dy=-16)
    FR.enlarge_box(v, GC - 8, GATE['latch'] - 4, GC + POST + 1.5, GATE['latch'] + 4, 4, 'F-501', dx=34, dy=44)
    FR.enlarge_box(v, -1.5, -3.5, GC + 1.5, 2, 5, 'F-501', dx=44, dy=36)
    a2 = v.P(-POST - 8, 47); b2 = v.P(GC + POST + 21, 47)
    v.add(section_cut(a2[0], a2[1], b2[0], b2[1], 2, 'F-501', look=(0, 1)))
    svg.append(v.svg()); svg.append(view_title(297, 1110, 200, 4, NO, 'Gate, 1/F-501', lab(v)))


def typical_bay(svg, BG):
    """5: typical bay (1/2"), the same parts as elevation 2: kickboard, panel frame, strands on brackets, cloth, beam, tails."""
    d = View(560, BG, 2.0833)
    d.hatch(-8, -6, BAY + 16, 6, 'earth', 'x'); d.line(-8, 0, BAY + 8, 0, 'heavy')
    for x in (0, BAY): d.rect(x - HP, -6, POST, TOP + 6, 'med', fill='#fff')
    bay_elev(d, [0, BAY])
    d.line(HP, CLOTH, BAY - HP, CLOTH, 'med', col=RED, dash='6 3')
    d.rect(-8, BOT, BAY + 16, PLY_D, 'med', fill=CED)
    for x in tails_even(-8, BAY + 8): d.rect(x - 0.75, TOP, 1.5, W4, 'hair', fill=CED)
    # in-line strainer on one strand (one per strand per run)
    p = d.P(BAY * 0.62, STRANDS[0]); d.add(f'<rect x="{p[0] - 7:.1f}" y="{p[1] - 3:.1f}" width="14" height="6" rx="2" fill="#fff" stroke="{INK}" stroke-width="1"/>')
    d.dim(0, -6, BAY, -6, 18, fmt_ft(BAY) + ' O.C.', size=8.5)
    d.dim(BAY + 8, 0, BAY + 8, KICK - 1 + PANEL + T4, 20, fmt_ft(KICK - 1 + PANEL + T4), size=8.5)
    d.key(BAY / 2, 3, 5, 66, 10); d.key(BAY / 2, 34, 4, 50, -30); d.key(BAY * 0.3, KICK - 1 + PANEL + T4 / 2, 16, -44, -30)
    d.key(BAY * 0.3, STRANDS[2], 8, -40, -24); d.key(BAY * 0.62 + 2.5, STRANDS[0], 34, 52, -10); d.key(BAY * 0.75, CLOTH, 30, 40, 22)
    d.key(-HP, STRANDS[1], 33, -34, 0); d.key(BAY * 0.5, BOT + 3, 10, 0, -(TOP + 12 - BOT) * d.s - 10)
    d.key(BAY * 0.15, CLOTH, 35, -40, 26)
    svg.append(d.svg()); svg.append(view_title(514, 1110, 240, 5, NO, 'Typical bay', lab(d)))


def footing_view(svg, BG):
    """6: post footing, 1" = 1'-0", under 7 with the post on the same vertical line; title on the bottom row's line."""
    F = RULES['footing']; D = frost_depth(); r = F['holeDia'] / 2; bl = F['bellIn']['value']; gv = F['gravelBelow']; pig = F['postIntoGravel']
    gy = 1110 - 44 - (D + gv + 4) * COL_S
    q = View(COL_X, gy, COL_S)
    q.hatch(-20, -D - gv - 4, 40, D + gv + 4, 'earth', 'x'); q.line(-20, 0, 20, 0, 'heavy')
    footing(q, 0, depth=D)
    q.rect(-HP, -D - pig, POST, D + pig + 14, 'cut', fill='#fff'); FR._break_h(q, -HP - 1, HP + 1, 14)
    q.dim(-r, -D - gv, r, -D - gv, 22, f'{F["holeDia"]:g}" DIA', size=8.5)
    q.dim(r + bl + 3, 0, r + bl + 3, -D, 24, fmt_ft(D) + (' MIN' if D <= F['minDepth']['value'] else ''), size=8.5)
    q.dim(r + bl + 3, -D, r + bl + 3, -D - gv, 24, f'{gv:g}"', size=8.5)
    q.dim(r + bl, -D + F['bellHeightIn']['value'], r + bl, -D, 48, 'BELL', size=8)
    q.key(0, 10, 17, -44, -10); q.key(-3, -D / 2, 18, -44, 0); q.key(-3, -D - gv / 2, 19, -44, 0); q.key(HP, 1, 20, 50, -30)
    svg.append(q.svg()); svg.append(view_title(990, 1110, 230, 6, NO, 'Post footing', lab(q)))


def corner(svg):
    c_svg, _ = FR.corner_plan(884, 960, 4.1667, ext=30)
    svg.append(c_svg); svg.append(view_title(771, 1110, 200, 8, NO, 'Beam corner, plan', '1" = 1\'-0"'))


def sheet():
    svg = []
    D = frost_depth(); emb = D + RULES['footing']['postIntoGravel']; gvb = D + RULES['footing']['gravelBelow']
    BG = min(1000, 1095 - (emb + 12) * 2.0833)
    plan_view(svg); elevation(svg, emb); enlarged(svg)
    section(svg, emb, BG); gate_view(svg, emb, gvb, BG); typical_bay(svg, BG); footing_view(svg, BG); corner(svg)
    F = RULES['footing']; BMR = RULES['excellent']['beam']; W = RULES['excellent']['wire']; rc = RULES['rabbitCloth']
    s1, s2, s3 = (fmt_ft(z) for z in STRANDS)
    kn = [
        (1, f'4×4 cedar post, {post_stock_ft(TOP)}\' long, {fmt_ft(TOP)} above grade, {fmt_ft(emb)} below, 6\'-0" O.C. max. (D2)'),
        (3, f'{fmt_ft(APRON)} apron of 1" mesh laid flat outside, landscape staples 12" O.C. or buried 2". ' + UGA),
        (4, 'Cattle panel, 50" tall, cut to the bay, stapled into a 2×4 cedar frame. ' + pc()),
        (5, '2×8 cedar kickboard, bottom 1" below grade. ' + pc()),
        (6, 'Cedar gate, header and sill: see F-501.'),
        (8, f'12 1/2 ga high-tensile deer wires at {s1}, {s2}, {s3}, outside face; top strand {fmt_ft(W["beamClearIn"]["value"])} below the beam, clear of it. Only the {fmt_ft(GATE_STRANDS[0])} strand crosses the gate (above the header). ' + pc()),
        (10, f'Beam: doubled 2×8 cedar, a ply each face of the posts, top flush at {fmt_ft(TOP)}; joints on posts, staggered. Run-through beams (long sides, F-100) pass the corner {fmt_ft(RULES["excellent"]["runThroughPast"])}; hung beams sit between on hangers (31). ' + pc()),
        (11, f'2×4 cedar rafter tails on edge, {fmt_ft(TAIL)}, centred, even spacing {OC:g}" O.C. max, ({BMR["tailScrews"]["value"]:g}) 3" screws, toe-screwed. Hung side: first tail {fmt_ft(BMR["tailCornerClearIn"]["value"])} from the corner. ' + pc()),
        (16, '2×4 cedar frame rail; panel stapled with 1 1/2" HDG staples.'),
        (17, '4×4 cedar post; bottom 2" in gravel for drainage.'),
        (18, f'Concrete, {F["holeDia"]:g}" hole, belled at the bottom, to the frost depth ({F["minDepth"]["value"]:g}" min). (A1)'),
        (19, '6" compacted 3/4" gravel.'),
        (20, 'Crown concrete 1 1/2" above grade to shed water.'),
        (30, f'{rc["heightIn"]["value"]:g}" {rc["mesh"]["value"]}, the whole perimeter incl. the gate, outside face, bottom at grade; lap {rc["spliceLapIn"]["value"]:g}", staple {rc["fastenOC"]["value"]:g}" O.C. along the bottom into the kickboard; in each bay the top edge goes under the batten (35), on the gate it staples to the frame. (A2)'),
        (31, f'Face-mount hanger, single 2×8, HDG (Simpson LUS28 or equal), each hung ply end, on the run-through inside ply; {BMR["hangerFasteners"]["value"]:g} maker-listed fasteners each. ' + pc()),
        (32, f'(2) 1/2" × 8" HDG through-bolts per post, {fmt_ft(BMR["boltRowsFromTop"]["value"][0])} from beam top and bottom, washers both sides; a pair each side of a ply joint. ' + pc()),
        (33, 'Galvanized screw-in offset bracket, 5", eye end, each strand at each post; no insulator, wire loose in the eye. ' + pc()),
        (34, 'In-line ratchet strainer, one per strand per run; wrap end posts, 2 crimp sleeves. ' + pc()),
        (35, f'1×2 cedar batten over the top edge of the cloth, every bay; 1 1/4" exterior screws {rc["battenScrewOC"]["value"]:g}" O.C. through the cloth into the mid-rail (36). Hides the cut wire ends. (Jason, 12/7)'),
        (36, f'2×4 cedar mid-rail between the frame cleats, top at {fmt_ft(MR_TOP)}, backing for the batten. ' + pc()),
    ]
    gn = [f'Height and apron per {UGA}. Keeps out deer and smaller animals.',
          'Fasteners touching treated wood: hot-dip galvanized or stainless. ' + src('IRC R317.3.1'),
          'F-100 places the posts and beams for this garden.']
    html = notes_col(1240, 40, 296, [('General notes', numbered(gn_items(NO) + gn)), ('Keynotes', keynotes(kn))])
    return page(f'{NO} Fence, Excellent', sheet_frame(''.join(svg), html, std_titleblock(NO, 'Fence, excellent', 'Fence · Excellent (8\'-0", keeps out deer)')))
