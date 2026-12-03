import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheets import *
from beds import INDEX
NO='G-001'
UGA=src('<a href="https://extension.uga.edu/publications/detail.html?number=C1027-9">UGA Extension C1027-9</a>')

def bubble(x,y,num,sheet):
    return (f'<g transform="translate({x:.1f} {y:.1f})"><circle r="15" fill="#fff" stroke="{INK}" stroke-width="1.2"/><line x1="-15" x2="15" stroke="{INK}" stroke-width="0.8"/>'
            f'<text y="-3" font-family="{SANS}" font-size="10" font-weight="600" text-anchor="middle" fill="{INK}">{num}</text><text y="10" font-family="{SANS}" font-size="7.5" text-anchor="middle" fill="{INK}">{esc(sheet)}</text></g>')

def site(svg):
    F=12; v=View(170,450,18.75/12)   # 3/8" = 1'-0", model in inches
    W,Hh=24*F,15*F
    v.poly([(0,0),(W,0),(W,Hh),(0,Hh)],'heavy',fill='#FBFAF6')
    gx=W/2-24
    v.line(gx+2,0,gx+46,0,'heavy',col='#FBFAF6')
    pts=[(i*72,0) for i in range(5)]+[(i*72,Hh) for i in range(5)]+[(0,j*60) for j in range(1,3)]+[(W,j*60) for j in range(1,3)]+[(gx,0),(gx+48,0)]
    for (x,y) in pts: v.rect(x-2.5,y-2.5,5,5,'med',fill=INK)
    a=v.P(gx,0); r=47*v.s; b=v.P(gx+47,0)
    v.add(f'<path d="M{a[0]:.1f} {a[1]-r:.1f} A{r:.1f} {r:.1f} 0 0 1 {b[0]:.1f} {b[1]:.1f}" fill="none" stroke="{INK}" stroke-width="0.6" stroke-dasharray="4 3"/>')
    v.line(gx,0,gx,47,'med')
    beds=[(2*F,2*F),(14*F,2*F),(2*F,9*F),(14*F,9*F)]
    for i,(x,y) in enumerate(beds):
        v.rect(x,y,96,48,'med',fill='#EFE6D5'); v.rect(x+1.5,y+1.5,93,45,'hair')
        v.text(x+48,y+24,f'BED {i+1}',9,anchor='middle',col=GREY,weight=600,dy=3)
    v.line(W-8,8,W-8,Hh-8,'light',col='#1F6B5E',dash='6 3')
    v.text(W/2,Hh-14,'GARDEN, TALL CROPS ON THE NORTH SIDE',8.5,anchor='middle',col=GREY,weight=600)
    v.dim(0,Hh,W,Hh,-30,"24'-0\""); v.dim(0,0,0,Hh,-34,"15'-0\"")
    v.dim(0,0,2*F,0,26,"2'-0\""); v.dim(2*F,0,10*F,0,26,"8'-0\""); v.dim(10*F,0,14*F,0,26,"4'-0\" PATH"); v.dim(14*F,0,22*F,0,26,"8'-0\""); v.dim(22*F,0,W,0,26,"2'-0\"")
    v.dim(W,0,W,2*F,30,"2'-0\""); v.dim(W,2*F,W,6*F,30,"4'-0\""); v.dim(W,6*F,W,9*F,30,"3'-0\""); v.dim(W,9*F,W,13*F,30,"4'-0\""); v.dim(W,13*F,W,Hh,30,"2'-0\"")
    v.dim(gx,0,gx+48,0,58,"4'-0\" GATE")
    svg.append(v.svg())
    c=v.P(2*F+20,9*F+30); svg.append(f'<line x1="{c[0]:.1f}" y1="{c[1]:.1f}" x2="{v.P(-62,0)[0]:.1f}" y2="{c[1]-50:.1f}" stroke="{INK}" stroke-width="0.6"/>'+bubble(v.P(-62,0)[0]-14,c[1]-58,'1','B-10x'))
    c=v.P(W,Hh*0.5+30); svg.append(f'<line x1="{c[0]:.1f}" y1="{c[1]:.1f}" x2="{c[0]+58:.1f}" y2="{c[1]-24:.1f}" stroke="{INK}" stroke-width="0.6"/>'+bubble(c[0]+72,c[1]-30,'1','F-10x'))
    c=v.P(gx+24,0); svg.append(f'<line x1="{c[0]:.1f}" y1="{c[1]-3:.1f}" x2="{c[0]:.1f}" y2="{c[1]-122:.1f}" stroke="{INK}" stroke-width="0.6"/>'+bubble(c[0],c[1]-138,'1','F-501'))
    svg.append(north(730,80))
    svg.append(view_title(40,555,720,1,NO,'Site plan, example yard','3/8" = 1\'-0"'))

def legend_svg(svg):
    x0,y0=800,52
    svg.append(f'<text x="{x0}" y="{y0}" font-family="{SANS}" font-size="11.5" font-weight="600" letter-spacing="0.08em" fill="{INK}">SYMBOLS</text><line x1="{x0}" y1="{y0+5}" x2="1220" y2="{y0+5}" stroke="{INK}" stroke-width="1.4"/>')
    rows=[]; y=y0+34
    def lab(t,dy=4): rows.append(f'<text x="{x0+90}" y="{y+dy}" font-family="{SANS}" font-size="10.5" fill="{INK}">{esc(t)}</text>')
    rows.append(bubble(x0+30,y,'2','F-104')); lab('View number over the sheet it is drawn on'); y+=40
    rows.append(section_mark(x0+30,y+4,'A','B-101','right')); lab('Section cut: the arrow shows which way you look'); y+=40
    rows.append(f'<rect x="{x0+21}" y="{y-9}" width="18" height="18" fill="#fff" stroke="{INK}" stroke-width="0.9"/><text x="{x0+30}" y="{y+4}" font-family="{SANS}" font-size="10" font-weight="600" text-anchor="middle">5</text>'); lab('Keynote: read the matching note on the same sheet'); y+=34
    v=View(0,0,1); v.dim(0,0,0,0,0) if False else None
    rows.append(f'<line x1="{x0+4}" y1="{y}" x2="{x0+56}" y2="{y}" stroke="{INK}" stroke-width="0.6"/><line x1="{x0+6}" y1="{y+4}" x2="{x0+14}" y2="{y-4}" stroke="{INK}" stroke-width="1.1"/><line x1="{x0+46}" y1="{y+4}" x2="{x0+54}" y2="{y-4}" stroke="{INK}" stroke-width="1.1"/>'); lab('Dimension, feet and inches'); y+=30
    rows.append(f'<line x1="{x0+4}" y1="{y}" x2="{x0+56}" y2="{y}" stroke="{INK}" stroke-width="0.8" stroke-dasharray="4 3"/>'); lab('Hidden or above (header, sill, swing)'); y+=30
    rows.append(f'<line x1="{x0+4}" y1="{y}" x2="{x0+56}" y2="{y}" stroke="{RED}" stroke-width="1.6"/>'); lab('Critter barrier: apron, liner or hardware cloth'); y+=30
    rows.append(f'<line x1="{x0+4}" y1="{y}" x2="{x0+56}" y2="{y}" stroke="#1F6B5E" stroke-width="0.8" stroke-dasharray="6 3"/>'); lab('Drip irrigation line'); y+=34
    hat=[('earth','Earth'),('gravel','Gravel'),('concrete','Concrete'),('soil','Garden soil')]
    for i,(p,t) in enumerate(hat):
        xx=x0+i*105
        rows.append(f'<rect x="{xx+4}" y="{y-12}" width="34" height="24" fill="url(#{p})" stroke="{INK}" stroke-width="0.8"/><text x="{xx+44}" y="{y+4}" font-family="{SANS}" font-size="10.5" fill="{INK}">{t}</text>')
    y+=34
    rows.append(endgrain(x0+21,y,24,18)); rows.append(f'<rect x="{x0+105+4}" y="{y-9}" width="34" height="18" fill="#F6F1E8" stroke="{INK}" stroke-width="0.9"/><text x="{x0+105+44}" y="{y+4}" font-family="{SANS}" font-size="10.5" fill="{INK}">Cedar, seen</text>')
    rows.append(f'<text x="{x0+44}" y="{y+4}" font-family="{SANS}" font-size="10.5" fill="{INK}">Lumber, cut</text>')
    rows.append(f'<rect x="{x0+210+4}" y="{y-9}" width="34" height="18" fill="url(#panel)" stroke="{INK}" stroke-width="0.8"/><text x="{x0+210+44}" y="{y+4}" font-family="{SANS}" font-size="10.5" fill="{INK}">Cattle panel</text>')
    rows.append(f'<rect x="{x0+315+4}" y="{y-9}" width="34" height="18" fill="url(#hex)" stroke="{INK}" stroke-width="0.8"/><text x="{x0+315+44}" y="{y+4}" font-family="{SANS}" font-size="10.5" fill="{INK}">Hex mesh</text>')
    svg.append(''.join(rows))

def cover_sheet():
    svg=[]; site(svg); legend_svg(svg)
    idx=[('G-001','Cover, site plan, symbols','All'),('B-101','Planter bed, good: one course, 4×4 corner posts','Beds'),('B-102','Planter bed, better: two courses, gopher liner','Beds'),
         ('B-103','Planter bed, best: two courses, liner, cap and stain','Beds'),('F-101','Fence, good: 24" hex mesh on T-posts','Fence'),('F-102','Fence, better: 48" welded wire, floppy top','Fence'),
         ('F-103','Fence, best: 8\' deer mesh on treated posts','Fence'),('F-104','Fence, excellent: cedar posts, cattle panel, deer wires','Fence'),('F-501','Gate details, hinges and latch (excellent)','Fence')]
    tiers=[('Good','B-101','F-101','Rabbits'),('Better','B-102','F-102','Rabbits, raccoons, groundhogs'),('Best','B-103','F-103','Deer, plus the above'),('Excellent','B-103','F-104 + F-501','Deer, plus the above; framed cedar gate')]
    abbr=[('AFG','above finished grade'),('CLR','clear'),('DIA','diameter'),('HDG','hot-dip galvanized'),('MIN','minimum'),('O.C.','on center'),('PT','pressure-treated'),('TYP','typical')]
    gn=['This set is for planning and building a home garden. It is not a permit set.',
        'Call 811 at least two working days before digging or driving posts. '+src('<a href="https://call811.com/">call811.com</a>'),
        'Check town and HOA rules for fence height, material and setback before you buy.',
        'Fasteners touching pressure-treated wood: hot-dip galvanized or stainless. '+src('IRC R317.3.1'),
        'Fence heights and aprons follow '+UGA+'.',
        'Post footings: local frost depth or 36", whichever is deeper; confirm with your building department. '+pc(),
        'Sizes on the site plan are an example. Your set uses the beds and fence you draw in the app.']
    html=[f'<div style="position: absolute; left: 800px; top: 392px; width: 420px; font-family: {SANS}; color: {INK}; display: flex; flex-direction: column; gap: 14px">'
          f'<section><div style="font-size: 11.5px; font-weight: 600; letter-spacing: 0.08em; border-bottom: 1.4px solid {INK}; padding-bottom: 3px; margin-bottom: 4px">ABBREVIATIONS</div>'
          f'<div style="display: grid; grid-template-columns: 44px 1fr 44px 1fr; gap: 2px 8px; font-size: 10.5px">'+''.join(f'<b>{a}</b><span>{b}</span>' for a,b in abbr)+'</div></section>'
          f'<section><div style="font-size: 11.5px; font-weight: 600; letter-spacing: 0.08em; border-bottom: 1.4px solid {INK}; padding-bottom: 3px; margin-bottom: 4px">LEVELS IN THIS SET</div>'
          + table(['Level','Bed','Fence','Keeps out'],tiers,['70px','56px','100px','194px'])+'</section></div>',
          f'<div style="position: absolute; left: 40px; top: 640px; width: 720px; font-family: {SANS}; color: {INK}">'
          f'<div style="font-size: 13px; font-weight: 600; letter-spacing: 0.06em; border-bottom: 1.6px solid {INK}; padding-bottom: 4px; margin-bottom: 4px">SHEET INDEX</div>'
          + table(['Sheet','Title','Trade'],[(f'<b>{a}</b>',b,c) for a,b,c in idx],['70px','560px','90px']).replace('font-size: 10px','font-size: 11px; line-height: 1.6')+'</div>',
          notes_col(1240,40,296,[('General notes',numbered(gn_items()+gn)),('Project',f'<div>Example yard<br>[OWNER\'S ADDRESS]<br>Garden 24\'-0" × 15\'-0", (4) beds 4\'-0" × 8\'-0"<br>Gate on the south side, swings in.</div>'),('Build order',numbered(['Call 811 and mark the fence line and beds.','Set fence posts; let concrete cure (excellent level).','Hang mesh or panels, then the gate.','Build and fill the beds; run drip last.'])+'<div style="color: #6B7774">(practical choice)</div>'),('How to read this set',numbered(['Pick a level for beds and one for the fence.','Open that level\'s sheet: plan, elevation and details are all on one page.','Numbers in squares match the keynotes beside the drawings.','Every claim has a source or is marked practical choice.']))])]
    return page('G-001 Cover', sheet_frame(''.join(svg),''.join(html),std_titleblock(NO,'Cover, site plan','All levels')))

if __name__=='__main__':
    open(''+'CD-G-001.dc.html','w').write(cover_sheet()); print('ok')
