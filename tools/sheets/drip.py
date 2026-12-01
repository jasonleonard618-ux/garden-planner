"""D-101 Drip irrigation, drawn to one garden (audit 5.16, M4). Every count comes from the takeoff's drip lines
and water-scope counts. The drawn route runs each lateral along a path just past one end of the bed so it never
crosses a bed; the takeoff still measures a lateral to each bed's near edge (a few feet shorter; M5 follow-up)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheets import *
import model as M
import sheets_p as S

TEAL = '#1F6B5E'


def plan(g, ft_, gg):
    lay = ft_['lay']; ring = g['outline']; t = M._takeoff()['takeoff']
    s, x0, y0, Wd, Hd = S.plan_fit(ring, 700, 640, 120, 120)
    ox = 60 + (700 - Wd * s) / 2 - x0 * s; oy = 60 + 30 + Hd * s + y0 * s
    v = View(ox, oy, s)
    S.fence_lines(v, lay, gg); S.posts_plan(v, lay)
    side = lay['sides'][g['fence']['gate_side']]; (ax, ay), (ux, uy) = side['a'], side['u']; nx, ny = -uy, ux
    c = g['fence']['gate_center_ft'] * 12; C = (ax + ux * c, ay + uy * c)
    depth = max((p[0] - C[0]) * nx + (p[1] - C[1]) * ny for p in ring)
    for b in g['beds']:
        v.rect(b['x'], b['y'], b['w'], b['l'], 'med', fill=S.CEDAR)
        runs = M.R['drip']['emitterRunsPerWoodBed']
        for k in range(runs):
            xx = b['x'] + b['w'] * (k + 1) / (runs + 1)
            v.line(xx, b['y'] + 3, xx, b['y'] + b['l'] - 3, 'light', col=TEAL, dash='5 2')
        # lateral: tee off the main, run along a path just past one end of the bed (never across a bed), riser into the bed end
        def proj(bb):
            cs = [(bb['x'], bb['y']), (bb['x'] + bb['w'], bb['y']), (bb['x'], bb['y'] + bb['l']), (bb['x'] + bb['w'], bb['y'] + bb['l'])]
            us = [(px - C[0]) * ux + (py - C[1]) * uy for px, py in cs]; ns = [(px - C[0]) * nx + (py - C[1]) * ny for px, py in cs]
            return min(us), max(us), min(ns), max(ns)
        u0, u1, n0, n1 = proj(b); uc = (u0 + u1) / 2
        def clear(nn):
            lo, hi = sorted((0, uc))
            return all(not (lo < q1 and hi > q0 and q2 < nn < q3) for q0, q1, q2, q3 in map(proj, g['beds']))
        cands = [nn for nn in (n1 + 6, n0 - 6) if 0 < nn < depth and clear(nn)]
        nn = cands[0] if cands else (n0 + n1) / 2
        end = n1 if nn > n1 else n0
        mx, my = C[0] + nx * nn, C[1] + ny * nn
        ex, ey = mx + ux * uc, my + uy * uc
        v.line(mx, my, ex, ey, 'med', col=TEAL)
        v.line(ex, ey, ex + nx * (end - nn), ey + ny * (end - nn), 'med', col=TEAL)
        v.circle(mx, my, 2.2, 'light', fill=TEAL, col=TEAL)
        cc = v.P(b['x'] + b['w'] / 2, b['y'] + b['l'] / 2)
        v.add(f'<circle cx="{cc[0]:.1f}" cy="{cc[1]:.1f}" r="11" fill="#fff" stroke="{INK}" stroke-width="1"/><text x="{cc[0]:.1f}" y="{cc[1] + 4:.1f}" font-family="{SANS}" font-size="11" font-weight="600" text-anchor="middle" fill="{INK}">{b["n"]}</text>')
    v.line(C[0], C[1], C[0] + nx * depth, C[1] + ny * depth, 'heavy', col=TEAL)
    lead = M.R['drip']['leadFt']['value'] * 12
    v.line(C[0], C[1], C[0] - nx * min(lead, 40), C[1] - ny * min(lead, 40), 'heavy', col=TEAL, dash='8 4')
    hx, hy = C[0] - nx * min(lead, 40), C[1] - ny * min(lead, 40)
    v.rect(hx - 6, hy - 6, 12, 12, 'med', fill='#fff', col=TEAL)
    v.key(C[0] + nx * depth * 0.55, C[1] + ny * depth * 0.55, 1, 46, -14)
    v.key(hx + 6, hy, 2, 46, 10)
    b0 = g['beds'][-1]; v.key(b0['x'] + b0['w'] * 0.25, b0['y'] + b0['l'] * 0.8, 3, -60, -40)
    svg = v.svg() + view_title(60, 60 + 30 + Hd * s + 70, 700, 1, 'D-101', 'Drip plan', lab(v))
    return svg, 60 + 30 + Hd * s + 130


def head_detail(x0, y0):
    items = ['Hose bib'] + M.R['drip']['head'] + ['½" mainline']
    w, gap = 112, 14; out = []
    for i, it in enumerate(items):
        x = x0 + i * (w + gap)
        out.append(f'<rect x="{x}" y="{y0}" width="{w}" height="44" fill="#fff" stroke="{TEAL if i else INK}" stroke-width="1.2"/>')
        words = it.split(' '); l1 = ' '.join(words[:2]); l2 = ' '.join(words[2:])
        out.append(f'<text x="{x + w / 2}" y="{y0 + 19}" font-family="{SANS}" font-size="9" text-anchor="middle" fill="{INK}">{esc(l1)}</text>')
        if l2: out.append(f'<text x="{x + w / 2}" y="{y0 + 32}" font-family="{SANS}" font-size="9" text-anchor="middle" fill="{INK}">{esc(l2)}</text>')
        if i: out.append(f'<line x1="{x - gap}" y1="{y0 + 22}" x2="{x}" y2="{y0 + 22}" stroke="{TEAL}" stroke-width="1.6"/>')
    width = len(items) * (w + gap) - gap
    return ''.join(out) + view_title(x0, y0 + 80, width, 2, 'D-101', 'Head assembly, in this order from the hose bib', 'Not to scale'), width


def sheet(g, ft_, gg):
    t = M._takeoff()['takeoff']; d = t['drip']; R = M.R['drip']
    svg_plan, ybot = plan(g, ft_, gg)
    head, hw = head_detail(60, ybot + 40)   # right under the plan
    svg = [svg_plan, head]
    rows = [[esc(c['item']), f'{c["qty"]:g} {esc(c["unit"])}', esc(c['from'])] for c in t['counts'] if c['scope'] == 'water']
    basis = R['basis'].get('cite', '')
    kn = keynotes([
        (1, f'½" mainline from the gate down the main path, {d["mainlineFt"]} ft including {R["leadFt"]["value"]:g} ft lead from the hose bib. Tee and riser to each bed.'),
        (2, 'Head assembly at the hose bib or the gate, see detail 2.'),
        (3, f'Emitter tubing, 12" emitter spacing, {R["emitterRunsPerWoodBed"]} runs per bed, end caps at the far end. {d["runs"]} runs, {d["emitterFt"]} ft in all.'),
    ])
    notes = [f'Emitter spacing and runs per bed follow {esc(basis)}.' if basis else 'Emitter spacing and runs per bed: practical choice.',
             'Lay the drip after the beds are built and filled. Pin emitter tubing on the soil, under mulch.',
             'Flush the mainline before capping the ends. Drain the lines and bring the timer in before the first hard freeze. ' + pc(),
             'Water early in the day. Check that every emitter drips on the first run and after any repair.']
    html = notes_col(1240, 40, 296, [('General notes', numbered(gn_items())), ('Keynotes', kn), ('Materials', table(['Item', 'Qty', 'Note'], rows, ['44%', '18%', '38%'])), ('Notes', numbered(notes))])
    lvl = f'Drip · {d["feeds"]} beds, {d["runs"]} emitter runs'
    return page('D-101 Drip irrigation', sheet_frame(''.join(svg), html, S.tb(g, 'D-101', 'Drip irrigation', lvl)))
