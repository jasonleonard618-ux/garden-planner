# B-104 Stock tank planter (galvanized livestock trough converted to a raised bed).
# Writes /tmp/claude-0/cd/project/CD-B-104.dc.html. Replaces the earlier custom-steel B-104 (metal.py).
import os, sys, math; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import draft
draft.SCALES.append((50/12*6,'6"'))   # detail scale 6" = 1'-0"
from sheets import *
NO='B-104'
INDEX=[('G-001','Cover, site plan'),('B-101','Bed, good'),('B-102','Bed, better'),('B-103','Bed, best'),('B-104','Bed, stock tank'),('F-101','Fence, good'),('F-102','Fence, better'),('F-103','Fence, best'),('F-104','Fence, excellent'),('F-501','Gate details')]
L,W,H,B=96.0,24.0,24.0,4.0     # tank length, width, height; block height
GAP=RULES['bed']['tankRimGap']['value']   # D6: soil stops 3 in below the tank rim
FILL=H-GAP
R=W/2
def a(href,t): return f'<a href="{href}">{t}</a>'
ASK1=a('https://ask.extension.org/kb/faq.php?id=874870','Ask Extension #874870 (2024)')
OSU=a('https://ask2.extension.org/kb/faq.php?id=610289','OSU Extension Master Gardener, Ask Extension #610289 (2020)')
UMD=a('https://extension.umd.edu/resource/types-containers-growing-vegetables','UMD Extension (2023)')
UW=a('https://hort.extension.wisc.edu/articles/growing-vegetables-containers/','UW-Madison XHT1278 (2021)')
LCS=a('https://gardenprofessors.com/container-planting-intuition-vs-reality/','L. Chalker-Scott, WSU')
UMDC=a('https://extension.umd.edu/resource/growing-media-potting-soil-containers/','UMD Extension, Growing media for containers (2026)')
HGIC=a('https://ask.extension.org/kb/faq.php?id=919239','UMD HGIC, Ask Extension #919239 (2025)')
OHIO=a('https://ask.extension.org/kb/faq.php?id=828661','Ask Extension #828661 (2023)')
VT=a('https://pubs.ext.vt.edu/SPES/spes-425/spes-425.html','Virginia Tech SPES-425 (2022)')
UMN=a('https://extension.umn.edu/planting-and-growing-guides/raised-bed-gardens','UMN Extension (rev. 2026)')
CLEM=a('https://hgic.clemson.edu/factsheet/drip-irrigation/','Clemson HGIC 1678')

def oval(x0,y0,l,w,n=14):
    r=w/2; pts=[]
    for i in range(n+1):
        t=-math.pi/2+math.pi*i/n; pts.append((x0+l-r+r*math.cos(t), y0+r+r*math.sin(t)))
    for i in range(n+1):
        t=math.pi/2+math.pi*i/n; pts.append((x0+r+r*math.cos(t), y0+r+r*math.sin(t)))
    return pts

def sheet():
    svg=[]; html=[]
    # 1 PLAN ---------------------------------------------------------------
    v=View(110,300,4.3)
    for yy in (0,16):                       # concrete block rails, hidden below tank
        for i in range(6): v.rect(i*16,yy,16,8,'light',dash='4 3')
    v.poly(oval(0,0,L,W),'cut',fill='#fff')
    v.poly(oval(1.25,1.25,L-2.5,W-2.5),'light')
    for i in range(1,8): v.circle(i*12,12,0.9,'med',fill=INK)
    p=v.P(L,12); v.add(f'<rect x="{p[0]-1:.1f}" y="{p[1]-5:.1f}" width="7" height="10" fill="#fff" stroke="{INK}" stroke-width="1"/>')
    v.dim(0,W,L,W,-34,'8\'-0" nominal'); v.dim(0,0,0,W,-34,'2\'-0"')
    v.dim(12,0,24,0,26,'12"',size=8.5); v.dim(L,0,L,8,30,'8"',size=8.5)
    v.key(84,W,1,30,-56); v.key(90,W-3.0,2,64,-36); v.key(L+1.5,12,3,52,0); v.key(36,12,4,-6,-66)
    v.key(56,4,6,-30,58); v.key(6,4,7,-60,50)
    c1=v.P(66,-12); c2=v.P(66,36)
    svg.append(f'<line x1="{c1[0]:.1f}" y1="{c1[1]:.1f}" x2="{c2[0]:.1f}" y2="{c2[1]:.1f}" stroke="{INK}" stroke-width="1" stroke-dasharray="14 4 3 4"/>')
    svg.append(section_mark(c1[0],c1[1]+18,'A',NO,'left')); svg.append(section_mark(c2[0],c2[1]-18,'A',NO,'left'))
    svg.append(f'<text x="86" y="462" font-family="{SANS}" font-size="9.5" fill="{GREY}">Shown before filling. Blocks below the tank dashed.</text>')
    svg.append(north(590,70)); svg.append(v.svg()); svg.append(view_title(40,400,560,1,NO,'Plan',lab(v)))
    # 2 ELEVATION ----------------------------------------------------------
    e=View(720,270,4.3)
    e.hatch(-12,-7,120,7,'earth','x'); e.line(-12,0,108,0,'heavy')
    for i in range(6): e.rect(i*16,0,16,B,'med',fill='#fff', )
    e.rect(0,B,L,H,'med',fill='#F3F5F5')
    for xx in [1.5,3.5,6,9]+[12+3*k for k in range(25)]+[L-9,L-6,L-3.5,L-1.5]:
        if xx<L: e.line(xx,B+1,xx,B+H-1.4,'light',col=GREY)
    e.rect(-0.3,B+H-1.25,L+0.6,1.25,'med',fill='#fff'); e.rect(0,B,L,1,'med',fill='#fff')
    e.dim(0,0,L,0,40,'8\'-0" nominal'); e.dim(L,B,L,B+H,30,'2\'-0"'); e.dim(L,0,L,B,30,'4"',size=8.5); e.dim(0,0,0,B+H,-20,'2\'-4"')
    e.key(30,B+H/2,1,-10,-74); e.key(70,B+H-0.6,2,30,-46); e.key(4,2,6,-64,-24)
    svg.append(e.svg()); svg.append(view_title(640,360,580,2,NO,'Elevation, long side',lab(e)))
    # 3 SECTION A (split) --------------------------------------------------
    s=View(170,1030,12.5)
    s.hatch(-6,-4,36,2,'earth','x'); s.hatch(-6,-2,36,2,'gravel','x'); s.line(-6,0,30,0,'heavy')
    for x0 in (0,16): s.rect(x0,0,8,B,'cut',fill='url(#concrete)')
    s.hatch(0.1,B+0.75,23.8,H-2-0.75,'soil','x')
    for (cx,cz,r) in [(15.2,7.6,2.6),(20.6,7.0,2.4),(17.8,11.6,2.3),(22.4,11.4,1.4),(13.6,11.9,1.4)]:
        s.circle(cx,B+cz-B,r,'med',fill='#fff'); s.circle(cx,B+cz-B,r*0.55,'hair')
    s.line(12,B+0.75,24,B+0.75,'light')
    s.poly([(0,B+H-0.7),(0,B),(24,B),(24,B+H-0.7)],'cut',closed=False)
    s.line(0,B+0.75,11.75,B+0.75,'med'); s.line(12.25,B+0.75,24,B+0.75,'med')
    for xw,sg in ((0,-1),(24,1)): s.circle(xw+sg*0.62,B+H-0.62,0.62,'med',fill='#fff')
    s.line(0.25,B+2,0.25,B+H-GAP-0.5,'med',col=RED,dash='5 3')
    s.line(0.1,B+H-GAP,23.9,B+H-GAP,'light')
    for xx in (6,18):
        p=s.P(xx,B+H-GAP+0.35); s.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="3.2" fill="#fff" stroke="{INK}" stroke-width="0.9"/>')
    t1=s.P(12,B+H+3.8); t2=s.P(12,-3)
    s.add(f'<line x1="{t1[0]:.1f}" y1="{t1[1]:.1f}" x2="{t2[0]:.1f}" y2="{t2[1]:.1f}" stroke="{INK}" stroke-width="0.8" stroke-dasharray="12 4 3 4"/>')
    s.text(11,B+H+2.4,'RECOMMENDED · FULL-DEPTH MIX',9,'end',600,dx=0,dy=0)
    s.text(13,B+H+2.4,'ALTERNATE · BULKY FILLER',9,'start',600,dx=0,dy=0)
    s.dim(24,B,24,B+H,48,'2\'-0"'); s.dim(24,B+H-GAP,24,B+H,20,f'{GAP:g}"',size=8.5); s.dim(24,0,24,B,20,'4"',size=8.5)
    s.dim(0,0,8,0,54,'8"',size=8.5); s.dim(8,0,16,0,54,'8" clear',size=8.5)
    s.dim(12,B+H-GAP-12,12,B+H-GAP,16,'12" min.',size=8.5)
    s.key(0,B+8,1,-56,-30); s.key(-0.6,B+H-0.6,2,-50,-44); s.key(12,B+0.75,4,0,30); s.key(4,B/2,6,-80,6)
    s.key(-3,-1,7,-46,32); s.key(5,B+9,8,0,0) if False else s.key(5,B+9,8,40,-60); s.key(0.25,B+15,9,-50,0)
    s.key(6,B+H-1.65,10,-100,30); s.key(20.6,B+3,12,110,-30)
    svg.append(s.svg()); svg.append(view_title(40,1110,560,3,NO,'Section A',lab(s)))
    # 4 DRAIN HOLE DETAIL (section) ----------------------------------------
    d=View(780,975,25)
    for x0,x1 in ((-5,-4),(4,5)): d.rect(x0,-4,x1-x0,4,'cut',fill='url(#concrete)')
    d.hatch(-5,0.12,10,3.4,'soil','x')
    d.rect(-5,0,4.75,0.12,'cut',fill=INK); d.rect(0.25,0,4.75,0.12,'cut',fill=INK)
    for xx in (-0.25,0.25): p=d.P(xx,0.06); d.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="4" fill="none" stroke="{RED}" stroke-width="1.4"/>')
    p1=d.P(0,-0.4); p2=d.P(0,-3)
    d.add(f'<line x1="{p1[0]:.1f}" y1="{p1[1]:.1f}" x2="{p2[0]:.1f}" y2="{p2[1]:.1f}" stroke="{INK}" stroke-width="1" stroke-dasharray="3 3"/><path d="M{p2[0]-5:.1f} {p2[1]-8:.1f} L{p2[0]:.1f} {p2[1]:.1f} L{p2[0]+5:.1f} {p2[1]-8:.1f}" fill="none" stroke="{INK}" stroke-width="1"/>')
    d.text(0.4,-2.2,'water out',9,'start',col=GREY)
    d.dim(-0.25,0.12,0.25,0.12,-110,'1/2" dia.',size=8.5)
    d.dim(-4,-4,4,-4,24,'8" clear between blocks',size=8.5)
    d.key(-3,0.06,13,-36,-46); d.key(0.25,0.06,5,62,-60); d.key(-4.5,-2,6,-4,40) if False else d.key(4.5,-2,6,40,0); d.key(-2,2,8,-40,-38) if False else d.key(3,2.5,8,30,-40)
    svg.append(d.svg()); svg.append(view_title(640,1110,280,4,NO,'Drain hole',lab(d)))
    # 5 RIM DETAIL (section) -----------------------------------------------
    q=View(1110,1030,25)
    q.hatch(-4.5,0,4.5,7.24-GAP,'soil','x')
    q.line(0,0,0,6.0,'cut'); q.circle(0.62,6.62,0.62,'cut',fill='#fff')
    q.line(-0.15,0.3,-0.15,7.24-GAP,'med',col=RED,dash='5 3')
    q.line(-4.5,7.24-GAP,0,7.24-GAP,'light')
    p=q.P(-2.6,7.24-GAP+0.35); q.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="8" fill="#fff" stroke="{INK}" stroke-width="1"/>')
    q.dim(0,7.24-GAP,0,7.24,52,f'{GAP:g}"',size=8.5); q.dim(0,7.24,1.24,7.24,-22,'1 1/4" approx.',size=8.5)
    q.key(0,2.5,1,46,10); q.key(1.1,7.0,2,40,-30); q.key(-0.15,1.6,9,-60,30); q.key(-2.6,7.24-GAP+0.35,10,-40,-40); q.key(-3.6,2,8,-24,46)
    svg.append(q.svg()); svg.append(view_title(940,1110,280,5,NO,'Top rim',lab(q)))
    # SIZE SCHEDULE ---------------------------------------------------------
    def area(w,l,shape):
        return math.pi*(w/2)**2 if shape=='round' else (l-w)*w+math.pi*(w/2)**2
    rows=[]
    for (w,l,shape,gal,price,note) in [(24,48,'oval',100,170,'Smallest; fits a patio corner.'),
        (24,72,'oval',170,240,''),(24,96,'oval',224,292,'<b>Default.</b> Two of these ≈ one 4×8 bed.'),
        (36,96,'oval',300,415,'Reachable from both long sides. '+src(UMN)),(72,72,'round',390,500,'Too wide to reach the middle; beds should be 5 ft or less with access on both sides. '+src(UMN))]:
        A=area(w,l,shape); soil=A*FILL/1728
        nm=f'{w//12}×{l//12}×2 ft' if shape=='oval' else '6 ft dia.×2 ft'
        rows.append([nm,shape,f'{gal} gal',f'{A/144:.0f} sf',f'{soil:.0f} cu ft ({soil/27:.1f} yd)',f'${price}',note])
    sched=table(['Tank (nominal)','Shape','Holds','Planting',f'Soil to fill {FILL:g}"','Tank, 2026','Notes'],rows,['14%','7%','8%','8%','17%','9%','37%'])
    html.append(f'<div style="position: absolute; left: 650px; top: 408px; width: 570px; font-family: {SANS}; color: {INK}"><div style="font-size: 11.5px; font-weight: 600; letter-spacing: 0.08em; border-bottom: 1.4px solid {INK}; padding-bottom: 3px; margin-bottom: 4px">TANK SIZE SCHEDULE</div>{sched}<div style="font-size: 9.5px; color: {GREY}; margin-top: 4px">Prices and sizes from Tractor Supply (CountyLine) and Behlen Country listings, Nov 2026. Actual sizes vary 2" to 4" by maker. Most tanks are about 21 ga steel.</div></div>')
    # NOTES -----------------------------------------------------------------
    kn=[(1,'New galvanized steel stock tank, round-end (oval), 2\'×8\'×2\' nominal. Do not use old or rusty tanks; a new tank is less likely to release metals. '+src(OHIO)),
        (2,'Factory rolled top rim. Leave as built, so there is no cut edge at the top.'),
        (3,'Factory drain plug: remove and leave open. It sits about 1" up the end wall, so it cannot drain the floor by itself.'),
        (4,'Drill 1/2" drain holes in the floor on the centerline, 12" O.C. (7 holes). One factory hole is not enough. '+src(ASK1)+' Hole size and spacing '+pc()),
        (5,'Wear gloves; deburr each hole and touch up the bare edge with zinc-rich cold-galvanizing spray. '+pc()),
        (6,'4×8×16 solid concrete blocks laid flat in two rails under the long sides, leaving the center strip and holes open. A block base keeps drain holes open. '+src(OSU)),
        (7,'Strip sod, level the spot, 2" compacted stone dust under blocks. '+pc()),
        (8,'Container mix, one mix for the full depth, filled to '+f'{GAP:g}'+'" below the rim (D6): 1/2 bagged soilless potting mix and 1/2 finished compost by volume. Garden topsoil no more than 10%. '+src(UMDC)+' Water in and top up with compost after settling. No gravel or rock layer at the bottom; layers hold water up instead of draining it. '+src(UMD+', '+UW+', '+LCS)),
        (9,'Optional plastic liner on the side walls only, not the floor, for extra caution about zinc. A floor liner can block drainage. '+src(OSU)),
        (10,'Drip emitter tubing, 2 runs per tank, 12" emitter spacing. See D-101. '+src(CLEM)),
        (12,'Alternate fill to save soil: untreated logs or branches in the bottom, gaps packed with the same mix, at least 12" of mix above. No landscape fabric between. '+src(ASK1+' (filler), '+UW+' (12 to 18" depth for tomatoes, peppers, squash)')+' Wood settles as it rots; top up yearly.'),
        (13,'Tank floor, galvanized steel.')]
    gn=['Set the tank on its blocks before filling. Full, a 2×8 tank weighs roughly a ton wet and cannot be moved. (weight estimate) The blocks show one common setup; have a licensed engineer or contractor check that they, and the ground or deck under them, will carry a full tank (general note 1).',
        'Zinc: Extension sources call galvanized beds generally safe for food crops; zinc can leach more when soil pH is below 6. Keep pH 6.0 to 7.0, test every few years, and skip blueberries and acid amendments. '+src(HGIC+'; '+OHIO),
        'Heat: Extension answers disagree and no trial was found. Keep the soil moist (drip line). '+src('Ask Extension #872397, #895982'),
        'Life span: no source gives one for tanks of about 21 ga (the 35 to 50 year figure is for 14 ga pipe). Makers warrant 1 year. '+src(VT)]
    half=area(W,L,'oval')*FILL/1728/2   # 50/50 mix filled to the D6 rim gap (soil-fill rule)
    mats=[['Stock tank 2×8×2, oval','1','About $292'],['4×8×16 solid block','12','2 rails of 6'],['Stone dust','3 cu ft','Under blocks'],['Cold-galvanizing spray','1 can',''],['Bagged soilless potting mix',f'{half:.1f} cu ft',f'Half the mix; {math.ceil(half/2)} bags of 2 cu ft'],['Finished compost',f'{half:.1f} cu ft','Half the mix; 1/2 cu yd bulk or bags'],['Emitter tubing, 1/2"','16 lf','2 runs']]
    # tank notes (zinc, heat, life span) sit under the plan so the notes column fits (M4)
    tn=gn[1:]; gn=gn[:1]
    html.append(f'<div style="position: absolute; left: 40px; top: 478px; width: 560px; font-family: {SANS}; font-size: 10.5px; line-height: 1.42; color: {INK}"><div style="font-size: 11.5px; font-weight: 600; letter-spacing: 0.08em; border-bottom: 1.4px solid {INK}; padding-bottom: 3px; margin-bottom: 4px">TANK NOTES</div>'+numbered(tn)+'</div>')
    html.append(notes_col(1240,40,296,[('General notes',numbered(gn_items("B-104")+gn)),('Keynotes',keynotes(kn))]))
    html.append(f'<div style="position: absolute; left: 650px; top: 650px; width: 570px; font-family: {SANS}; color: {INK}"><div style="font-size: 11.5px; font-weight: 600; letter-spacing: 0.08em; border-bottom: 1.4px solid {INK}; padding-bottom: 3px; margin-bottom: 4px">MATERIALS, ONE 2×8 TANK</div>'+table(['Item','Qty','Notes'],mats,['50%','18%','32%'])+'</div>')
    return page(f'{NO} Stock tank planter', sheet_frame(''.join(svg),''.join(html),std_titleblock(NO,'Bed, stock tank','Bed · Stock tank (2×8×2 ft)')))
if __name__=='__main__': open(f'CD-{NO}.dc.html','w').write(sheet())
print('ok')
