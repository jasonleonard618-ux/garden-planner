"""M7c (2026-12-06): exploded isometric views, beds (B-901) and fence (F-901), one view per level in the issued set.

Sheet numbers follow the NCS sheet-type digit 9 (3D views: isometrics, axonometrics). Every size comes from rules.json
(through sheets.RULES) and the per-level tables the tier sheets already draw from (beds.TIERS, fences.T), so the views
cannot disagree with B-10x / F-10x; the "for this garden" counts come from takeoff.json (model.py). No math here
beyond placing parts: no quantities are computed.

    python3 tools/sheets/exploded.py OUTDIR        # writes the generic SVG views used on the storyboard (Build 02)
"""
import os, sys, math, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheets import *
from axo import Scene, WOOD, CEDAR, PT, STEEL, CONC, grid_plane, hex_plane, flat_grid
import beds, fences

BED_ORDER = ['good', 'better', 'best']
FENCE_ORDER = ['good', 'better', 'best', 'excellent']
UGA = src('<a href="https://extension.uga.edu/publications/detail.html?number=C1027-9">UGA Extension C1027-9</a>')


# ======================================================================= ground block (cut, earth hatch)

def ground(sc, x0, y0, x1, y1, zb, top_fill='#fff', strip=None):
    """Block of earth with its top at grade (z = 0), cut on the +x and +y faces. strip: (x0, y0, x1, y1) of stripped sod."""
    sc.pts += [(x0, y0, 0), (x1, y1, zb), (x1, y0, zb), (x0, y1, zb)]

    def draw(s):
        o = [s.poly([(x0, y0, 0), (x1, y0, 0), (x1, y1, 0), (x0, y1, 0)], top_fill, w=0.9),
             s.poly([(x1, y0, zb), (x1, y1, zb), (x1, y1, 0), (x1, y0, 0)], 'url(#earth)', w=0.9),
             s.poly([(x0, y1, zb), (x1, y1, zb), (x1, y1, 0), (x0, y1, 0)], 'url(#earth)', w=0.9)]
        if strip:
            a, b, c, d = strip
            o.append(s.poly([(a, b, 0), (c, b, 0), (c, d, 0), (a, d, 0)], 'url(#soil)', w=0.6, dash='4 3'))
        return ''.join(o)
    sc.under.append(draw)


def face_section(sc, x, shapes):
    """Shapes drawn on the cut face x = const: list of (pts [(y, z)], fill, stroke width)."""
    def draw(s):
        return ''.join(s.poly([(x, y, z) for y, z in pts], fill, w=w) for pts, fill, w in shapes)
    sc.over.insert(0, draw)


# ======================================================================= bed

def bed_scene(k):
    t = beds.TIERS[k]; B = RULES['bed']
    h = t['courses'] * 9.25; cap = t['cap']; liner = t['liner']
    po = B['postIntoSoil']['value']; ov = B['capOverhang']['value']
    E = 22.0; Z0 = 16.0; C = 20.0          # pull-out, float above grade, cap lift (exploded spacing, not to scale)
    sc = Scene(); used = []
    ground(sc, -10, -10, 106, 58, -8, strip=(0, 0, 96, 48))
    sc.anchors.append((7, (52, 14, 0), 'R')); used.append(7)
    # corner posts, in place
    for (x, y) in [(1.5, 1.5), (91, 1.5), (1.5, 43), (91, 43)]:
        sc.box(x, y, Z0 - po, x + 3.5, y + 3.5, Z0 + h, CEDAR, grain='z',
               n=3 if (x, y) == (1.5, 43) else None, side='L', at=(x + 1.75, y + 3.5, Z0 + h - 3))
    used.append(3)
    # end assemblies stay in place (ends are screwed to the posts first, step 2); only the side boards pull out,
    # straight off their faces, with a gap between courses so each board reads on its own (Jason redline 12/6)
    G = 3.0
    zs = [(Z0 + i * 9.25, Z0 + (i + 1) * 9.25) for i in range(t['courses'])]
    zp = [(z0 + i * G, z1 + i * G) for i, (z0, z1) in enumerate(zs)]
    for i, ((z0, z1), (q0, q1)) in enumerate(zip(zs, zp)):
        sc.box(0, -E, q0, 96, -E + 1.5, q1, WOOD, grain='x')                                        # back side
        sc.box(0, 1.5, z0, 1.5, 46.5, z1, WOOD, grain='y')                                          # left end
        sc.box(0, 46.5 + E, q0, 96, 48 + E, q1, WOOD, grain='x', n=1 if i == 0 else (8 if t['stain'] else None),
               side='L', at=(30 if i == 0 else 60, 48 + E, (q0 + q1) / 2))                           # front side
        sc.box(94.5, 1.5, z0, 96, 46.5, z1, WOOD, grain='y', n=2 if i == t['courses'] - 1 else None,
               side='R', at=(96, 24, (z0 + z1) / 2))                                                 # right end
    used += [1, 2] + ([8] if t['stain'] else [])
    # screws: three per board end per face, through the front side into the posts
    scr = [(x, zp[i][0] + z, zs[i][0] + z) for i in range(t['courses']) for x in (3.25, 92.75) for z in (2.2, 4.625, 7.05)]
    def screws(s):
        o = []
        for x, z, zt in scr:
            px, py = s.P(x, 48 + E, z); o.append(f'<circle cx="{px:.1f}" cy="{py:.1f}" r="1.5" fill="{INK}"/>')
            o.append(s.seg((x, 48 + E, z), (x, 46.5, zt), GREY, 0.5, '2 2'))
        return ''.join(o)
    sc.over.append(screws)
    sc.anchors.append((4, (92.75, 48 + E, zp[0][0] + 7.05), 'R')); used.append(4)
    if liner:   # 6 mil poly on the soil side of the boards, pulled half way out with its board
        for pts in ([(1.5, 46.5 + E / 2, Z0), (94.5, 46.5 + E / 2, Z0), (94.5, 46.5 + E / 2, Z0 + h - 0.5), (1.5, 46.5 + E / 2, Z0 + h - 0.5)],
                    [(91, 5, Z0), (91, 43, Z0), (91, 43, Z0 + h - 0.5), (91, 5, Z0 + h - 0.5)]):
            bb = (min(p[0] for p in pts), min(p[1] for p in pts), Z0, max(p[0] for p in pts) + 0.01, max(p[1] for p in pts) + 0.01, Z0 + h)
            sc.add(bb, (lambda pts: lambda s: s.poly(pts, '#FBE3D7', col=RED, w=0.8, dash='5 3', op=0.55))(pts), pts)
        sc.anchors.append((5, (70, 46.5 + E / 2, Z0 + h * 0.6), 'R')); used.append(5)
    if cap:     # 2x6 seat cap, mitered corners
        zc = Z0 + h + C; o0, o1, i0x, i1x, i0y, i1y = -ov, 96 + ov, -ov + 5.5, 96 + ov - 5.5, -ov + 5.5, 48 + ov - 5.5
        Y1 = 48 + ov
        # the four pieces pulled apart outward so each mitered corner opens with a gap (Jason redline 12/7)
        mg = 6.0
        # bases wound so prism() shows the outside edge and the near miter end (Jason redline 12/7: the inside faces were drawn)
        for base, (dx, dy) in (([(o0, Y1), (i0x, i1y), (i1x, i1y), (o1, Y1)], (0, mg)), ([(o0, o0), (o1, o0), (i1x, i0y), (i0x, i0y)], (0, -mg)),
                               ([(o1, o0), (o1, Y1), (i1x, i1y), (i1x, i0y)], (mg, 0)), ([(o0, o0), (i0x, i0y), (i0x, i1y), (o0, Y1)], (-mg, 0))):
            sc.prism([(x + dx, y + dy) for x, y in base], zc, zc + 1.5, CEDAR)
        sc.anchors.append((6, (60, Y1 + mg - 2.75, zc + 1.5), 'R')); used.append(6)
        sc.assembly([((x + dx, y + dy, zc), (x, y, Z0 + h)) for x, y, dx, dy in [(o0 + 8, Y1, 0, mg), (o1 - 8, Y1, 0, mg), (o1, o0 + 8, mg, 0)]])
    # assembly lines: pulled pieces back to where they land, the bed down to its footprint
    hp_ = zp[-1][1]
    sc.assembly([((0, 48 + E, Z0), (0, 48, Z0)), ((96, 48 + E, hp_), (96, 48, Z0 + h)),
                 ((0, -E, hp_), (0, 0, Z0 + h)), ((96, -E, Z0), (96, 0, Z0)),
                 ((0, 48, Z0 - po), (0, 48, 0)), ((96, 48, Z0 - po), (96, 48, 0)), ((96, 0, Z0 - po), (96, 0, 0))])
    sc.dim((0, -E, hp_), (96, -E, hp_), (0, -10, 0), "8'-0\"")
    sc.dim((0, 1.5, Z0), (0, 1.5, Z0 + h), (-14, 0, 0), fmt_ft(h))       # on the in-place left end, clear of the pulled boards
    return sc, sorted(set(used))


BED_KEYS = {
    1: '2×10 cedar side board, 8\'-0" long; one per course each side. Bed is 4\'-0" × 8\'-0" outside.',
    2: '2×10 cedar end board, 3\'-9" (45"), between the sides.',
    3: '4×4 cedar post inside each corner, bed height + 2"; bottom 2" into the soil.',
    4: '(3) #10 × 3" exterior screws per board end, each face, into the post (D9).',
    5: '6 mil poly liner, soil side of the boards only, bottom open to drain.',
    6: '2×6 cedar seat cap, mitered corners, 2 1/2" overhang outside.',
    7: 'Existing grade: strip sod in the bed footprint, loosen 6", level.',
    8: 'Semi-transparent stain, outside faces only.',
}

BED_STEPS = [
    'Strip the sod where the bed goes, loosen the soil 6" and rake it level (7).',
    'Screw the two end boards to two posts each, posts inside the corners, 3 screws per board end (2, 3, 4).',
    'Stand the ends up and screw the side boards across them (1). On two-course beds add the second course the same way.',
    'Check the corners square (equal diagonals) and the top level; shim with soil, not stones.',
    'Staple the liner to the inside faces of the boards, sides only (5).',
    'Lay the seat cap, miter the corners, screw it down into the posts and boards (6). Stain outside faces only (8).',
    'Fill with the soil mix to 1" below the top board (D6); see B-201.',
]


# ======================================================================= fence

def fence_scene(k, embed_concrete):
    """One typical bay between two line posts, ground cut open at the right post. embed_concrete = depth of the
    concrete (frost rule) for posts set in concrete, from the takeoff."""
    t = fences.T[k]; R_ = RULES['fenceTiers'][k]; F = RULES['footing']
    bay = R_['maxBayOC']; up = R_['heightAboveGrade'] if k != 'excellent' else t['postAbove']
    pw = 1.5 if t['post'] == 'tpost' else 3.5; hp = pw / 2
    apron = R_['apronIn']; H = t['H']
    E1, E2, E3 = 16.0, 30.0, 44.0
    sc = Scene(); used = []
    concrete = k == 'excellent'
    embed = (embed_concrete + F['postIntoGravel']) if concrete else R_['lineEmbed']
    zb = -(embed + (F['gravelBelow'] + 8 if concrete else 10))
    yf = apron + 22
    ground(sc, -26, -30, bay, yf, zb)
    pal = STEEL if t['post'] == 'tpost' else (CEDAR if k == 'excellent' else PT)
    pn = 1 if t['post'] == 'tpost' else 2
    for x in (0, bay):
        sc.box(x - hp, -hp, 0, x + hp, hp, up, pal, grain='z' if pw > 2 else None,
               n=pn if x == 0 else None, side='L', at=(x, hp, up * 0.42))
    used.append(pn)
    # cut face at x = bay: post below grade, footing or driven embed
    sec = [([(-hp, 0), (hp, 0), (hp, -embed), (-hp, -embed)], '#fff' if pw > 2 else STEEL[1], 1.4)]
    if concrete:
        r = F['holeDia'] / 2; bell = F['bellIn']['value']; bh = F['bellHeightIn']['value']; g = F['gravelBelow']; cr = F['crown']
        sec = [([(-r - bell, -embed_concrete - g), (r + bell, -embed_concrete - g), (r + bell, -embed_concrete), (-r - bell, -embed_concrete)], 'url(#gravel)', 0.9),
               ([(-r, cr), (r, cr), (r, -embed_concrete + bh), (r + bell, -embed_concrete), (-r - bell, -embed_concrete), (-r, -embed_concrete + bh)], 'url(#concrete)', 1.4)] + sec
        sc.anchors.append((3, (bay, r * 0.6, -embed_concrete * 0.55), 'R')); used.append(3)
    else:
        sc.anchors.append((4, (bay, 0, -embed * 0.5), 'R')); used.append(4)
    face_section(sc, bay, sec)
    sc.dim((bay, 0, 0), (bay, 0, -embed_concrete if concrete else -embed), (0, 14, 0),
           (fmt_ft(embed_concrete) if concrete else fmt_ft(embed)) + (' (FROST)' if concrete else ''))
    sc.dim((bay, 0, 0), (bay, 0, up), (0, -18, 0), fmt_ft(up))
    sc.dim((0, 0, up), (bay, 0, up), (0, 0, 40 if k == 'excellent' else 10), fmt_ft(bay) + ' O.C. MAX')   # above the bay, clear of the parts
    # apron flat on the ground outside
    yo = hp + (1.5 if k == 'excellent' else 0.2)
    sc.add((hp, yo, 0, bay - hp, yo + apron, 0.01), lambda s: s.poly([(hp, yo, 0.05), (bay - hp, yo, 0.05), (bay - hp, yo + apron, 0.05), (hp, yo + apron, 0.05)], '#fff', w=0.7)
           + flat_grid(s, hp, bay - hp, yo, yo + apron, 0.05, 3), [])
    sc.anchors.append((10, (bay * 0.62, yo + apron * 0.6, 0.05), 'R')); used.append(10)

    def plane(y, z0, z1, fn, n=None, side='L', ax=None):
        sc.add((hp, y, z0, bay - hp, y + 0.05, z1), lambda s: fn(s, y, z0, z1), [])
        if n: sc.anchors.append((n, (ax or bay * 0.3, y, (z0 + z1) / 2), side)); used.append(n)

    if k == 'good':      # 1" hex, 36" wide: 24" up, 12" bent out as the apron (one piece, pulled out)
        plane(hp + E1, 0, H, lambda s, y, a, b: s.poly([(hp, y, a), (bay - hp, y, a), (bay - hp, y, b), (hp, y, b)], '#fff', w=0.6, op=0.6) + hex_plane(s, hp, bay - hp, y, a, b), 5)
        sc.assembly([((hp, hp + E1, H), (hp, hp + 0.2, H)), ((bay - hp, hp + E1, 0), (bay - hp, hp + 0.2, 0))])
    if k == 'better':    # welded wire 48", 18" floppy top leaning out, 24" apron
        plane(hp + E1, 0, H, lambda s, y, a, b: s.poly([(hp, y, a), (bay - hp, y, a), (bay - hp, y, b), (hp, y, b)], '#fff', w=0.6, op=0.6) + grid_plane(s, hp, bay - hp, y, a, b, 2, 4), 6)
        fl = t['floppy']; yb = hp + E2; dy = fl * 0.7

        def floppy(s):
            o = [s.poly([(hp, yb, H), (bay - hp, yb, H), (bay - hp, yb + dy, H + dy), (hp, yb + dy, H + dy)], '#fff', w=0.6, op=0.6)]
            j = 0.0
            while j <= bay - pw:
                o.append(s.seg((hp + j, yb, H), (hp + j, yb + dy, H + dy), INK, 0.3)); j += 3
            return ''.join(o)
        sc.add((hp, yb, H, bay - hp, yb + dy, H + dy), floppy, [(hp, yb + dy, H + dy)])
        sc.anchors.append((7, (bay * 0.4, yb + dy / 2, H + dy / 2), 'L')); used.append(7)
        sc.assembly([((hp, hp + E1, H), (hp, hp + 0.2, H)), ((bay - hp, hp + E1, 0), (bay - hp, hp + 0.2, 0)), ((hp, yb, H), (hp, hp + E1, H))])
        sc.anchors.append((18, (0, hp, H * 0.7), 'L')); used.append(18)
    if k == 'good':
        sc.anchors.append((18, (0, hp, H * 0.6), 'L')); used.append(18)
    if k == 'best':      # 8' deer mesh, bottom 24" of 1" hex over it
        plane(hp + E1, 0, H, lambda s, y, a, b: s.poly([(hp, y, a), (bay - hp, y, a), (bay - hp, y, b), (hp, y, b)], '#fff', w=0.6, op=0.5) + grid_plane(s, hp, bay - hp, y, a, b, 3, 3), 8, ax=bay * 0.35)
        bt = t['bottom']
        plane(hp + E2, 0, bt, lambda s, y, a, b: s.poly([(hp, y, a), (bay - hp, y, a), (bay - hp, y, b), (hp, y, b)], '#fff', w=0.6, op=0.6) + hex_plane(s, hp, bay - hp, y, a, b), 9, ax=bay * 0.5)
        sc.assembly([((hp, hp + E1, H), (hp, hp + 0.2, H)), ((bay - hp, hp + E2, 0), (bay - hp, hp + E1, 0))])
        sc.anchors.append((19, (0, hp, H * 0.86), 'L')); used.append(19)
    if k == 'excellent':
        CH = RULES['rabbitCloth']['heightIn']['value']; X = RULES['excellent']
        x0, x1 = hp, bay - hp
        # 2x8 kickboard and 2x4 panel frame (rails + cleats) on the outside face, pulled out together; kept close to
        # the posts so it reads as theirs (Jason redline 12/6), the panel and cloth step out from it
        E1, E2, E3 = 6.0, 16.0, 26.0
        y0 = hp + E1
        sc.box(x0, y0, -1, x1, y0 + 1.5, 6.25, CEDAR, grain='x', n=11, side='L', at=(bay * 0.25, y0 + 1.5, 2.6))
        sc.box(x0, y0, 6.25, x1, y0 + 1.5, 9.75, CEDAR, grain='x')
        top = 6.25 + 3.5 + X['frameCleat']
        sc.box(x0, y0, top, x1, y0 + 1.5, top + 3.5, CEDAR, grain='x', n=12, side='L', at=(bay * 0.3, y0 + 1.5, top + 1.75))
        for xa in (x0, x1 - 1.5):
            sc.box(xa, y0, 9.75, xa + 1.5, y0 + 1.5, top, CEDAR)
        MR = RULES['rabbitCloth']['midRailTopIn']['value']; L1 = RULES['lumber']['1x2']
        sc.box(x0 + 1.5, y0, MR - 3.5, x1 - 1.5, y0 + 1.5, MR, CEDAR, grain='x')               # mid-rail behind the cloth's top edge
        used += [11, 12]
        P = RULES['panel']['heightIn']
        plane(hp + E2, 8, 8 + P, lambda s, y, a, b: s.poly([(x0, y, a), (x1, y, a), (x1, y, b), (x0, y, b)], '#fff', w=0.9, op=0.4) + grid_plane(s, x0, x1, y, a, b, 8, 6.25, INK, 0.6), 13, ax=bay * 0.55)
        plane(hp + E3, -1, CH - 1, lambda s, y, a, b: s.poly([(x0, y, a), (x1, y, a), (x1, y, b), (x0, y, b)], '#FBE3D7', w=0.8, op=0.5) + grid_plane(s, x0, x1, y, a, b, 2, 2, RED, 0.35), 14, side='L', ax=bay * 0.2)
        # 1x2 batten over the cloth's top edge, pulled out past the cloth (Jason, 12/7)
        yb_ = hp + E3 + 8
        sc.box(x0 + 1.5, yb_, CH - L1['w'] / 2, x1 - 1.5, yb_ + L1['t'], CH + L1['w'] / 2, CEDAR, grain='x', n=20, side='R', at=(bay * 0.8, yb_ + L1['t'], CH))
        used.append(20)
        sc.assembly([((x1 - 1.5, yb_, CH), (x1 - 1.5, hp + E3, CH)), ((x1 - 1.5, hp + E3, CH), (x1 - 1.5, y0 + 1.5, CH))])
        sc.assembly([((x0, y0, top + 3.5), (x0, hp, top + 3.5)), ((x1, y0, -1), (x1, hp, -1)),
                     ((x1, hp + E2, 8 + P), (x1, y0 + 1.5, 8 + P)), ((x1, hp + E3, CH - 1), (x1, hp + E2, CH - 1))])
        # deer wires at 66, 80, 94 on 5" offset brackets, in place
        so = 5.0

        def wires(s):
            o = []
            for z in X['wireStrands']:
                o.append(s.seg((0, hp + so, z), (bay, hp + so, z), INK, 0.8))
                for x in (0, bay): o.append(s.seg((x, hp, z), (x, hp + so, z), INK, 1.2))
            return ''.join(o)
        sc.add((0, hp, 60, bay, hp + so, 100), wires, [])
        sc.anchors.append((15, (bay * 0.5, hp + so, X['wireStrands'][1]), 'R')); used.append(15)
        # doubled 2x8 beam, one ply each face, top flush with the posts; pulled up and apart
        zt = up; L = 7.25; lift = 0     # plies at their true height, pulled off the post faces so the post top shows flush (Jason 12/7)
        bo = 5.0
        sc.box(-12, -hp - 1.5 - bo, zt - L + lift, bay + 12, -hp - bo, zt + lift, CEDAR, grain='x')
        sc.box(-12, hp + bo, zt - L + lift, bay + 12, hp + 1.5 + bo, zt + lift, CEDAR, grain='x', n=16, side='R', at=(bay * 0.8, hp + bo + 1.5, zt - L / 2 + lift))
        used.append(16)
        bolts = [(x, z) for x in (0, bay) for z in (zt - X['beam']['boltRowsFromTop']['value'][0], zt - X['beam']['boltRowsFromTop']['value'][1])]
        sc.over.append(lambda s: ''.join(s.seg((x, -hp - bo - 1.5, z + lift), (x, hp + bo + 1.5, z + lift), GREY, 0.6, '2 2') for x, z in bolts))
        sc.assembly([((-12, hp + bo, zt + lift), (-12, hp, zt)), ((bay + 12, hp + bo + 1.5, zt - L + lift), (bay + 12, hp, zt - L))])
        # 2x4 rafter tails on edge, 24" long, 16" O.C. max, lifted above the beam
        tl = X['tailLen']; oc = X['tailOC']; tlift = 16
        n_t = int((bay + 16) // oc) + 1; s0 = -8 + ((bay + 16) - (n_t - 1) * oc) / 2
        for i in range(n_t):
            x = s0 + i * oc
            sc.box(x - 0.75, -tl / 2, zt + tlift, x + 0.75, tl / 2, zt + tlift + 3.5, CEDAR,
                   n=17 if i == n_t - 2 else None, side='R', at=(x + 0.75, 0, zt + tlift + 1.75))
        used.append(17)
        sc.assembly([((s0, tl / 2, zt + tlift), (s0, tl / 2, zt + lift))])
    return sc, sorted(set(used))


def fence_keys(embed_concrete, levels=FENCE_ORDER):
    F = RULES['footing']; X = RULES['excellent']; ft = RULES['fenceTiers']
    tp = '; '.join(f'{ft[k]["name"]} {fmt_ft(ft[k]["heightAboveGrade"])} up, {fmt_ft(ft[k]["lineEmbed"])} down' for k in ('good', 'better') if k in levels)
    p4 = '; '.join(x for k, x in (('best', f'Best pressure-treated, 10\' long, {fmt_ft(ft["best"]["lineEmbed"])} down (D3)'),
                                  ('excellent', 'Excellent cedar, 9\'-0" above grade, concrete to the frost depth (D2)')) if k in levels)
    return {
        1: f'Steel T-post, 1.25 lb/ft, driven ({tp}).',
        2: f'4×4 post: {p4}.',
        3: f'Concrete in a {F["holeDia"]:g}" hole, belled at the bottom, to {fmt_ft(embed_concrete)} (frost, A4) over {F["gravelBelow"]:g}" gravel; post 2" into the gravel; crown {F["crown"]:g}" (A1).',
        4: 'Line post driven or tamped in native soil, no concrete. Corner and gate posts go in concrete (A1).',
        5: '1" hex mesh, 36" wide: 24" up, 12" bent out as the apron.',
        6: '2"×4" welded wire, 48" tall.',
        7: '18" floppy top of 1" hex mesh, unsupported, leaning out.',
        8: '8\' polypropylene deer mesh.',
        9: 'Bottom 24" of 1" hex mesh over the deer mesh, for small animals.',
        10: 'Apron of 1" mesh flat on the ground outside, landscape staples 12" O.C.',
        11: '2×8 cedar kickboard between posts, bottom 1" below grade.',
        12: f'2×4 cedar panel frame: top and bottom rails, {fmt_ft(X["frameCleat"])} cleats on the posts, and a mid-rail with its top at {fmt_ft(RULES["rabbitCloth"]["midRailTopIn"]["value"])} behind the cloth\'s top edge.',
        13: f'Cattle panel, {RULES["panel"]["heightIn"]:g}" tall, cut at a vertical wire, stapled to the outside face of the frame rails and cleats, 1 1/2" HDG staples.',
        14: f'{RULES["rabbitCloth"]["heightIn"]["value"]:g}" of {RULES["rabbitCloth"]["mesh"]["value"]} over the panel on the outside face, every bay and the gate, bottom at grade; staples {RULES["rabbitCloth"]["fastenOC"]["value"]:g}" O.C. along the bottom into the kickboard, top edge under the batten (A2).',
        15: 'High-tensile 12 1/2 ga wires at ' + ', '.join(fmt_ft(z) for z in X['wireStrands']) + ' on 5" screw-in offset brackets.',
        16: 'Doubled 2×8 cedar beam, one ply each face of the posts, top flush at 9\'-0"; (2) 1/2" HDG through-bolts per post.',
        17: f'2×4 cedar rafter tails on edge, {fmt_ft(X["tailLen"])} long, {X["tailOC"]:g}" O.C. max, (2) screws each.',
        18: 'Galvanized fence clips or 14 ga tie wire to each T-post, 3 per post min.',
        19: 'Best: H-brace at corners and gate posts (not in a typical bay), see F-103.',
        20: f'1×2 cedar batten over the top edge of the cloth, 1 1/4" exterior screws {RULES["rabbitCloth"]["battenScrewOC"]["value"]:g}" O.C. through the cloth into the mid-rail; hides the cut wire ends.',
    }


FENCE_STEPS = {
    'excellent': [
        'Stake the posts from F-100. Dig 12" holes to the frost depth plus 6", belling the bottom (3).',
        'Tamp 6" of gravel, set each post 2" into it, plumb and brace, pour the concrete and crown it (2, 3).',
        'Let the concrete cure before you load the posts; this is the break in the build order (Q11).',
        'Bolt the beam plies to both faces, tops flush with the posts; hang the short sides at the corners (16, F-104).',
        'Screw the rafter tails on edge along the beam (17).',
        'Fit the kickboard, then the panel frame; staple the cattle panels to the frames (11, 12, 13).',
        'Staple the hardware cloth over the bottom 24" outside along the kickboard, screw the batten over its top edge into the mid-rail, then pin the apron flat outside (14, 20, 10).',
        'Run the deer wires on the offset brackets and tension them with the strainers (15).',
    ],
    'best': ['Set corner and gate posts in concrete, line posts tamped (2, 4).', 'Hang the deer mesh, then the hex mesh over the bottom 24" (8, 9).', 'Pin the apron flat outside (10).'],
    'better': ['Set gate posts in concrete; drive the T-posts (1, 4).', 'Clip the welded wire to the posts, add the floppy top (6, 7, 18).', 'Pin the apron flat outside (10).'],
    'good': ['Set gate posts in concrete; drive the T-posts (1, 4).', 'Clip the hex mesh up 24" and bend the bottom 12" out as the apron (5, 18).', 'Pin the apron down (10).'],
}


# ======================================================================= sheets

def _cells(n, cols, x0=34, y0=34, x1=1226, y1=1176):
    rows = (n + cols - 1) // cols
    w = (x1 - x0) / cols; h = (y1 - y0) / rows
    return [(x0 + (i % cols) * w, y0 + (i // cols) * h, w, h) for i in range(n)]


def _renumber(scenes_used, catalog):
    """Keynote numbers on this sheet: 1..n in catalog order, only the parts drawn."""
    used = sorted(set(u for _, us in scenes_used for u in us))
    return {old: i + 1 for i, old in enumerate(used)}, [(i + 1, catalog[old]) for i, old in enumerate(used)]


def _draw_views(no, items, title_of, x1=1226):
    """items: [(key, Scene, used)]. One shared scale (snapped down to a tidy value) so the levels compare."""
    best = None
    for cols in range(1, len(items) + 1):   # the grid that lets the views be drawn largest
        cells = _cells(len(items), cols, x1=x1)
        sc_ = min(sc.need_scale(w - 200, h - 110) for (_, sc, _), (x, y, w, h) in zip(items, cells))
        if best is None or sc_ > best[0] + 1e-9: best = (sc_, cells)
    s, cells = best; svg = []
    s = math.floor(s * 20) / 20
    for i, ((key, sc, _), (x, y, w, h)) in enumerate(zip(items, cells)):
        sc.place(s, x + w / 2, y + (h - 70) / 2 + 6)
        svg.append(sc.render())
        svg.append(sc.tags(x + 40, x + w - 40, y + 30, y + h - 100))
        svg.append(view_title(x + 6, y + h - 62, w - 40, i + 1, no, title_of(key), 'NOT TO SCALE'))
    return ''.join(svg)


def bed_sheet(g, levels, issued=()):
    """B-901: one exploded bed per bed level in the issued set (the owner's pick first, then alternates)."""
    no = 'B-901'
    levels = [k for k in BED_ORDER if k in levels]; items = []
    for k in levels:
        sc, used = bed_scene(k); items.append((k, sc, used))
    remap, kn = _renumber([(None, u) for _, _, u in items], BED_KEYS)
    for _, sc, _ in items: sc.anchors = [(remap[n], p, sd) for n, p, sd in sc.anchors]
    pick = g['bed']['tier']
    svg = _draw_views(no, items, lambda k: f'Raised bed, {beds.TIERS[k]["name"].lower()}' + (' (your pick)' if k == pick else ' (alternate)'))
    steps = [s for s in BED_STEPS]
    if not any(beds.TIERS[k]['liner'] for k in levels): steps = [s for s in steps if '(5)' not in s]
    if not any(beds.TIERS[k]['cap'] for k in levels): steps = [s for s in steps if '(6)' not in s]
    for old, new in sorted(remap.items(), key=lambda kv: -kv[0]):
        steps = [s.replace(f'({old})', f'(#{new})').replace(f'({old},', f'(#{new},').replace(f' {old})', f' #{new})').replace(f' {old},', f' #{new},') for s in steps]
    steps = [s.replace('#', '') for s in steps]
    import model as M
    bt = M.bed_takeoff(g); pk = bt['packs']
    here = [f'{bt["n"]} beds, {beds.TIERS[pick]["name"]}, {round(bt["h"]*2)/2:g}" tall.']
    for m in ('2x10', '4x4', '2x6'):
        if m in pk: here.append(f'{RULES["lumber"][m]["label"]} cedar: {pk[m]["boards"]} @ {pk[m]["stock_ft"]}\'.')
    here += [f'{q:g} {u}: {i}.' for i, q, u, _ in bt['other']]
    here.append('Cut list on B-201.')
    html = notes_col(1240, 40, 296, [('General notes', numbered(gn_items(no) + ['Exploded views show how the parts go together; parts are pulled apart along dashed assembly lines. Not to scale: dimensions are true sizes.'])),
                                     ('Keynotes', keynotes(kn)), ('Assembly order', numbered(steps)),
                                     ('For this garden (takeoff)', numbered(here))])
    return page(f'{no} Raised bed, exploded', sheet_frame(svg, html, std_titleblock(no, 'Raised bed, exploded', 'Bed · ' + ', '.join(beds.TIERS[k]['name'] for k in levels))))


def fence_sheet(g, levels, issued=()):
    """F-901: one exploded typical bay per fence level in the issued set (pick first, then alternates)."""
    import model as M
    no = 'F-901'; tk = M._takeoff(); pick = g['fence']['tier']
    def embed_of(k):
        return (tk['takeoff']['postSpec'] if k == pick else tk['alternates']['fence'][k]['postSpec'])['embedIn']
    levels = [k for k in FENCE_ORDER if k in levels]; items = []
    for k in levels:
        sc, used = fence_scene(k, embed_of(k)); items.append((k, sc, used))
    cat = fence_keys(max(embed_of(k) for k in levels), levels)
    if 'F-103' not in issued: cat[19] = cat[19].replace(', see F-103', '')
    remap, kn = _renumber([(None, u) for _, _, u in items], cat)
    for _, sc, _ in items: sc.anchors = [(remap[n], p, sd) for n, p, sd in sc.anchors]
    two = len(levels) >= 3 or len(kn) >= 11     # many levels or many keynotes (Excellent alone has 11 since the 12/7 batten)
    svg = _draw_views(no, items, lambda k: f'Fence bay, {fences.T[k]["name"].lower()}' + (' (your pick)' if k == pick else ' (alternate)'),
                      x1=980 if two else 1226)
    steps = FENCE_STEPS[pick]
    if 'F-104' not in issued: steps = [x.replace(', F-104)', ')') for x in steps]
    for old, new in sorted(remap.items(), key=lambda kv: -kv[0]):
        steps = [__import__('re').sub(rf'(?<=[ (]){old}(?=[,)])', f'#{new}', s) for s in steps]
    steps = [s.replace('#', '') for s in steps]
    ft = M.fence_takeoff(g); ps = tk['takeoff']['postSpec']
    here = [f'{len(tk["takeoff"]["fence"]["posts"])} posts, {fmt_ft(ps["linePostLenIn"])} stock, {round(ft["fence_lf"]/12)} lin ft + gate; layout on F-100.']
    for i, q, u, _ in ft['other']:
        if any(w in i for w in ('concrete', 'hardware cloth')):
            here.append(f'{q:g} {u}: {i.split(" (")[0]}.')
    here.append('Cut list on F-201' + ('; gate on F-501.' if 'F-501' in issued else '.'))
    gn = ('General notes', numbered(gn_items(no) + ['Exploded views show one typical bay; parts are pulled out along dashed assembly lines and the ground is cut open at the right-hand post. Not to scale: dimensions are true sizes. Fence heights, meshes and aprons follow <a href="https://extension.uga.edu/publications/detail.html?number=C1027-9">UGA Extension C1027-9</a>.']))
    rest = [(f'Assembly order, {fences.T[pick]["name"].lower()}', numbered(steps)), ('For this garden (takeoff)', numbered(here))]
    if two:   # keynotes fill the notes column, steps move to a second column beside the views
        html = notes_col(1240, 40, 296, [gn, ('Keynotes', keynotes(kn))]) + notes_col(1000, 40, 220, rest)
    else:
        html = notes_col(1240, 40, 296, [gn, ('Keynotes', keynotes(kn))] + rest)
    return page(f'{no} Fence, exploded', sheet_frame(svg, html, std_titleblock(no, 'Fence, exploded', 'Fence · ' + ', '.join(fences.T[k]['name'] for k in levels))))


# ======================================================================= storyboard SVGs (Build 02 tabs)

def view_svg(kind, k, w=900, h=720, embed=42):
    """A single exploded view as a standalone SVG (no title block) for the Build 02 screen."""
    sc, used = bed_scene(k) if kind == 'bed' else fence_scene(k, embed)
    cat = BED_KEYS if kind == 'bed' else fence_keys(embed, [k])
    remap = {old: i + 1 for i, old in enumerate(used)}
    sc.anchors = [(remap[n], p, sd) for n, p, sd in sc.anchors]
    sc.fit(150, 30, w - 150, h - 30)
    body = sc.render() + sc.tags(60, w - 60, 40, h - 40)
    from draft import defs
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}" role="img" '
            f'aria-label="Exploded view, {kind} {k}">{defs()}{body}</svg>'), [(remap[o], cat[o]) for o in used]


# Build 02 screens (storyboard): callout numbers match the parts list beside the drawing on each tab.
# catalog key -> parts-list row number; parts not on that list are not tagged on the screen.
BED_SCREEN = {'good': {1: 1, 2: 1, 3: 2, 4: 3}, 'better': {1: 1, 2: 1, 3: 2, 4: 3, 5: 4},
              'best': {1: 1, 2: 1, 3: 2, 4: 3, 6: 4, 5: 5, 8: 6}}
FENCE_SCREEN = {'good': {1: 1, 5: 2, 10: 3}, 'better': {1: 1, 6: 2, 7: 3, 10: 3}, 'best': {2: 1, 8: 2, 9: 3, 10: 3},
                'excellent': {2: 1, 11: 2, 12: 2, 13: 3, 14: 4, 20: 4, 10: 5, 16: 6, 17: 6, 15: 7, 3: 8}}


def screen_svg(kind, k, embed=42, box=(530, 236, 1000, 856), cols=(492, 1044)):
    """The drawing for one tier on Build 02, in that frame's 1440 x 900 svg coordinates (no outer <svg>)."""
    sc, _ = bed_scene(k) if kind == 'bed' else fence_scene(k, embed)
    m = (BED_SCREEN if kind == 'bed' else FENCE_SCREEN)[k]
    sc.anchors = [(m[n], p, sd) for n, p, sd in sc.anchors if n in m]
    sc.fit(*box)
    from draft import defs
    return defs() + sc.render() + sc.tags(cols[0], cols[1], box[1] + 10, box[3] - 10, coral=True)


if __name__ == '__main__':
    import json, math
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    os.makedirs(out, exist_ok=True); index = {}
    for k in BED_ORDER:
        s, kn = view_svg('bed', k); open(os.path.join(out, f'exploded-bed-{k}.svg'), 'w').write(s); index[f'bed-{k}'] = kn
    for k in FENCE_ORDER:
        s, kn = view_svg('fence', k, embed=RULES['stateFrost']['CT']['value'])   # generic views: CT frost (A4), the sample state
        open(os.path.join(out, f'exploded-fence-{k}.svg'), 'w').write(s); index[f'fence-{k}'] = kn
    json.dump(index, open(os.path.join(out, 'exploded-keynotes.json'), 'w'), indent=1)
    print('ok', out)
