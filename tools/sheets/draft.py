# Small architectural drafting kit: SVG strings, inches in, px out.
import math, html as H
SANS="'Geist', 'Helvetica Neue', Arial, sans-serif"; SERIF="'Instrument Serif', Georgia, serif"
INK='#141A19'; RED='#C2410C'; GREY='#6B7774'; LIGHT='#9AA6A3'
LW={'cut':2.4,'heavy':1.6,'med':1.1,'light':0.7,'dim':0.6,'hair':0.4}
def esc(t): return H.escape(str(t))
def fmt_ft(inches):
    inches=round(inches*8)/8
    f=int(inches//12); i=inches-f*12
    def frac(x):
        w=int(x); r=x-w
        fr={0:'',0.125:' 1/8',0.25:' 1/4',0.375:' 3/8',0.5:' 1/2',0.625:' 5/8',0.75:' 3/4',0.875:' 7/8'}[round(r*8)/8]
        return f'{w}{fr}'
    return f"{f}'-{frac(i)}\"" if f else f'{frac(i)}"'

# Architectural scales on a 24x36 sheet drawn 1800 px wide: 50 px per paper inch.
SCALES=[(50/12*f,l) for f,l in [(1/8,'1/8"'),(3/16,'3/16"'),(1/4,'1/4"'),(3/8,'3/8"'),(1/2,'1/2"'),(3/4,'3/4"'),(1,'1"'),(1.5,'1 1/2"'),(3,'3"')]]
def std(s,mode='near'):
    """Snap a px-per-inch scale to a real architectural scale."""
    if mode=='floor':
        c=[x for x,_ in SCALES if x<=s*1.0001]; return c[-1] if c else SCALES[0][0]
    return min((x for x,_ in SCALES),key=lambda x:abs(x-s))
def lab(v):
    s=v.s if hasattr(v,'s') else v
    for x,l in SCALES:
        if abs(x-s)<1e-6: return l+" = 1'-0\""
    raise ValueError(f'non-standard scale {s}')

class View:
    """A drawing view: origin (ox,oy) px at model (0,0); s px per inch (snapped to a real scale); y up in model."""
    def __init__(s,ox,oy,scale,mode='near'): s.ox,s.oy,s.s=ox,oy,std(scale,mode); s.out=[]
    def P(s,x,y): return (s.ox+x*s.s, s.oy-y*s.s)
    def add(s,t): s.out.append(t)
    def line(s,x1,y1,x2,y2,w='med',col=INK,dash=None):
        a,b=s.P(x1,y1),s.P(x2,y2)
        d=f' stroke-dasharray="{dash}"' if dash else ''
        s.add(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{col}" stroke-width="{LW[w]}"{d} stroke-linecap="round"/>')
    def poly(s,pts,w='med',fill='none',col=INK,dash=None,closed=True):
        q=' '.join(f'{s.P(x,y)[0]:.1f},{s.P(x,y)[1]:.1f}' for x,y in pts)
        d=f' stroke-dasharray="{dash}"' if dash else ''
        tag='polygon' if closed else 'polyline'
        s.add(f'<{tag} points="{q}" fill="{fill}" stroke="{col}" stroke-width="{LW[w]}"{d} stroke-linejoin="round"/>')
    def rect(s,x,y,w_,h_,w='med',fill='none',col=INK,dash=None):
        s.poly([(x,y),(x+w_,y),(x+w_,y+h_),(x,y+h_)],w,fill,col,dash)
    def circle(s,x,y,r_in,w='med',fill='none',col=INK):
        c=s.P(x,y); s.add(f'<circle cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="{r_in*s.s:.1f}" fill="{fill}" stroke="{col}" stroke-width="{LW[w]}"/>')
    def text(s,x,y,t,size=10,anchor='start',weight=400,col=INK,dx=0,dy=0,rot=0):
        c=s.P(x,y); X,Y=c[0]+dx,c[1]+dy
        tr=f' transform="rotate({rot} {X:.1f} {Y:.1f})"' if rot else ''
        s.add(f'<text x="{X:.1f}" y="{Y:.1f}" font-family="{SANS}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{col}" letter-spacing="0.02em"{tr}>{esc(t)}</text>')
    def hatch(s,x,y,w_,h_,kind,clip_id):
        """Fill a model rectangle with a named hatch pattern."""
        a=s.P(x,y+h_); W=w_*s.s; Hh=h_*s.s
        s.add(f'<rect x="{a[0]:.1f}" y="{a[1]:.1f}" width="{W:.1f}" height="{Hh:.1f}" fill="url(#{kind})" stroke="none"/>')
    def dim(s,x1,y1,x2,y2,off,label=None,size=9.5,ext=True,at=0.5):
        """Dimension string between two model points, offset (in px) perpendicular, architectural ticks.
        at: where the text sits along the line (0..1 from the lower/left end), to slide it clear of a leader."""
        # normalise: vertical dims run upward, others run rightward, so +off = right / below
        if (abs(x2-x1)<1e-9 and y2<y1) or (abs(x2-x1)>=1e-9 and x2<x1): x1,y1,x2,y2=x2,y2,x1,y1
        a,b=s.P(x1,y1),s.P(x2,y2)
        dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1
        nx,ny=-dy/L,dx/L
        A=(a[0]+nx*off,a[1]+ny*off); B=(b[0]+nx*off,b[1]+ny*off)
        sg=1 if off>0 else -1
        if ext:
            for p,q in ((a,A),(b,B)):
                s.add(f'<line class="dim" x1="{p[0]+nx*4*sg:.1f}" y1="{p[1]+ny*4*sg:.1f}" x2="{q[0]+nx*5*sg:.1f}" y2="{q[1]+ny*5*sg:.1f}" stroke="{INK}" stroke-width="{LW["hair"]}"/>')
        s.add(f'<line class="dim" x1="{A[0]-dx/L*6:.1f}" y1="{A[1]-dy/L*6:.1f}" x2="{B[0]+dx/L*6:.1f}" y2="{B[1]+dy/L*6:.1f}" stroke="{INK}" stroke-width="{LW["dim"]}"/>')
        for p in (A,B):  # 45-degree architectural ticks
            ux,uy=dx/L,dy/L; tx,ty=(ux+nx)*4,(uy+ny)*4
            s.add(f'<line x1="{p[0]-tx:.1f}" y1="{p[1]-ty:.1f}" x2="{p[0]+tx:.1f}" y2="{p[1]+ty:.1f}" stroke="{INK}" stroke-width="1.1"/>')
        lab=label if label is not None else fmt_ft(math.hypot(x2-x1,y2-y1))
        ang=math.degrees(math.atan2(dy,dx))
        if ang>90: ang-=180
        if ang<=-90: ang+=180
        mx,my=A[0]+(B[0]-A[0])*at,A[1]+(B[1]-A[1])*at
        # text sits on the outside of the dimension line
        tx,ty=mx+nx*(sg*7),my+ny*(sg*7)
        base='auto' if sg*ny<=0 or abs(ny)<0.01 else 'hanging'
        if abs(ang)<1:  # horizontal
            base='auto' if off<0 else 'hanging'; tx,ty=mx,my+(-4 if off<0 else 4)
        elif abs(abs(ang)-90)<1:
            tx=mx+(-4 if off<0 else 4); ty=my
            s.add(f'<text class="dimt" x="{tx:.1f}" y="{ty:.1f}" font-family="{SANS}" font-size="{size}" text-anchor="middle" dominant-baseline="{"auto" if off<0 else "hanging"}" fill="{INK}" transform="rotate(-90 {tx:.1f} {ty:.1f})">{esc(lab)}</text>')
            return
        s.add(f'<text class="dimt" x="{tx:.1f}" y="{ty:.1f}" font-family="{SANS}" font-size="{size}" text-anchor="middle" dominant-baseline="{base}" fill="{INK}" transform="rotate({ang:.1f} {tx:.1f} {ty:.1f})">{esc(lab)}</text>')
    def key(s,x,y,n,tx,ty):
        """Keynote: leader from model point (x,y) to a numbered square at px offset (tx,ty)."""
        a=s.P(x,y); b=(a[0]+tx,a[1]+ty); e=clip_box(a,b,9)
        s.add(f'<circle cx="{a[0]:.1f}" cy="{a[1]:.1f}" r="1.8" fill="{INK}"/>'+leader([a,e]))
        s.add(f'<rect x="{b[0]-9:.1f}" y="{b[1]-9:.1f}" width="18" height="18" fill="#fff" stroke="{INK}" stroke-width="0.9"/><text x="{b[0]:.1f}" y="{b[1]+3.6:.1f}" font-family="{SANS}" font-size="10" font-weight="600" text-anchor="middle" fill="{INK}">{n}</text>')
    def svg(s): return ''.join(s.out)

def leader(pts, w=None):
    """A leader line (class ldr): S-LEADERS checks it never crosses text, and dim_breaks() opens any dimension or
    extension line it crosses (Jason's redline on F-501, 2026-12-03: typical on all sheets)."""
    q=' '.join(f'{x:.1f},{y:.1f}' for x,y in pts)
    return f'<polyline class="ldr" points="{q}" fill="none" stroke="{INK}" stroke-width="{w or LW["hair"]}"/>'

def clip_box(a,b,h):
    """End point of a leader from a toward b, stopped at the edge of a square of half-size h centred on b."""
    dx,dy=a[0]-b[0],a[1]-b[1]; m=max(abs(dx),abs(dy))
    if m<=h: return b
    return (b[0]+dx*h/m, b[1]+dy*h/m)

def clip_circle(a,b,r):
    """End point of a leader from a toward b, stopped at a circle of radius r centred on b."""
    dx,dy=a[0]-b[0],a[1]-b[1]; L=math.hypot(dx,dy) or 1
    if L<=r: return b
    return (b[0]+dx*r/L, b[1]+dy*r/L)

def _segs(pts): return list(zip(pts,pts[1:]))

def _cross(p,q,a,b):
    """Parameter t on p-q where it crosses a-b (both segments), or None."""
    r=(q[0]-p[0],q[1]-p[1]); s=(b[0]-a[0],b[1]-a[1]); d=r[0]*s[1]-r[1]*s[0]
    if abs(d)<1e-9: return None
    t=((a[0]-p[0])*s[1]-(a[1]-p[1])*s[0])/d; u=((a[0]-p[0])*r[1]-(a[1]-p[1])*r[0])/d
    return t if 0<t<1 and 0.02<u<0.98 else None

def dim_breaks(svg, gap=3.0):
    """Open a small gap in every dimension or extension line where a leader crosses it (dim break)."""
    import re
    lds=[]
    for m in re.finditer(r'<polyline class="ldr" points="([^"]+)"',svg):
        pts=[tuple(map(float,p.split(','))) for p in m.group(1).split()]
        lds+= _segs(pts)
    if not lds: return svg
    def fix(m):
        x1,y1,x2,y2=(float(m.group(i)) for i in range(1,5)); p,q=(x1,y1),(x2,y2)
        L=math.hypot(x2-x1,y2-y1)
        if L<1: return m.group(0)
        ts=sorted(t for a,b in lds for t in [_cross(p,q,a,b)] if t is not None)
        if not ts: return m.group(0)
        g=gap/L; cuts=[0.0]
        for t in ts: cuts+= [t-g,t+g]
        cuts.append(1.0); out=[]
        for t0,t1 in zip(cuts[::2],cuts[1::2]):
            if t1-t0<=1e-6: continue
            out.append(f'<line class="dim" x1="{x1+(x2-x1)*t0:.1f}" y1="{y1+(y2-y1)*t0:.1f}" x2="{x1+(x2-x1)*t1:.1f}" y2="{y1+(y2-y1)*t1:.1f}"{m.group(5)}/>')
        return ''.join(out)
    return re.sub(r'<line class="dim" x1="([-\d.]+)" y1="([-\d.]+)" x2="([-\d.]+)" y2="([-\d.]+)"([^/]*)/>',fix,svg)

def bubble(x, y, n, sheet, r=13):
    """Detail reference bubble: number over sheet."""
    return (f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="#fff" stroke="{INK}" stroke-width="1.1"/><line x1="{x - r:.1f}" y1="{y:.1f}" x2="{x + r:.1f}" y2="{y:.1f}" stroke="{INK}" stroke-width="0.8"/>'
            f'<text x="{x:.1f}" y="{y - 3:.1f}" font-family="{SANS}" font-size="9.5" font-weight="600" text-anchor="middle" fill="{INK}">{n}</text>'
            f'<text x="{x:.1f}" y="{y + 9.5:.1f}" font-family="{SANS}" font-size="7" text-anchor="middle" fill="{INK}">{esc(sheet)}</text>')

def callout_box(x0, y0, x1, y1, bx, by, n, sheet, r=13):
    """Enlarged-detail callout (Jason's redline 2026-12-03): dotted rectangle with radius corners around the part of a
    view drawn larger elsewhere, a leader from the nearest point of the box to the bubble at (bx, by), all in px."""
    x0, x1 = sorted((x0, x1)); y0, y1 = sorted((y0, y1))
    ex = min(max(bx, x0), x1); ey = min(max(by, y0), y1)
    if x0 < bx < x1 and y0 < by < y1: ex = x1
    a = clip_circle((ex, ey), (bx, by), r)
    return (f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{x1 - x0:.1f}" height="{y1 - y0:.1f}" rx="6" ry="6" fill="none" stroke="{INK}" stroke-width="0.9" stroke-dasharray="1.6 2.4" stroke-linecap="round"/>'
            + leader([(ex, ey), a]) + bubble(bx, by, n, sheet, r))

def section_cut(x0, y0, x1, y1, n, sheet, look=(0, 1), r=13):
    """Section or plan cut drawn on another view: chain line from (x0,y0) to (x1,y1) px, a bubble at each end with a
    solid arrow pointing the way the view looks (look = unit vector in px, e.g. (0, 1) = looking down the sheet)."""
    lx, ly = look; out = [f'<line x1="{x0:.1f}" y1="{y0:.1f}" x2="{x1:.1f}" y2="{y1:.1f}" stroke="{INK}" stroke-width="0.9" stroke-dasharray="10 3 2 3"/>']
    L = math.hypot(x1 - x0, y1 - y0) or 1; ux, uy = (x1 - x0) / L, (y1 - y0) / L
    for (x, y, sg) in ((x0, y0, -1), (x1, y1, 1)):
        cx, cy = x + ux * sg * (r + 2), y + uy * sg * (r + 2)
        tip = (cx + lx * (r + 9), cy + ly * (r + 9)); px_, py_ = -ly * r, lx * r
        out.append(f'<path d="M{cx + px_:.1f} {cy + py_:.1f} L{tip[0]:.1f} {tip[1]:.1f} L{cx - px_:.1f} {cy - py_:.1f} Z" fill="{INK}"/>' + bubble(cx, cy, n, sheet, r))
    return ''.join(out)

def defs():
    return f'''<defs>
<pattern id="earth" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 14 L14 0 M-3 3 L3 -3 M11 17 L17 11" stroke="{INK}" stroke-width="0.5"/><path d="M0 7 L7 0" stroke="{INK}" stroke-width="0.5"/></pattern>
<pattern id="gravel" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#fff"/><circle cx="3" cy="3" r="1.6" fill="none" stroke="{INK}" stroke-width="0.5"/><circle cx="9" cy="8" r="2" fill="none" stroke="{INK}" stroke-width="0.5"/><circle cx="4" cy="10" r="0.9" fill="{INK}"/></pattern>
<pattern id="concrete" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#fff"/><circle cx="4" cy="5" r="0.9" fill="{INK}"/><circle cx="11" cy="3" r="0.6" fill="{INK}"/><path d="M8 11 l3 -1 l-1 3 z" fill="none" stroke="{INK}" stroke-width="0.5"/><circle cx="13" cy="13" r="0.7" fill="{INK}"/></pattern>
<pattern id="soil" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#fff"/><circle cx="2" cy="2" r="0.7" fill="{INK}"/><circle cx="7" cy="6" r="0.7" fill="{INK}"/><circle cx="4" cy="8.5" r="0.5" fill="{INK}"/></pattern>
<pattern id="wood" width="40" height="6" patternUnits="userSpaceOnUse"><path d="M0 3 C10 1, 20 5, 40 3" fill="none" stroke="{LIGHT}" stroke-width="0.5"/></pattern>
<pattern id="mesh" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0 H6 V6" fill="none" stroke="{INK}" stroke-width="0.45"/></pattern>
<pattern id="mesh2" width="10" height="10" patternUnits="userSpaceOnUse"><path d="M0 0 H10 V10" fill="none" stroke="{INK}" stroke-width="0.45"/></pattern>
<pattern id="hex" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M0 3 L2 0 H5 L7 3 L5 6 H2 Z" fill="none" stroke="{INK}" stroke-width="0.4"/></pattern>
<pattern id="panel" width="16" height="12" patternUnits="userSpaceOnUse"><path d="M0 0 H16 V12" fill="none" stroke="{INK}" stroke-width="0.7"/></pattern>
</defs>'''

def endgrain(cx,cy,w,h):
    """Lumber in section: box with diagonal X, as drawn on architectural sections."""
    x,y=cx-w/2,cy-h/2
    return f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="#fff" stroke="{INK}" stroke-width="{LW["cut"]}"/><line x1="{x:.1f}" y1="{y:.1f}" x2="{x+w:.1f}" y2="{y+h:.1f}" stroke="{INK}" stroke-width="0.6"/><line x1="{x+w:.1f}" y1="{y:.1f}" x2="{x:.1f}" y2="{y+h:.1f}" stroke="{INK}" stroke-width="0.6"/>'

def view_title(x,y,w,num,sheet,title,scale):
    """Detail bubble (number over sheet), title, scale, rule. (x,y) is the top-left of the title block."""
    return (f'<g><circle cx="{x+18}" cy="{y+18}" r="17" fill="#fff" stroke="{INK}" stroke-width="1.4"/><line x1="{x+1}" y1="{y+18}" x2="{x+35}" y2="{y+18}" stroke="{INK}" stroke-width="0.9"/>'
            f'<text x="{x+18}" y="{y+14}" font-family="{SANS}" font-size="12" font-weight="600" text-anchor="middle" fill="{INK}">{num}</text>'
            f'<text x="{x+18}" y="{y+30}" font-family="{SANS}" font-size="8.5" text-anchor="middle" fill="{INK}">{esc(sheet)}</text>'
            f'<text x="{x+46}" y="{y+16}" font-family="{SANS}" font-size="13" font-weight="600" fill="{INK}" letter-spacing="0.06em">{esc(title.upper())}</text>'
            f'<line x1="{x+46}" y1="{y+22}" x2="{x+w}" y2="{y+22}" stroke="{INK}" stroke-width="1.6"/>'
            f'<text x="{x+46}" y="{y+34}" font-family="{SANS}" font-size="9.5" fill="{GREY}" letter-spacing="0.04em">SCALE: {esc(scale)}</text></g>')

def section_mark(x,y,letter,sheet,direction='up'):
    rot={'up':0,'down':180,'left':-90,'right':90}[direction]
    return (f'<g transform="translate({x:.1f} {y:.1f})"><g transform="rotate({rot})"><path d="M-13 0 A13 13 0 0 1 13 0 L0 -20 Z" fill="{INK}"/></g><circle r="13" fill="#fff" stroke="{INK}" stroke-width="1.2"/><line x1="-13" y1="0" x2="13" y2="0" stroke="{INK}" stroke-width="0.8"/>'
            f'<text y="-2.5" font-family="{SANS}" font-size="9.5" font-weight="600" text-anchor="middle" fill="{INK}">{letter}</text><text y="9.5" font-family="{SANS}" font-size="7" text-anchor="middle" fill="{INK}">{esc(sheet)}</text></g>')

def north(x,y):
    return f'<g transform="translate({x} {y})"><circle r="16" fill="none" stroke="{INK}" stroke-width="1"/><path d="M0 -22 L6 4 L0 0 L-6 4 Z" fill="{INK}"/><text y="30" font-family="{SANS}" font-size="10" font-weight="600" text-anchor="middle" fill="{INK}">N</text></g>'
