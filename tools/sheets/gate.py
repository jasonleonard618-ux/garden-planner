import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheets import *
from beds import INDEX
NO='F-501'
IRC=src('IRC R317.3.1')
CEDAR='#F6F1E8'

def bolt(v,x,y,r=0.22):
    p=v.P(x,y); return f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="{max(2.2,r*v.s):.1f}" fill="#fff" stroke="{INK}" stroke-width="1"/>'

def elevation(svg):
    v=View(215,400,3.125)
    D=frost_depth(); emb=D+RULES['footing']['postIntoGravel']; gvb=D+RULES['footing']['gravelBelow']
    v.hatch(-24,-gvb-1,100,gvb+1,'earth','x'); v.line(-24,0,76,0,'heavy')
    # footings: A1 12 in belled hole to the frost rule, posts 2 in into the gravel, 9'-0" above grade for the pergola
    for x0 in (-3.5,48):
        footing(v,x0+1.75)
        v.rect(x0,-emb,3.5,108+emb,'med',fill='#fff')
    # adjoining fence stubs with break lines
    for a,b in ((-14,-3.5),(51.5,62)):
        v.rect(a,0,b-a,8,'light',fill=CEDAR); v.rect(a,8,b-a,50,'light'); v.hatch(a+1.5,9.5,b-a-3,47,'panel','x')
        for z in (66,80,94): v.line(a,z,b,z,'light')
    for x in (-14,62):
        p=v.P(x,0); v.add(f'<path d="M{p[0]:.1f} {p[1]+8:.1f} V{p[1]-120:.1f} l-5 -6 l10 -12 l-5 -6 V{p[1]-310:.1f}" fill="none" stroke="#fff" stroke-width="6"/><path d="M{p[0]:.1f} {p[1]+8:.1f} V{p[1]-120:.1f} l-5 -6 l10 -12 l-5 -6 V{p[1]-310:.1f}" fill="none" stroke="{INK}" stroke-width="0.7"/>')
    # pergola beam over the opening (continues from F-104) and rafter tails
    v.rect(-14,100.75,76,7.25,'med',fill=CEDAR)
    for x in (-8,8,24,40,56): v.rect(x-0.75,108,1.5,3.5,'med',fill=CEDAR)
    # header (doubled 2x8) and deer wire
    v.rect(-3.5,82.75,55,7.25,'med',fill=CEDAR)
    for x in (-1.75,49.75):
        svg_b=[bolt(v,x,84.6),bolt(v,x,88.2)]; v.add(''.join(svg_b))
    v.line(0,81,48,81,'light')
    # sill
    v.rect(-0.25,-1.5,48.5,1.5,'med',fill='#E9E2D3')
    # gate leaf: x 0.5..47.5, y 1..73
    L,R,B,T=0.5,47.5,1,73
    v.hatch(L+3.5,B+3.5,R-L-7,T-B-7,'panel','x')
    v.hatch(L+3.5,B+3.5,R-L-7,22,'mesh','x')
    v.rect(L,B,3.5,T-B,'med',fill=CEDAR); v.rect(R-3.5,B,3.5,T-B,'med',fill=CEDAR)
    v.rect(L+3.5,B,R-L-7,3.5,'med',fill=CEDAR); v.rect(L+3.5,T-3.5,R-L-7,3.5,'med',fill=CEDAR)
    v.rect(L+3.5,23.25,R-L-7,3.5,'med',fill=CEDAR)   # mid rail centred at 25
    # compression brace: bottom hinge corner up to latch side (upper bay)
    v.poly([(L+3.5,26.75),(L+3.5,30.5),(R-3.5,T-3.5),(R-3.5,T-7.25)],'med',fill=CEDAR)
    # anti-sag cable: top hinge corner to bottom latch corner, turnbuckle
    v.line(L+2,T-2,R-2,B+2,'light',col=RED,dash='4 2')
    tb=v.P(24,37); v.add(f'<rect x="{tb[0]-7:.1f}" y="{tb[1]-3:.1f}" width="14" height="6" rx="2" fill="#fff" stroke="{RED}" stroke-width="1.1" transform="rotate(56 {tb[0]:.1f} {tb[1]:.1f})"/>')
    # hinges on the left (hinge side), strap along each rail
    for zc in (T-1.75,25,B+1.75):
        v.poly([(-2.8,zc-1.5),(0.6,zc-1.5),(0.6,zc-0.75),(12.5,zc-0.4),(12.5,zc+0.4),(0.6,zc+0.75),(0.6,zc+1.5),(-2.8,zc+1.5)],'med',fill=INK)
    # latch at 40", stop strip (hidden) and pulls
    v.rect(48,1,0.75,72,'light',dash='3 2')
    v.rect(42,39.5,8.5,1,'med',fill=INK); v.rect(49,38,2,3.5,'med',fill='#fff')
    v.line(43.5,33,43.5,29,'med'); v.rect(43,29,1,5,'med',fill=INK)  # pull (D-pull) below latch
    # dims
    v.dim(0,95,48,95,-2,"4'-0\" CLEAR"); v.dim(L,T,R,T,-5,"3'-11\" GATE")
    v.dim(51.5,0,51.5,B,44,'1"'); v.dim(51.5,B,51.5,T,44,"6'-0\"")
    v.dim(51.5,0,51.5,40,74,"3'-4\"")
    v.dim(51.5,0,51.5,81,104,"6'-9\""); v.dim(51.5,81,51.5,90,104,'9"')
    v.dim(-3.5-RULES['footing']['holeDia']/2+1.75,0,-3.5-RULES['footing']['holeDia']/2+1.75,-D,-26,fmt_ft(D)+(' MIN' if D<=RULES['footing']['minDepth']['value'] else ''))
    v.dim(51.5,0,51.5,108,134,"9'-0\"")
    v.key(30,104.4,19,60,-40)
    # keys: hinge side to the left, latch side to the right beyond the dims
    v.key(-1.75,60,1,-75,0); v.key(-1.75,86.4,16,-75,0); v.key(14,86.4,2,-125,-30)
    v.key(L+1.75,48,3,-100,0); v.key(12,25,4,-140,10); v.key(8,T-1.75,7,-145,-30)
    v.key(14,12,6,-170,10); v.key(24,-0.75,11,-180,40)
    v.key(34,60,5,250,-60); v.key(36,81,13,230,-40); v.key(48.4,62,9,215,-20); v.key(46,40,8,225,0)
    v.key(40,9,10,230,10); v.key(43.5,31,17,235,30)
    svg.append(v.svg()); svg.append(view_title(40,555,560,1,NO,'Gate elevation, viewed from the garden','3/4" = 1\'-0"'))

def plan(svg):
    v=View(860,250,3.125)
    for a,b in ((-22,-3.5),(51.5,73)):
        v.rect(a,-2,b-a,1.5,'light',fill=CEDAR); v.line(a,-0.75,b,-0.75,'hair')
    v.rect(-3.5,-3.5,3.5,3.5,'cut',fill='#fff'); v.rect(48,-3.5,3.5,3.5,'cut',fill='#fff')
    for x0 in (-3.5,48):
        a=v.P(x0,0); b=v.P(x0+3.5,-3.5); v.add(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{INK}" stroke-width="0.5"/><line x1="{b[0]:.1f}" y1="{a[1]:.1f}" x2="{a[0]:.1f}" y2="{b[1]:.1f}" stroke="{INK}" stroke-width="0.5"/>')
    v.rect(0.5,-1.5,47,1.5,'med',fill=CEDAR)                 # gate closed
    v.rect(48-0.75,-3,0.75,1.5,'med',fill=CEDAR)              # stop
    v.rect(-0.25,-4.5,48.5,5.5,'light',dash='5 3')            # sill below
    v.rect(-3.5,-5,55,6.5,'light',dash='9 3 2 3')             # header above
    # open position and swing
    v.rect(0,0.5,1.5,47,'light',dash='4 2')
    a=v.P(0,47.5); b=v.P(47.5,0); r=47.5*v.s
    v.add(f'<path d="M{a[0]:.1f} {a[1]:.1f} A{r:.1f} {r:.1f} 0 0 1 {b[0]:.1f} {b[1]:.1f}" fill="none" stroke="{INK}" stroke-width="0.6" stroke-dasharray="5 3"/>')
    v.text(24,30,'SWINGS IN, 90°',8.5,anchor='middle',col=GREY,weight=600)
    v.text(-24,6,'GARDEN',9,col=GREY,weight=600,anchor='end'); v.text(-24,-9,'OUTSIDE',9,col=GREY,weight=600,anchor='end')
    v.dim(0,0,48,0,-150,"4'-0\" CLEAR")
    v.key(-3.5,-5,2,-40,30); v.key(10,-4.5,11,0,40); v.key(30,-0.75,3,0,40)
    v.key(47.6,-2.25,9,60,30); v.key(51.5,-1.75,1,60,-30)
    svg.append(v.svg()); svg.append(north(1180,80))
    svg.append(view_title(640,345,580,2,NO,'Plan at gate',lab(v)))

def hinge(svg):
    v=View(100,800,12.5)   # elevation
    v.rect(-3.5,-10,3.5,20,'med',fill='#fff'); v.rect(0.5,-10,3.5,20,'med',fill=CEDAR); v.rect(4,-1.75,10.5,3.5,'med',fill=CEDAR)
    bp=v.P(14.5,-1.75); v.add(f'<path d="M{bp[0]:.1f} {bp[1]+8:.1f} v-14 l-5 -4 l10 -8 l-5 -4 v-28" fill="none" stroke="{INK}" stroke-width="0.8"/>')
    v.poly([(-2.8,-1.5),(0.6,-1.5),(0.6,-0.75),(12.5,-0.4),(12.5,0.4),(0.6,0.75),(0.6,1.5),(-2.8,1.5)],'med',fill='#3A4544')
    v.add(bolt(v,-1.75,0.85)+bolt(v,-1.75,-0.85))
    for x in (2.2,5.5,8.5,11.5): p=v.P(x,0); v.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="1.6" fill="#fff"/>')
    v.dim(0.6,1.75,12.5,1.75,-26,'12" STRAP'); v.dim(0,10,0.5,10,-22,'1/2"')
    v.key(-1.75,0.85,14,-30,-60); v.key(9,0,7,30,50); v.key(2.2,-6,3,-50,60)
    q=View(100,1000,12.5)  # plan section
    q.rect(-3.5,-3.5,3.5,3.5,'cut',fill='#fff'); q.rect(0.5,-1.5,13,1.5,'med',fill=CEDAR)
    q.line(-3,0.22,12.5,0.22,'heavy'); q.line(-1.75,0.5,-1.75,-4.2,'med')
    p=q.P(-1.75,0.5); q.add(f'<rect x="{p[0]-5:.1f}" y="{p[1]-3:.1f}" width="10" height="3" fill="{INK}"/>')
    p=q.P(-1.75,-4.2); q.add(f'<rect x="{p[0]-5:.1f}" y="{p[1]-3:.1f}" width="10" height="4" fill="{INK}"/>')
    q.text(4,3,'GARDEN SIDE',8,col=GREY,weight=600)
    q.dim(13.5,-1.5,13.5,0,22,'1 1/2"')
    svg.append(v.svg()+q.svg()); svg.append(view_title(40,1110,280,3,NO,'Hinge, elevation and plan','3" = 1\'-0"'))

def latch(svg):
    v=View(520,800,12.5)
    v.rect(0,-10,3.5,20,'med',fill='#fff'); v.rect(-4,-10,3.5,20,'med',fill=CEDAR); v.rect(-14.5,-1.75,10.5,3.5,'med',fill=CEDAR)
    bp=v.P(-14.5,-1.75); v.add(f'<path d="M{bp[0]:.1f} {bp[1]+8:.1f} v-14 l-5 -4 l10 -8 l-5 -4 v-28" fill="none" stroke="{INK}" stroke-width="0.8"/>')
    v.rect(-0.75,-10,0.75,20,'light',dash='3 2')
    v.rect(-3.6,-0.5,6.4,1,'med',fill=INK); v.add(bolt(v,-3,0))   # bar on pivot
    v.poly([(0.8,1.6),(2.9,1.6),(2.9,-1.4),(0.8,-1.4),(0.8,-0.6),(2.2,-0.6),(2.2,0.6),(0.8,0.6)],'med',fill='#3A4544')  # keeper
    v.circle(1.9,-2.3,0.3,'med',fill='#fff')
    v.line(-2.5,-0.4,-2.5,-5.5,'hair',dash='2 2')
    v.rect(-9.5,-6,1,5,'med',fill=INK)
    v.dim(-0.5,10,0,10,-22,'1/2"')
    v.key(-1,0,8,-50,-70); v.key(-0.4,6,9,45,-40); v.key(-9,-4,17,-40,50); v.key(1.9,-2.3,18,50,40)
    q=View(520,1000,12.5)
    q.rect(0,-3.5,3.5,3.5,'cut',fill='#fff'); q.rect(-13.5,-1.5,13,1.5,'med',fill=CEDAR)
    q.rect(-0.75,-3,0.75,1.5,'med',fill=CEDAR); q.line(-3.6,0.22,2.9,0.22,'heavy')
    q.text(-13.5,3,'GARDEN SIDE',8,col=GREY,weight=600)
    q.key(-0.4,-2.25,9,-40,40)
    svg.append(v.svg()+q.svg()); svg.append(view_title(340,1110,280,4,NO,'Latch, elevation and plan','3" = 1\'-0"'))

def sill(svg):
    v=View(800,880,12.5)
    v.hatch(-11.5,-15,23,15,'earth','x'); v.line(-11.5,0,11.5,0,'heavy')
    v.add(f'<rect x="{v.P(-4,-1.5)[0]:.1f}" y="{v.P(-4,-1.5)[1]:.1f}" width="{8*v.s:.1f}" height="{2*v.s:.1f}" fill="url(#gravel)" stroke="{INK}" stroke-width="0.8"/>')
    v.add(endgrain(*v.P(0,-0.75),5.5*v.s,1.5*v.s))
    v.poly([(2.6,-1.62),(-2.9,-1.62),(-2.9,-12.5),(-9.5,-12.5)],'heavy',col=RED,closed=False)
    v.add(endgrain(*v.P(0,2.75),1.5*v.s,3.5*v.s)); v.line(0,4.5,0,8,'med')
    p=v.P(0,8); v.add(f'<path d="M{p[0]-12:.1f} {p[1]:.1f} h8 l3 -5 l3 10 l3 -5 h8" fill="none" stroke="{INK}" stroke-width="0.8"/>')
    v.text(-11.5,2,'OUTSIDE',8.5,col=GREY,weight=600); v.text(11.5,2,'GARDEN',8.5,col=GREY,weight=600,anchor='end')
    v.dim(-9.5,-12.5,-2.9,-12.5,22,'6"'); v.dim(-2.9,-1.62,-2.9,-12.5,-26,'12"')
    v.dim(0.75,0,0.75,1,40,'1"')
    v.key(0,3.5,3,-60,-30); v.key(2,-0.75,11,70,20); v.key(-2.9,-7,12,60,30); v.key(-3,-2.6,15,-50,40); v.key(0,6.5,6,60,-30)
    svg.append(v.svg()); svg.append(view_title(640,1110,280,5,NO,'Sill section','3" = 1\'-0"'))

def header(svg):
    v=View(1080,1375,6.25)
    v.rect(-1.75,76,3.5,22,'med',fill='#fff')
    pt=v.P(-1.75,98); v.add(f'<path d="M{pt[0]-4:.1f} {pt[1]:.1f} h10 l3 -5 l3 10 l3 -5 h10" fill="none" stroke="{INK}" stroke-width="0.8"/>')
    p=v.P(-1.75,76); v.add(f'<path d="M{p[0]-4:.1f} {p[1]:.1f} h10 l3 -5 l3 10 l3 -5 h10" fill="none" stroke="{INK}" stroke-width="0.8"/>')
    v.rect(-15,82.75,16.75,7.25,'med',fill=CEDAR); v.line(-15,82.75,-15,90,'hair')
    v.add(bolt(v,0,84.6,0.3)+bolt(v,0,88.2,0.3))
    v.line(-15,81,-1.75,81,'med'); p=v.P(-1.75,81); v.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="2.4" fill="{INK}"/>')
    v.dim(1.75,82.75,1.75,90,26,'7 1/4"')
    v.key(-10,86.4,2,-30,-60); v.key(0,84.6,16,-40,85); v.key(-10,81,13,-30,50); v.key(0,94,1,-60,-20)
    q=View(1180,1375,6.25)  # section through header at post
    q.add(endgrain(*q.P(0,86.4),3.5*q.s,7.25*q.s)); q.rect(-1.75,82.75,3.5,7.25,'med',fill='none')
    q.add(endgrain(*q.P(-2.5,86.4),1.5*q.s,7.25*q.s)); q.add(endgrain(*q.P(2.5,86.4),1.5*q.s,7.25*q.s))
    q.rect(-1.75,90,3.5,6,'med',fill='#fff'); q.rect(-1.75,76,3.5,6.75,'med',fill='#fff')
    q.line(-4.6,84.6,4.6,84.6,'med'); q.line(-4.6,88.2,4.6,88.2,'med')
    q.dim(-3.25,76,3.25,76,24,'6 1/2"')
    q.text(0,98,'SECTION',8,anchor='middle',col=GREY,weight=600)
    svg.append(v.svg()+q.svg()); svg.append(view_title(940,1110,280,6,NO,'Header at gate post','1 1/2" = 1\'-0"'))

def hardware_html():
    rows=[
     ('HW-1','Strap hinge','12" heavy-duty strap hinge, steel, black powder-coat or hot-dip galvanized. Pick one rated for at least twice the gate weight (gate about 60 to 80 lb, estimate). '+pc(),'3','Hinge post, one at each rail'),
     ('HW-1a','Hinge fasteners','3/8" × 5" HDG carriage bolts with washer and nut through the post; #14 × 1 1/4" HDG screws into the gate. '+pc(),'2 bolts + 4 screws per hinge','Each hinge'),
     ('HW-2','Gravity latch','Two-way gravity latch (opens from either side), steel, padlockable, with pull string or thumb lever for the outside. '+pc(),'1','Latch post, bar at 40" above grade'),
     ('HW-3','Pull','6" D-pull, black steel. '+pc(),'2','Both faces, below latch'),
     ('HW-4','Anti-sag kit','Steel cable, turnbuckle and two corner brackets, sized for a 4\' gate. '+pc(),'1','Top hinge corner to bottom latch corner'),
     ('HW-5','Gate stop','1×2 cedar, full gate height, 2 1/2" HDG screws at 12" O.C. '+pc(),'1','Latch post, outside edge'),
     ('HW-6','Fasteners, general','Hot-dip galvanized or stainless wherever touching the treated sill; same throughout for simplicity. '+IRC,'—','All'),
    ]
    return (f'<div style="position: absolute; left: 640px; top: 392px; width: 580px; font-family: {SANS}; color: {INK}">'
            f'<div style="font-size: 13px; font-weight: 600; letter-spacing: 0.06em; border-bottom: 1.6px solid {INK}; padding-bottom: 4px; margin-bottom: 4px">HARDWARE SCHEDULE <span style="font-weight: 400; color: {GREY}; letter-spacing: 0.02em; font-size: 10px">· suggested specs, check the maker\'s rating before you buy</span></div>'
            + table(['Tag','Item','Suggested spec','Qty','Where'],[(f'<b>{a}</b>',b,c,d,e) for a,b,c,d,e in rows],['44px','86px','280px','70px','100px']).replace('font-size: 10px','font-size: 9.6px; line-height: 1.3')+'</div>')

def gate_sheet():
    svg=[]; elevation(svg); plan(svg); hinge(svg); latch(svg); sill(svg); header(svg)
    kn=[(1,f'4×4 cedar gate post, {post_stock_ft(108)}\' long (9\'-0" above grade for the pergola), in concrete: {RULES["footing"]["holeDia"]:g}" belled hole to the frost rule over {RULES["footing"]["gravelBelow"]:g}" gravel; see F-104 detail 6. (A1, D2)'),
        (2,'Doubled 2×8 cedar header, one each face, top at 7\'-6"; ties the gate posts so they stay parallel. '+pc()),
        (3,'2×4 cedar gate frame, laid flat, half-lap corners, exterior glue and 2 1/2" HDG screws. '+pc()),
        (4,'2×4 mid rail at 24" above gate bottom. '+pc()),
        (5,'2×4 brace, bottom hinge corner up to top latch corner, so the gate pushes into the hinges instead of sagging. '+pc()),
        (6,'Cattle panel infill cut to fit, stapled to frame; 1/2" hardware cloth over the bottom 24" for rabbits. '+src('<a href="https://extension.uga.edu/publications/detail.html?number=C1027-9">UGA Extension C1027-9</a>')),
        (7,'Strap hinge HW-1, (3) per gate, one at each rail.'),
        (8,'Gravity latch HW-2, bar at 3\'-4" (40") above grade. '+pc()),
        (9,'Gate stop HW-5; gate closes against it and cannot swing out.'),
        (10,'Anti-sag cable and turnbuckle HW-4.'),
        (11,'2×6 ground-contact pressure-treated sill, top flush with grade.'),
        (12,'1/2" hardware cloth stapled under the sill, 12" down and 6" out toward the outside, so animals cannot dig under. '+pc()),
        (13,'Deer wire across opening at 6\'-9", matching fence wires (F-104 keynote 8).'),
        (14,'HW-1a carriage bolts through post, washer and nut on the far face.'),
        (15,'2" compacted 3/4" gravel under sill.'),
        (16,'(2) 1/2" × 8" HDG through-bolts per post, washers both sides. '+pc()),
        (17,'Pull HW-3, outside face; pull string runs to latch bar.'),
        (18,'Padlock hole in keeper.'),
        (19,'Pergola beam continues over the gate; posts run to 9\'-0". See F-104 keynotes 10 and 11.')]
    gn=['Gate swings into the garden, hinges on the garden side. '+pc(),
        'Set posts plumb and parallel and fix the header before hanging the gate.',
        'Hang the gate only after the post concrete has cured per the bag\'s instructions. <span style="color: '+GREY+'">(packet guidance)</span>',
        'Leave 1/2" at the hinge and latch side and 1" above the sill so the gate clears when wood swells.'+' '+pc(),
        'Hardware specs are suggestions. Check each maker\'s load rating against the gate weight before you buy.',
        'Fasteners touching pressure-treated wood: hot-dip galvanized or stainless. '+IRC]
    html=[hardware_html(), notes_col(1240,40,296,[('General notes',numbered(gn_items("F-501")+gn)),('Keynotes',keynotes(kn))])]
    return page('F-501 Gate details', sheet_frame(''.join(svg),''.join(html),std_titleblock(NO,'Gate details','Fence · Excellent, cedar gate')))

if __name__=='__main__':
    open(''+'CD-F-501.dc.html','w').write(gate_sheet()); print('ok')
