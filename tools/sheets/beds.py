import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheets import *
TIERS={'good':dict(no='B-101',name='Good',courses=1,liner=False,cap=False,stain=False),
       'better':dict(no='B-102',name='Better',courses=2,liner=True,cap=False,stain=False),
       'best':dict(no='B-103',name='Best',courses=2,liner=True,cap=True,stain=True)}
INDEX=[('G-001','Cover, site plan'),('B-101','Bed, good'),('B-102','Bed, better'),('B-103','Bed, best'),('F-101','Fence, good'),('F-102','Fence, better'),('F-103','Fence, best'),('F-104','Fence, excellent'),('F-501','Gate details')]

def bed_sheet(k):
    t=TIERS[k]; no=t['no']; h=t['courses']*9.25; cap=t['cap']
    RG=RULES['bed']['woodRimGap']['value']   # D6: soil 1 in below the top board
    svg=[]; html=[]
    # ---------- 1 PLAN ----------
    v=View(130,390,4.3)
    if cap:
        v.poly([(-2.5,-2.5),(98.5,-2.5),(98.5,50.5),(-2.5,50.5)],'med',fill='#F6F1E8')
        v.poly([(3,3),(93,3),(93,45),(3,45)],'med',fill='#fff')
        for (a,b) in [((-2.5,-2.5),(3,3)),((98.5,-2.5),(93,3)),((98.5,50.5),(93,45)),((-2.5,50.5),(3,45))]: v.line(*a,*b,'light')
    else:
        v.rect(0,0,96,1.5,'cut',fill='#fff'); v.rect(0,46.5,96,1.5,'cut',fill='#fff')
        v.rect(0,1.5,1.5,45,'cut',fill='#fff'); v.rect(94.5,1.5,1.5,45,'cut',fill='#fff')
    for (x,y) in [(1.5,1.5),(91,1.5),(1.5,43),(91,43)]:
        v.rect(x,y,3.5,3.5,'med',fill='#fff', dash='3 2' if cap else None)
    if t['liner']: v.rect(1.9,1.9,92.2,44.2,'light',col=RED,dash='5 3')
    for y in (12,24,36): v.line(6,y,90,y,'light',col=GREY,dash='2 3')
    v.dim(0,0,96,0,40 if cap else 30); v.dim(0,0,0,48,-40 if cap else -30)
    v.dim(1.5,48,94.5,48,-(36 if cap else 30)); v.dim(96,1.5,96,46.5,40 if cap else 30)
    if cap: v.dim(-2.5,50.5,98.5,50.5,-62)
    v.key(62,47.25 if not cap else 49,1,0,-90 if cap else -70)
    v.key(95.25,30,2,84,0)
    v.key(3.25,3.25,3,-84,20)
    if t['liner']: v.key(60,1.9,5,0,78 if cap else 64)
    v.key(70,24,9,40,-28)
    if cap: v.key(98.5,10,7,84,30)
    # section cut A at x=48, looking east (arrow right)
    a=v.P(30,-16); b=v.P(30,66)
    svg.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{INK}" stroke-width="1" stroke-dasharray="14 4 3 4"/>')
    svg.append(section_mark(a[0],a[1]+20,'A',no,'right')); svg.append(section_mark(b[0],b[1]-20,'A',no,'right'))
    # detail callout circle at corner
    c=v.P(3,3); svg.append(f'<circle cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="26" fill="none" stroke="{INK}" stroke-width="0.9" stroke-dasharray="5 3"/>')
    svg.append(f'<g transform="translate({c[0]-56:.1f} {c[1]+70:.1f})"><circle r="12" fill="#fff" stroke="{INK}"/><line x1="-12" x2="12" stroke="{INK}" stroke-width="0.7"/><text y="-2" font-family="{SANS}" font-size="9" font-weight="600" text-anchor="middle">4</text><text y="9" font-family="{SANS}" font-size="7" text-anchor="middle">{no}</text></g>'); svg.append(f'<line x1="{c[0]-18:.1f}" y1="{c[1]+19:.1f}" x2="{c[0]-48:.1f}" y2="{c[1]+60:.1f}" stroke="{INK}" stroke-width="0.6"/>')
    svg.append(north(580,90))
    svg.append(v.svg()); svg.append(view_title(40,520,560,1,no,'Plan',lab(v)))
    # ---------- 2 ELEVATION ----------
    e=View(700,330,4.3)
    e.hatch(-14,-10,124,10,'earth','x'); e.line(-14,0,110,0,'heavy')
    if cap: e.rect(-2.5,h,101,1.5,'med',fill='#F6F1E8')
    for i in range(t['courses']):
        e.rect(0,i*9.25,96,9.25,'med',fill='url(#wood)')
    for x in (1.5,91): e.rect(x,-2,3.5,h+2,'light',dash='4 3')
    for i in range(t['courses']):
        for x in (3.25,92.75):
            for z in (2.2,4.625,7.05): 
                p=e.P(x,i*9.25+z); svg_=f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="1.6" fill="{INK}"/>'; e.add(svg_)
    e.dim(0,0,96,0,60,None); e.dim(96,0,96,h,36)
    if t['courses']>1: e.dim(0,0,0,9.25,-26)
    if cap: e.dim(98.5,h,98.5,h+1.5,64,'1 1/2"')
    e.key(48,h-4.6,1,0,-(h*4.3)-40)
    e.key(92.75,4.625,4,40,46)
    e.key(3.25,-1,3,-50,22)
    e.key(30,-5,8,-160,26)
    if cap: e.key(20,h+0.75,7,-40,-26)
    if t['stain']: e.key(70,h/2,10,0,-(h*4.3)/2-50)
    svg.append(e.svg()); svg.append(view_title(640,520,560,2,no,'Elevation, long side',lab(e)))
    # ---------- 3 SECTION A ----------
    sx=View(170,980,7.2)
    sx.hatch(-14,-12,76,12,'earth','x')
    sx.hatch(1.5,0,45,h-RG,'soil','x')
    sx.line(-14,0,62,0,'heavy'); sx.line(1.5,-6,46.5,-6,'light',col=GREY,dash='6 4')
    for i in range(t['courses']):
        for x0 in (0,46.5):
            p=sx.P(x0+0.75,i*9.25+4.625); svg.append('') ; sx.add(endgrain(p[0],p[1],1.5*sx.s,9.25*sx.s))
    if cap:
        for x0 in (-2.5,45):
            p=sx.P(x0+2.75,h+0.75); sx.add(endgrain(p[0],p[1],5.5*sx.s,1.5*sx.s))
    if t['liner']:
        for x in (1.62,46.38): sx.line(x,0,x,h-0.5,'med',col=RED)
    sx.line(1.5,h-RG,46.5,h-RG,'light')
    for x in (9,24,39):
        p=sx.P(x,h-RG+0.35); sx.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="3" fill="#fff" stroke="{INK}" stroke-width="0.9"/>')
    sx.dim(1.5,h+(1.5 if cap else 0),46.5,h+(1.5 if cap else 0),-30 if not cap else -24)
    sx.dim(48,0,48,h,36 if not cap else 46); sx.dim(46.5,h-RG,46.5,h,-16,f'{RG:g}"')
    sx.dim(-2,0,-2,-6,-22,'6"')
    sx.key(0.75,h-4,1,-44,-40)
    sx.key(24,(h-RG)/2,6,0,-((h-RG)/2)*7.2+((h-RG)*7.2)+28)
    if t['liner']: sx.key(46.38,3,5,52,-10)
    sx.key(39,h-1.6,9,40,-(1.5*7.2)-34)
    sx.key(10,-6,8,-90,8)
    if cap: sx.key(-2.5+2.75,h+1.5,7,-30,-30)
    svg.append(sx.svg()); svg.append(view_title(40,1110,560,3,no,'Section A',lab(sx)))
    # ---------- 4 CORNER DETAIL (plan) ----------
    d=View(700,1010,14)
    d.rect(0,0,16,1.5,'cut',fill='#fff'); d.rect(0,1.5,1.5,14.5,'cut',fill='#fff')
    d.rect(1.5,1.5,3.5,3.5,'cut',fill='#fff')
    p=d.P(3.25,3.25); r_=1.75*d.s; d.add(f'<line x1="{p[0]-r_:.1f}" y1="{p[1]-r_:.1f}" x2="{p[0]+r_:.1f}" y2="{p[1]+r_:.1f}" stroke="{INK}" stroke-width="0.5"/><line x1="{p[0]+r_:.1f}" y1="{p[1]-r_:.1f}" x2="{p[0]-r_:.1f}" y2="{p[1]+r_:.1f}" stroke="{INK}" stroke-width="0.5"/>')
    for x in (2.4,3.25,4.1): d.line(x,0.15,x,3.4,'light'); 
    for y in (2.4,3.25,4.1): d.line(0.15,y,3.4,y,'light')
    if t['liner']: d.poly([(16,1.62),(5.12,1.62),(5.12,5.12),(1.62,5.12),(1.62,16)],'med',col=RED,dash='5 3',closed=False)
    if cap: d.poly([(-2.5,16),(-2.5,-2.5),(16,-2.5)],'light',closed=False,dash='6 3'); d.line(-2.5,-2.5,3,3,'light',dash='2 2')
    d.dim(5,1.5,5,5,70,'3 1/2"'); d.dim(1.5,0,5,0,30,'3 1/2"')
    d.dim(0,16,1.5,16,-14,'1 1/2"')
    d.key(12,0.75,1,0,52); d.key(0.75,11,2,-40,0); d.key(3.25,3.25,3,60,-90); d.key(4.1,1,4,-80,56)
    if t['liner']: d.key(12,1.62,5,30,-50)
    svg.append(d.svg()); svg.append(view_title(640,1110,280,4,no,'Corner, plan',lab(d)))
    # ---------- 5 BOARD-END / SCREW DETAIL (elevation) ----------
    q=View(1010,980,12.5)   # same grade as section A
    q.hatch(-4,-6,20,6,'earth','x'); q.line(-4,0,16,0,'heavy')
    for i in range(t['courses']): q.rect(0,i*9.25,14,9.25,'med',fill='url(#wood)')
    bp=q.P(14,-1); q.add(f'<path d="M{bp[0]:.1f} {bp[1]:.1f} V{bp[1]-(h*0.45)*q.s:.1f} l-5 -5 l10 -10 l-5 -5 V{bp[1]-(h+1+(1.5 if cap else 0))*q.s:.1f}" fill="none" stroke="#fff" stroke-width="5"/><path d="M{bp[0]:.1f} {bp[1]:.1f} V{bp[1]-(h*0.45)*q.s:.1f} l-5 -5 l10 -10 l-5 -5 V{bp[1]-(h+1+(1.5 if cap else 0))*q.s:.1f}" fill="none" stroke="{INK}" stroke-width="0.7"/>')
    q.rect(1.5,-2,3.5,h+2,'light',dash='4 3')
    for i in range(t['courses']):
        for z in (2.2,4.625,7.05):
            p=q.P(3.25,i*9.25+z); q.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="3.2" fill="#fff" stroke="{INK}" stroke-width="0.9"/><path d="M{p[0]-2:.1f} {p[1]-2:.1f} l4 4 M{p[0]+2:.1f} {p[1]-2:.1f} l-4 4" stroke="{INK}" stroke-width="0.7"/>')
    if cap: q.rect(-2.5,h,16.5,1.5,'med',fill='#F6F1E8')
    q.dim(0,2.2,0,4.625,-26,'2 3/8"',size=8.5); q.dim(0,4.625,0,7.05,-26,'2 3/8"',size=8.5); q.dim(0,0,0,2.2,-26,'2 1/4"',size=8.5)
    q.dim(0,0,3.25,0,30,'3 1/4"',size=8.5)
    q.dim(11,0,11,-2,-20,'2"',size=8.5)
    q.key(3.25,7.05,4,110,-40); q.key(9,4.6,1,90,20); q.key(3.25,-1.5,3,100,26)
    svg.append(q.svg()); svg.append(view_title(940,1110,280,5,no,'Board end, screws',lab(q)))
    # ---------- notes column ----------
    kn=[(1,'2×10 cedar side board (1 1/2" × 9 1/4" actual), 8\'-0" long.'),
        (2,'2×10 cedar end board, cut to 3\'-9" (45") to fit between sides.'),
        (3,'4×4 cedar post inside each corner, cut to bed height + 2"; bottom 2" set into soil.'),
        (4,'(3) #10 × 3" exterior-rated screws per board end, each face, into post. '+pc()),
        (5,'6 mil poly liner on soil side of boards only; bottom left open to drain. '+pc()) if t['liner'] else None,
        (6,f'Raised-bed soil mix; fill to {RG:g}" below the top board (D6), water in to settle; see B-201 for the mix.'),
        (7,'2×6 cedar seat cap, mitered corners, screwed down into posts and boards.') if cap else None,
        (8,'Existing grade: strip sod, loosen native soil 6", level before setting bed.'),
        (9,f'Drip emitter lines, 12" emitter spacing, {RULES["drip"]["emitterRunsPerWoodBed"]} runs per bed. See D-101. '+src('<a href="https://hgic.clemson.edu/factsheet/drip-irrigation/">Clemson HGIC 1678</a>')),
        (10,'Semi-transparent exterior stain, outside faces only.') if t['stain'] else None]
    kn=[x for x in kn if x]
    gn=['Dimensions are to outside of framing unless noted. Lumber sizes are nominal; actual sizes shown.',
        'Use cedar heartwood. Untreated lumber chosen for beds that touch food crops. '+pc(),
        'Fasteners: exterior-rated coated or stainless screws. Where any preservative-treated lumber is used, fasteners must be hot-dip galvanized, stainless, silicon bronze or copper. '+src('IRC R317.3.1'),
        'Set the bed level along its length; shim with soil, not stones.',
        'Orient long side north–south where the site allows. '+pc()]
    cut=[['2×10 × 8\' cedar',f'{3*t["courses"]}','2 sides + 1 cut to two 45" ends, per course'],['4×4 × 8\' cedar','1',f'Four posts at {round(h+2)}"'],['#10 × 3" ext. screws',f'{t["courses"]*24}','3 per board end per face']]
    if cap:   # M4: cap lengths and stock from rules.json (overhang, 2x6 stock, kerf)
        B=RULES['bed']; o=2*B['capOverhang']['value']; kerf=RULES['cut']['kerf']['value']; stk=RULES['lumber'][B['cap']]['stockFt']
        cl,ce=96+o,48+o; sl=next(f for f in stk if f*12>=cl); se=next(f for f in stk if f*12>=2*ce+kerf)
        if sl==se: cut.append([f'2×6 × {sl}\' cedar','3',f'2 long caps at {fmt_ft(cl)} + 1 cut to two {fmt_ft(ce)} ends, mitered'])
        else: cut+= [[f'2×6 × {sl}\' cedar','2',f'Long caps at {fmt_ft(cl)}, mitered'],[f'2×6 × {se}\' cedar','1',f'Cut to two {fmt_ft(ce)} ends, mitered']]
    if t['liner']: cut.append(['6 mil poly','1 roll','Sides only'])
    fill=h-RULES['bed']['woodRimGap']['value']; cf=(96-3)*(48-3)*fill/1728   # inside the boards, soil 1 in below the rim (D6)
    cut.append(['Soil mix',f'{cf/27:.1f} cu yd',f'{cf:.0f} cu ft net, filled to {fmt_ft(fill)}; order 10% over'])
    html.append(notes_col(1240,40,296,[('General notes',numbered(gn_items(no)+gn)),('Keynotes',keynotes(kn)),('Materials, one bed',table(['Item','Qty','Notes'],cut,['42%','14%','44%']))]))
    return page(f'{no} Raised bed, {t["name"]}', sheet_frame(''.join(svg),''.join(html),std_titleblock(no,f'Raised bed, {t["name"].lower()}',f'Bed · {t["name"]} ({round(h)}" tall{", seat cap" if cap else ""})')))

if __name__=='__main__':
    for k in TIERS: open(f'CD-{TIERS[k]["no"]}.dc.html','w').write(bed_sheet(k))
    print('ok')
