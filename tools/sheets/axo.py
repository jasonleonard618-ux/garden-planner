"""Isometric drafting kit for the exploded views (M7c, 2026-12-06).

World inches, x east along the part, y toward the viewer's left-front, z up; the viewer looks from +x +y +z, so the
faces facing +x, +y and +z are the visible ones. Boxes are sorted back to front by their bounding boxes (painter's
order), the same method as the Build-step drawings in construction-set/drawings/iso.py, redrawn in the sheet style:
ink lines, light washes, keynote squares and leaders from draft.py so S-LABELS and S-LEADERS check them."""
import math
from draft import INK, RED, GREY, LIGHT, LW, SANS, esc, leader, clip_box

C30 = math.cos(math.radians(30))
WOOD = ('#FBF8F1', '#F1E9DA', '#E5D9C2')      # top, +x face, +y face
CEDAR = ('#F8F0E2', '#EADBC0', '#DCC8A6')
PT = ('#F1F1E6', '#E1E2D2', '#D0D2BE')
STEEL = ('#C9CFCD', '#9AA6A3', '#7E8A87')
CONC = ('#EEEDEA', '#E2E0DB', '#D4D2CB')


class Scene:
    def __init__(self):
        self.s, self.ox, self.oy = 1.0, 0.0, 0.0
        self.items = []    # (bbox, fn(scene) -> svg)
        self.under = []    # fn: drawn first (ground)
        self.over = []     # fn: drawn last (assembly lines, dims)
        self.anchors = []  # (n, world point, side 'L'/'R')
        self.pts = []      # world points that bound the drawing (for fitting)

    # ---- projection
    def P(self, x, y, z):
        return (self.ox + (x - y) * C30 * self.s, self.oy + ((x + y) * 0.5 - z) * self.s)

    def raw(self, x, y, z):
        return ((x - y) * C30, (x + y) * 0.5 - z)

    def fit(self, x0, y0, x1, y1):
        """Scale and place the drawing to fill the px box (x0, y0)-(x1, y1), centred."""
        ps = [self.raw(*p) for p in self.pts]
        ax0 = min(p[0] for p in ps); ax1 = max(p[0] for p in ps); ay0 = min(p[1] for p in ps); ay1 = max(p[1] for p in ps)
        self.s = min((x1 - x0) / (ax1 - ax0), (y1 - y0) / (ay1 - ay0))
        self.ox = (x0 + x1) / 2 - (ax0 + ax1) / 2 * self.s
        self.oy = (y0 + y1) / 2 - (ay0 + ay1) / 2 * self.s
        return self.s

    def need_scale(self, w, h):
        ps = [self.raw(*p) for p in self.pts]
        return min(w / (max(p[0] for p in ps) - min(p[0] for p in ps)), h / (max(p[1] for p in ps) - min(p[1] for p in ps)))

    def place(self, s, cx, cy):
        """Fixed scale s, centred on px (cx, cy); used so every view on one sheet shares one scale."""
        ps = [self.raw(*p) for p in self.pts]
        ax0 = min(p[0] for p in ps); ax1 = max(p[0] for p in ps); ay0 = min(p[1] for p in ps); ay1 = max(p[1] for p in ps)
        self.s = s; self.ox = cx - (ax0 + ax1) / 2 * s; self.oy = cy - (ay0 + ay1) / 2 * s

    # ---- svg helpers (evaluated at render time, after fit)
    def _pts(self, ps):
        return ' '.join(f'{a:.1f},{b:.1f}' for a, b in (self.P(*p) for p in ps))

    def poly(self, ps, fill='none', col=INK, w=0.8, dash=None, op=None):
        d = f' stroke-dasharray="{dash}"' if dash else ''
        o = f' fill-opacity="{op}"' if op is not None else ''
        return f'<polygon points="{self._pts(ps)}" fill="{fill}"{o} stroke="{col}" stroke-width="{w}" stroke-linejoin="round"{d}/>'

    def seg(self, a, b, col=INK, w=0.5, dash=None):
        (x1, y1), (x2, y2) = self.P(*a), self.P(*b)
        d = f' stroke-dasharray="{dash}"' if dash else ''
        return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{col}" stroke-width="{w}" stroke-linecap="round"{d}/>'

    # ---- solids
    def box(self, x0, y0, z0, x1, y1, z1, pal=WOOD, grain=None, w=0.8, n=None, side='R', at=None):
        """A prism. grain 'x'/'y'/'z' draws grain lines on the long visible faces. n: keynote tag anchored at `at`
        (a world point; default the middle of the +y face)."""
        self.pts += [(x0, y0, z0), (x1, y1, z1), (x0, y1, z0), (x1, y0, z1), (x0, y1, z1), (x1, y0, z0)]

        def draw(sc):
            o = [sc.poly([(x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)], pal[0], w=w),
                 sc.poly([(x1, y0, z0), (x1, y1, z0), (x1, y1, z1), (x1, y0, z1)], pal[1], w=w),
                 sc.poly([(x0, y1, z0), (x1, y1, z0), (x1, y1, z1), (x0, y1, z1)], pal[2], w=w)]
            if grain:
                h = z1 - z0; k = max(1, min(4, int(h / 2.6)))
                for i in range(1, k + 1):
                    z = z0 + h * i / (k + 1)
                    if grain == 'x' and x1 - x0 > 6: o.append(sc.seg((x0 + 2, y1, z), (x1 - 2, y1, z), LIGHT, 0.4))
                    if grain == 'y' and y1 - y0 > 6: o.append(sc.seg((x1, y0 + 2, z), (x1, y1 - 2, z), LIGHT, 0.4))
                if grain == 'z' and h > 6:
                    for f in (0.35, 0.68):
                        o.append(sc.seg((x0 + (x1 - x0) * f, y1, z0 + 1), (x0 + (x1 - x0) * f, y1, z1 - 1), LIGHT, 0.4))
            return ''.join(o)
        self.items.append(((x0, y0, z0, x1, y1, z1), draw))
        if n is not None:
            self.anchors.append((n, at or ((x0 + x1) / 2, y1, (z0 + z1) / 2), side))

    def prism(self, base, z0, z1, pal=WOOD, w=0.8):
        """Vertical prism over a convex polygon `base` [(x, y), ...] counter-clockwise seen from above."""
        xs = [p[0] for p in base]; ys = [p[1] for p in base]
        self.pts += [(x, y, z) for x, y in base for z in (z0, z1)]

        def draw(sc):
            o = [sc.poly([(x, y, z1) for x, y in base], pal[0], w=w)]
            for (ax, ay), (bx, by) in zip(base, base[1:] + base[:1]):
                nx, ny = by - ay, -(bx - ax)          # outward normal of a CCW polygon
                if nx + ny > 1e-9:
                    o.append(sc.poly([(ax, ay, z0), (bx, by, z0), (bx, by, z1), (ax, ay, z1)], pal[1] if nx > ny else pal[2], w=w))
            return ''.join(o)
        self.items.append(((min(xs), min(ys), z0, max(xs), max(ys), z1), draw))

    def add(self, bbox, fn, pts=()):
        self.items.append((bbox, fn)); self.pts += list(pts)

    # ---- painter's order
    def render(self):
        n = len(self.items); eps = 0.01
        before = [set() for _ in range(n)]

        def behind(a, b):
            return a[3] <= b[0] + eps or a[4] <= b[1] + eps or a[5] <= b[2] + eps
        for i in range(n):
            for j in range(n):
                if i != j and behind(self.items[i][0], self.items[j][0]) and not behind(self.items[j][0], self.items[i][0]):
                    before[j].add(i)
        done, order = set(), []

        def visit(i, stack=()):
            if i in done or i in stack: return
            for k in sorted(before[i]): visit(k, stack + (i,))
            done.add(i); order.append(i)
        for i in range(n): visit(i)
        return (''.join(f(self) for f in self.under) + ''.join(self.items[i][1](self) for i in order)
                + ''.join(f(self) for f in self.over))

    # ---- annotation
    def assembly(self, pairs):
        """Dashed assembly lines: each piece's corner to where it lands."""
        self.over.append(lambda sc: ''.join(sc.seg(a, b, GREY, 0.6, '3 3') for a, b in pairs))

    def dim(self, a, b, off, text, size=9.5):
        """Dimension a-b, both moved by world vector off, with 45-degree ticks and text along the line."""
        self.pts += [tuple(a[i] + off[i] for i in range(3)), tuple(b[i] + off[i] for i in range(3))]   # dims stay inside the view
        def draw(sc):
            A = tuple(a[i] + off[i] for i in range(3)); B = tuple(b[i] + off[i] for i in range(3))
            (x1, y1), (x2, y2) = sc.P(*A), sc.P(*B)
            ang = math.degrees(math.atan2(y2 - y1, x2 - x1))
            if ang > 90: ang -= 180
            if ang <= -90: ang += 180
            L = math.hypot(x2 - x1, y2 - y1) or 1; ux, uy = (x2 - x1) / L, (y2 - y1) / L
            nx, ny = -uy, ux
            o = [sc.seg(a, A, INK, LW['hair']), sc.seg(b, B, INK, LW['hair']),
                 f'<line class="dim" x1="{x1 - ux * 5:.1f}" y1="{y1 - uy * 5:.1f}" x2="{x2 + ux * 5:.1f}" y2="{y2 + uy * 5:.1f}" stroke="{INK}" stroke-width="{LW["dim"]}"/>']
            for px, py in ((x1, y1), (x2, y2)):
                tx, ty = (ux + nx) * 4, (uy + ny) * 4
                o.append(f'<line x1="{px - tx:.1f}" y1="{py - ty:.1f}" x2="{px + tx:.1f}" y2="{py + ty:.1f}" stroke="{INK}" stroke-width="1.1"/>')
            mx, my = (x1 + x2) / 2, (y1 + y2) / 2
            # text on the side of the line away from the part (screen-up for slanted lines)
            sg = -1 if ny > 0 else 1
            tx, ty = mx + nx * 6 * sg, my + ny * 6 * sg
            o.append(f'<text class="dimt" x="{tx:.1f}" y="{ty:.1f}" font-family="{SANS}" font-size="{size}" text-anchor="middle" '
                     f'fill="{INK}" stroke="#fff" stroke-width="3" paint-order="stroke" transform="rotate({ang:.1f} {tx:.1f} {ty:.1f})">{esc(text)}</text>')
            return ''.join(o)
        self.over.append(draw)

    def tags(self, x_left, x_right, top, bottom, gap=30, coral=False):
        """Keynote squares in two columns (left and right of the view), leaders straight to each anchor dot.
        Squares never overlap; leaders are draft.leader() lines so S-LEADERS checks them."""
        out = []
        for side, cx in (('L', x_left), ('R', x_right)):
            grp = sorted([a for a in self.anchors if a[2] == side], key=lambda a: self.P(*a[1])[1])
            ys = []
            for a in grp:
                y = min(max(self.P(*a[1])[1], top), bottom)
                if ys and y < ys[-1] + gap: y = ys[-1] + gap
                ys.append(y)
            for i in range(len(ys) - 1, -1, -1):
                lim = bottom if i == len(ys) - 1 else ys[i + 1] - gap
                if ys[i] > lim: ys[i] = lim
            for (n, p, _), y in zip(grp, ys):
                ax, ay = self.P(*p); b = (cx, y); e = clip_box((ax, ay), b, 9)
                out.append(f'<circle cx="{ax:.1f}" cy="{ay:.1f}" r="1.8" fill="{INK}"/>' + leader([(ax, ay), e]))
                if coral:   # storyboard screens: coral numbered circles, matching the parts list beside the drawing
                    out.append(f'<circle cx="{cx:.1f}" cy="{y:.1f}" r="10" fill="#FF6F47"/><text x="{cx:.1f}" y="{y + 4:.1f}" font-family="\'IBM Plex Mono\', ui-monospace, Menlo, monospace" '
                               f'font-size="11" text-anchor="middle" fill="#2A0E05">{n}</text>')
                    continue
                out.append(f'<rect x="{cx - 9:.1f}" y="{y - 9:.1f}" width="18" height="18" fill="#fff" stroke="{INK}" stroke-width="0.9"/>'
                           f'<text x="{cx:.1f}" y="{y + 3.6:.1f}" font-family="{SANS}" font-size="10" font-weight="600" text-anchor="middle" fill="{INK}">{n}</text>')
        return ''.join(out)


def grid_plane(sc, x0, x1, y, z0, z1, dx, dz, col=INK, w=0.35):
    """Mesh in a vertical plane y = const (welded wire, cattle panel, hardware cloth)."""
    o = []
    x = x0
    while x <= x1 + 1e-6: o.append(sc.seg((x, y, z0), (x, y, z1), col, w)); x += dx
    z = z0
    while z <= z1 + 1e-6: o.append(sc.seg((x0, y, z), (x1, y, z), col, w)); z += dz
    return ''.join(o)


def hex_plane(sc, x0, x1, y, z0, z1, d=3.0, col=INK, w=0.3):
    """1 in hex (poultry) mesh shown as a fine diagonal lattice in a vertical plane."""
    o = []; L = x1 - x0; H = z1 - z0; k = -H
    while k < L:
        a = max(0, -k); b = min(H, L - k)
        if b > a: o.append(sc.seg((x0 + k + a, y, z0 + a), (x0 + k + b, y, z0 + b), col, w))
        a2 = max(0, k + H - L); b2 = min(H, k + H)
        if b2 > a2: o.append(sc.seg((x0 + k + H - a2, y, z0 + a2), (x0 + k + H - b2, y, z0 + b2), col, w))
        k += d
    return ''.join(o)


def flat_grid(sc, x0, x1, y0, y1, z, d, col=INK, w=0.3):
    """Mesh lying flat (the apron)."""
    o = []; x = x0
    while x <= x1 + 1e-6: o.append(sc.seg((x, y0, z), (x, y1, z), col, w)); x += d
    y = y0
    while y <= y1 + 1e-6: o.append(sc.seg((x0, y, z), (x1, y, z), col, w)); y += d
    return ''.join(o)
