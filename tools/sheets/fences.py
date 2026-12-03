import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheets import *
from beds import INDEX
UGA=src('<a href="https://extension.uga.edu/publications/detail.html?number=C1027-9">UGA Extension C1027-9</a>')
T={
 'good':dict(no='F-101',name='Good',H=24,embed=18,postAbove=30,post='tpost',mesh='hex',apron=12,keeps='Rabbits',bay=96,gateH=36),
 'better':dict(no='F-102',name='Better',H=48,embed=24,postAbove=48,post='tpost',mesh='weld',apron=24,floppy=18,keeps='Rabbits, raccoons, groundhogs',bay=96,gateH=48),
 'best':dict(no='F-103',name='Best',H=96,embed=24,postAbove=96,post='pt4',mesh='deer',apron=12,bottom=24,keeps='Deer, plus the above',bay=96,gateH=96),
 'excellent':dict(no='F-104',name='Excellent',H=96,embed=36,postAbove=108,pergola=True,post='ced4',mesh='panel',apron=12,keeps='Deer, plus the above',bay=72,gateH=72,panel=50),
}

def post_w(t): return 1.5 if t['post']=='tpost' else 3.5

GP=3.5   # A1: gate posts are 4x4s set in concrete at every fence level

def gate_latch_z(gh): return min(40, gh-4)   # latch at 40" (F-501), lower on a gate shorter than that

def fence_elev(v,t,x0,bays,gate=True):
    """Typical elevation: posts, mesh, gate. The gate matches gate elevation 4: 4x4 posts in concrete (A1),
    4'-0" clear between them, 1" hex mesh over the lower 24" of the leaf. Returns post centre xs."""
    H=t['H']; bay=t['bay']; pw=post_w(t)
    xs=[x0+i*bay for i in range(bays+1)]
    if gate: xs.append(xs[-1]+48+GP)
    gposts=set(xs[-2:]) if gate else set()
    # mesh / panels
    for i in range(bays):
        a,b=xs[i],xs[i+1]
        if t['mesh']=='panel':
            v.rect(a+pw/2,0,b-a-pw,8,'med',fill='#F6F1E8')               # kickboard 2x8
            v.rect(a+pw/2,8,b-a-pw,t['panel'],'med')                    # frame
            v.hatch(a+pw/2+1.5,9.5,b-a-pw-3,t['panel']-3,'panel','x')
            v.line(a+pw/2,8+t['panel']+1.5,b-pw/2,8+t['panel']+1.5,'med')  # top rail
            for z in (66,80,94): v.line(a,z,b,z,'light')                # deer strands
        else:
            pat={'hex':'hex','weld':'mesh2','deer':'mesh2'}[t['mesh']]
            v.hatch(a+pw/2,0,b-a-pw,H,pat,'x'); v.line(a,H,b,H,'light')
            if t['mesh']=='deer': v.hatch(a+pw/2,0,b-a-pw,t['bottom'],'hex','x'); v.line(a,t['bottom'],b,t['bottom'],'light',dash='4 2')
            if t.get('floppy'): v.line(a,H+t['floppy']*0.7,b,H+t['floppy']*0.7,'light',dash='5 3')
    gh=t['gateH']
    for x in xs:
        if x in gposts and not t.get('pergola'):
            emb=frost_depth()+RULES['footing']['postIntoGravel']; up=gh+12 if t['post']=='tpost' else t['postAbove']
            footing(v,x); v.rect(x-GP/2,-emb,GP,up+emb,'med',fill='#fff')
        elif t['post']=='tpost':
            v.rect(x-0.75,-t['embed'],1.5,t['postAbove']+t['embed'],'med',fill='#5C6B68')
        else:
            v.rect(x-1.75,-t['embed'],3.5,t['postAbove']+t['embed'],'med',fill='#fff')
    if t.get('pergola'):
        # doubled 2x8 beam on the post faces, top flush with posts; 2x4 rafter tails on top every 16"
        v.rect(xs[0]-12,108-7.25,xs[-1]-xs[0]+24,7.25,'med',fill='#F6F1E8')
        x=xs[0]-8
        while x<=xs[-1]+8:
            v.rect(x-0.75,108,1.5,3.5,'med',fill='#F6F1E8'); x+=16
    if gate:
        a,b=xs[-2]+GP/2,xs[-1]-GP/2
        if t['post']=='tpost':   # galvanized tube gate on a 2x6 threshold, as gate elevation 4
            L,R,B,T=a+1,b-1,2,gh
            v.rect(a-0.5,-1.5,b-a+1,1.5,'med',fill='#E9E2D3')
            v.hatch(L+1,B+1,R-L-2,T-B-2,'mesh2','x'); v.hatch(L+1,B+1,R-L-2,min(24,T-B-2),'hex','x')
            v.rect(L,B,R-L,T-B,'heavy'); v.rect(L+0.7,B+0.7,R-L-1.4,T-B-1.4,'hair')
            for z in (B+4,T-4): v.rect(a-1.3,z-0.6,4.2,1.2,'med',fill=INK)
            lz=gate_latch_z(gh); v.poly([(b+0.2,lz-1.2),(R-1,lz-1.2),(R-2,lz),(R-1,lz+1.2),(b+0.2,lz+1.2)],'med',fill=INK)
        else:
            v.rect(a+0.5,1,b-a-1,gh-1,'heavy')
            v.line(a+0.5,1,b-0.5,gh*0.5,'med'); v.line(a+0.5,gh*0.5,b-0.5,gh,'med')
            v.hatch(a+2,2.5,b-a-4,gh-4,'mesh2','x'); v.hatch(a+2,2.5,b-a-4,24-2.5,'hex','x')
            B,T,L,R=1,gh,a+0.5,b-0.5
        # swing hint: dashed lines meet at the hinge side
        v.poly([(R,B),(L,(B+T)/2),(R,T)],'hair',dash='6 4',closed=False)
    return xs

def fence_sheet(k):
    t=dict(T[k]); no=t['no']; H=t['H']; svg=[]; html=[]
    if k=='excellent': t['embed']=frost_depth()+RULES['footing']['postIntoGravel']   # D2/A4: concrete to the frost rule, post 2 in into gravel
    # ---------- 1 PARTIAL PLAN ----------
    v=View(150,420,1.4)
    bay=t['bay']; pw=post_w(t)
    run_x=[i*bay for i in range(3)]+[2*bay+48]
    run_y=[i*bay for i in range(3)]
    # garden interior tint
    v.rect(0,0,run_x[-1]+30,run_y[-1]+30,'hair',fill='#F2F7F3',col='#F2F7F3')
    v.line(0,0,run_x[-1],0,'heavy'); v.line(0,0,0,run_y[-1],'heavy')
    v.line(run_x[-1],0,run_x[-1]+30,0,'light',dash='8 5'); v.line(0,run_y[-1],0,run_y[-1]+30,'light',dash='8 5')
    # apron outside (south and west)
    ap=t['apron']
    v.line(-ap,-ap,run_x[-1],-ap,'light',col=RED,dash='5 3'); v.line(-ap,-ap,-ap,run_y[-1],'light',col=RED,dash='5 3')
    for x in run_x: v.rect(x-pw*1.5,-pw*1.5,pw*3,pw*3,'med',fill=INK)
    for y in run_y[1:]: v.rect(-pw*1.5,y-pw*1.5,pw*3,pw*3,'med',fill=INK)
    # gate swing (inswing) between run_x[2] and run_x[3]
    g0,g1=run_x[2],run_x[3]
    a=v.P(g0+3,0); b=v.P(g0+3,48); c=v.P(g1-3,0)
    v.add(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="{INK}" stroke-width="1.2"/><path d="M{b[0]:.1f} {b[1]:.1f} A {48*v.s:.1f} {48*v.s:.1f} 0 0 1 {c[0]:.1f} {c[1]:.1f}" fill="none" stroke="{INK}" stroke-width="0.6" stroke-dasharray="4 3"/>')
    v.line(g0+3,0,g1-3,0,'hair',col='#fff')
    if k=='best':  # H-brace at corner along both runs
        for (x1,y1,x2,y2) in [(0,0,bay,0),(0,0,0,bay)]: v.line(x1,y1+(4 if y1==y2 else 0),x2,y2+(4 if y1==y2 else 0),'light',dash='2 2')
    v.dim(0,0,bay,0,40,fmt_ft(bay)+' O.C. MAX'); v.dim(bay,0,2*bay,0,40,fmt_ft(bay)+' O.C. MAX'); v.dim(g0,0,g1,0,40,"4'-0\" CLR")
    v.dim(0,0,0,bay,-40,fmt_ft(bay)+' O.C. MAX')
    v.key(bay*1.5,0,1,0,-64); v.key(bay,0,2,-40,-70); v.key(-ap,bay*1.5,3,-46,0); v.key(g0+24,30,6,40,-60)
    if k=='best': v.key(bay*0.5,4,7,-10,-60)
    if t.get('floppy'): v.key(-pw*1.5,-pw*1.5,13,-50,-40)
    svg.append(f'<text x="{v.P(140,140)[0]:.1f}" y="{v.P(140,140)[1]:.1f}" font-family="{SANS}" font-size="11" fill="{GREY}" letter-spacing="0.08em">GARDEN</text>')
    svg.append(north(585,72))
    svg.append(v.svg()); svg.append(view_title(40,520,560,1,no,'Partial plan, corner and gate',lab(v)))
    # ---------- 2 ELEVATION ----------
    ge=frost_depth()+RULES['footing']['gravelBelow'] if not t.get('pergola') else t['embed']   # gate footings reach the frost rule (A1)
    W=bay*2+48+GP; dep=max(t['embed'],ge)
    s_e=std(min(2.0, 470/(W+20), 300/(max(H,t['postAbove'],t['gateH']+12)+t.get('floppy',0)+dep+10)),'floor')
    e=View(720,430-(dep+6)*s_e-40,s_e)
    e.hatch(-10,-dep-6,W+20,dep+6,'earth','x'); e.line(-10,0,W+10,0,'heavy')
    xs=fence_elev(e,t,0,2,True)
    e.dim(0,0,bay,0,dep*s_e+26,fmt_ft(bay)+' O.C.'); e.dim(bay,0,2*bay,0,dep*s_e+26,fmt_ft(bay)+' O.C.'); e.dim(2*bay+GP/2,0,2*bay+GP/2+48,0,dep*s_e+26,"4'-0\" CLR")
    e.dim(W+2,0,W+2,H,30,fmt_ft(H))
    if t['post']=='tpost': e.key(xs[-1],-ge*0.55,27,40,0)
    elif not t.get('pergola'): e.key(xs[-1],-ge*0.55,26,40,0)
    e.dim(-2,0,-2,-t['embed'],-24,fmt_ft(t['embed']))
    if t.get('floppy'): e.dim(-2,H,-2,H+t['floppy']*0.7,-24,'18" FLOPPY TOP')
    e.key(bay*0.5,H*0.6 if t['mesh']!='panel' else 30,4,0,-(H*0.4)*s_e-46 if t['mesh']!='panel' else -(70)*s_e-40)
    e.key(bay,t['postAbove']*0.85,2,30,-24)
    e.key(2*bay+GP/2+24,t['gateH']*0.5,6,0,-(max(H,t['postAbove'])-t['gateH']*0.5)*s_e-40)
    if t['mesh']=='deer': e.key(bay*1.5,12,5,0,-(H-12)*s_e-46)
    if t['mesh']=='panel': e.key(bay*0.5,4,5,-80,40); e.key(bay*1.5,80,8,0,-(96-80)*s_e-34)
    if k=='excellent':
        CH=RULES['rabbitCloth']['heightIn']['value']
        e.line(0,CH,W,CH,'med',col=RED,dash='6 3'); e.dim(W+8,0,W+8,CH,34,fmt_ft(CH)+' CLOTH'); e.key(bay*1.5,CH,30,0,-(H-CH)*s_e-60)
    if t.get('pergola'):
        e.dim(W+2,0,W+2,t['postAbove'],62,fmt_ft(t['postAbove'])+' POST')
        e.key(bay*0.25,104.4,10,0,-(14)*s_e-40); e.key(bay*0.75+8,110,11,0,-(8)*s_e-40)
    svg.append(e.svg()); svg.append(view_title(640,520,560,2,no,'Elevation, typical bays and gate',lab(e)))
    # ---------- 3 SECTION THROUGH FENCE ----------
    top=max(H,t['postAbove'])+t.get('floppy',0)
    s_s=std(min(4.2, 430/(top+t['embed']+14)),'floor')
    BG=min(1000,1095-(t['embed']+12)*s_s)   # one grade line for the whole bottom row (Jason's drafting rule)
    t['BG']=BG
    sx=View(190,BG,s_s)
    sx.hatch(-34,-t['embed']-12,64,t['embed']+12,'earth','x'); sx.line(-34,0,30,0,'heavy')
    # post: outside is to the left
    if t['post']=='tpost':
        sx.rect(-0.75,-t['embed'],1.5,t['postAbove']+t['embed'],'med',fill='#5C6B68')
    else:
        if k=='excellent':
            # concrete collar, gravel base
            footing(sx,0,crown=False)
        sx.rect(-1.75,-t['embed'],3.5,t['postAbove']+t['embed'],'cut',fill='#fff')
    # mesh plane on outside face
    mx=-(post_w(t)/2)-0.4
    if t['mesh']=='panel':
        sx.rect(-1.75-1.5,8,1.5,t['panel'],'med',fill='#fff')   # 2x4 frame edge
        sx.rect(-1.75-1.5,0,1.5,8,'med',fill='#F6F1E8')         # kickboard
        for z in (66,80,94): sx.add(f'<circle cx="{sx.P(mx-1.5,z)[0]:.1f}" cy="{sx.P(mx-1.5,z)[1]:.1f}" r="2.4" fill="#fff" stroke="{INK}" stroke-width="0.9"/>')
        if k=='excellent':   # A2: 24 in hardware cloth on the outside face, every bay and the gate
            CH=RULES['rabbitCloth']['heightIn']['value']; sx.line(mx-1.9,0,mx-1.9,CH,'heavy',col=RED); sx.key(mx-1.9,CH*0.7,30,-60,-30)
        if t.get('pergola'):
            sx.rect(-1.75-1.5,108-7.25,1.5,7.25,'med',fill='#F6F1E8'); sx.rect(1.75,108-7.25,1.5,7.25,'med',fill='#F6F1E8')
            sx.rect(-12,108,24,3.5,'med',fill='#F6F1E8')
            for zz in (102.6,106.2): p1=sx.P(-3.25,zz); p2=sx.P(3.25,zz); sx.add(f'<line x1="{p1[0]:.1f}" y1="{p1[1]:.1f}" x2="{p2[0]:.1f}" y2="{p2[1]:.1f}" stroke="{INK}" stroke-width="0.9"/>')
            sx.key(3.25,104.4,10,60,0); sx.key(-9,109.75,11,-50,-20)
    else:
        sx.line(mx,0,mx,H,'heavy')
        if t.get('floppy'):
            sx.line(mx,H,mx-t['floppy']*0.7,H+t['floppy']*0.7,'med',dash=None)
        if t['mesh']=='deer': sx.line(mx-0.6,0,mx-0.6,t['bottom'],'med',col=RED)
    # apron outward along ground (left), bent at grade
    sx.line(mx,0.3,mx-t['apron'],0.3,'heavy',col=RED)
    for x in (mx-t['apron']*0.4,mx-t['apron']+1):
        p=sx.P(x,0.3); sx.add(f'<path d="M{p[0]-4:.1f} {p[1]+6:.1f} V{p[1]-1:.1f} H{p[0]+4:.1f} V{p[1]+6:.1f}" fill="none" stroke="{INK}" stroke-width="1"/>')
    sx.text(-33,-t['embed']-10,'OUTSIDE',9,col=GREY,weight=600,dy=14); sx.text(29,-t['embed']-10,'GARDEN',9,col=GREY,weight=600,anchor='end',dy=14)
    sx.dim(10,0,10,H,40,fmt_ft(H)); sx.dim(10,-t['embed'],10,0,40,fmt_ft(t['embed'])+' MIN')
    sx.dim(mx-t['apron'],0,mx,0,-22,fmt_ft(t['apron']))
    sx.key(0,t['postAbove']*(0.62 if t.get('pergola') else 0.75),2,70,0); sx.key(mx-t['apron']*0.5,0.3,3,-40,50)
    if t['mesh']!='panel': sx.key(mx,H*0.5,4,-70,0)
    if t.get('floppy'): sx.key(mx-t['floppy']*0.35,H+t['floppy']*0.35,5,-60,-20)
    if t['mesh']=='deer': sx.key(mx-0.6,t['bottom']*0.6,5,-70,-30)
    if t['mesh']=='panel': sx.key(mx-2.5,42,4,-70,0); sx.key(mx-2.5,4,5,36,-40); sx.key(mx-1.5,80,8,-70,0); sx.key(0,-t['embed']*0.5,9,36,40)
    svg.append(sx.svg()); svg.append(view_title(40,1110,280,3,no,'Section through fence',lab(sx)))
    # ---------- 4 / 5 DETAILS ----------
    d4,d5,kn_extra=details(k,t)
    svg.append(d4); svg.append(d5)
    g4,gkn,ghw=gate_view(k,t); svg.append(g4)
    # ---------- notes ----------
    kn=[(1,{'tpost':'Line and corner posts at 8\'-0" O.C. max; post size in keynote 2.','pt4':'4×4 pressure-treated post, ground-contact rated, 10\' long.','ced4':f'4×4 cedar post, {post_stock_ft(t["postAbove"])}\' long (9\'-0" above grade for the pergola, concrete to the frost rule), at 6\'-0" O.C. max. (D2)'}[t['post']]),
        (2,(f'Steel T-post, 1.25 lb/ft, {RULES["fenceTiers"][k]["linePost"].split("-")[1]}\' long, line and corner: {fmt_ft(t["postAbove"])} up, {fmt_ft(t["embed"])} driven. Gate posts are 4×4s (26). ' if t['post']=='tpost'
            else f'Post, {fmt_ft(t["postAbove"])} above grade, {fmt_ft(t["embed"])} min. embedment. ')+pc()),
        (3,f'{fmt_ft(t["apron"])} apron of 1" mesh laid flat outside, pinned with landscape staples at 12" O.C. or buried 2". '+UGA),
        (4,{'hex':'1" hex mesh, 36" wide: 24" up, 12" bent out as apron. '+UGA,
            'weld':'48" galvanized welded wire, 2"×4" mesh, attached to posts with wire clips. '+UGA,
            'deer':'8\' deer fence mesh, polypropylene or steel, with top tension wire. '+UGA,
            'panel':'Cattle panel, 50" tall, cut to bay, set in 2×4 cedar frame. '+pc()}[t['mesh']]),
    ]
    if t.get('floppy'): kn.append((5,'18" floppy top of 1" hex mesh, unsupported, leaning outward. '+UGA))
    if t.get('floppy'): kn.append((13,'Corners: slit the floppy top down to the top clip each side of the corner post, overlap the flaps 6", hog-ring 6" O.C. (UGA is silent on corners.) '+pc()))
    if t['mesh']=='deer': kn.append((5,'Bottom 24" of 1" hex mesh over deer mesh for small animals; overlaps apron. '+UGA))
    if t['mesh']=='panel': kn.append((5,'2×8 cedar kickboard, bottom 1" below grade. '+pc()))
    kn.append((6,{'good':'4\' × 3\' steel garden gate; see detail 4.','better':'4\' × 4\' welded-wire tube gate on 4×4 posts; see detail 4.','best':'4\' × 8\' framed gate with deer mesh infill; see detail 4.','excellent':'Cedar gate, see F-501 for frame, hinges and latch.'}[k]))
    if k=='best': kn.append((7,'H-brace at corners and gate posts: 4×4 horizontal brace, diagonal tension wire. '+pc()))
    if t.get('pergola'):
        kn.append((10,'Pergola beam: doubled 2×8 cedar, one each face of the posts, top flush with post tops at 9\'-0", (2) 1/2" HDG through-bolts per post. '+pc()))
        kn.append((11,'2×4 cedar rafter tails on edge, 24" long, at 16" O.C., toe-screwed to the beam; string lights optional. '+pc()))
    if k=='excellent':
        rc=RULES['rabbitCloth']; kn.append((30,f'{rc["heightIn"]["value"]:g}" tall {rc["mesh"]["value"]}, continuous around the whole perimeter, every bay and the gate, on the outside face; bottom edge at grade over the apron. Lap {rc["spliceLapIn"]["value"]:g}" at splices; staple {rc["fastenOC"]["value"]:g}" O.C. top and bottom. (A2)'))
    if k=='excellent': kn.append((8,'High-tensile deer wires at 66", 80" and 94" on insulator-free standoffs. '+pc())); kn.append((9,f'Post set in concrete, {RULES["footing"]["holeDia"]:g}" belled hole over {RULES["footing"]["gravelBelow"]:g}" gravel; see detail 6.'))
    kn+=kn_extra+gkn
    gn=[f'Fence height and apron per {UGA}. This level keeps out: {t["keeps"].lower()}.',
        'Check town and HOA rules for fence height, material and setback; some require a permit over 6\'-0".',
        'Fasteners and connectors in contact with pressure-treated lumber: hot-dip galvanized or stainless. '+src('IRC R317.3.1'),
        'Bays split each side into equal spaces no wider than shown. Gate starts on the south side; move it to suit your yard.']
    blocks=[('General notes',numbered(gn_items(no)+gn)),('Keynotes',keynotes(sorted(kn,key=lambda x:x[0])))]
    if ghw: blocks.append(('Gate hardware, suggested',table(['Item','Spec','Qty'],ghw,['62px','190px','40px'])))
    if k=='good': blocks.append(('Where to buy','<p style="margin:0;font-size:9.5px;line-height:1.35">Farm stores and home centers stock 4\' galvanized walk gates with screw hinge pins. Not an endorsement.</p>'))
    html.append(notes_col(1240,40,296,blocks))
    return page(f'{no} Fence, {t["name"]}', sheet_frame(''.join(svg),''.join(html),std_titleblock(no,f'Fence, {t["name"].lower()}',f'Fence · {t["name"]} ({fmt_ft(H)}, keeps out {t["keeps"].split(",")[0].lower()})')))

def details(k,t):
    no=t['no']; out4=[]; out5=[]; kx=[]
    if k=='good':
        d=View(760,t['BG'],9)  # mesh to T-post elevation
        d.hatch(-12,-8,24,8,'earth','x'); d.line(-12,0,12,0,'heavy')
        d.rect(-0.75,-8,1.5,32,'med',fill='#5C6B68')
        for z in range(2,30,3): d.line(-1.1,z,1.1,z,'hair',col='#fff')
        d.hatch(-12,0,24,24,'hex','x')
        for z in (4,12,20): p=d.P(0.9,z); d.add(f'<path d="M{p[0]-5:.1f} {p[1]-3:.1f} q5 6 10 0" fill="none" stroke="{RED}" stroke-width="1.6"/>')
        d.dim(12,0,12,24,26,'2\'-0"'); d.key(0.9,12,10,70,-40)
        out4=[d.svg(),view_title(640,1110,280,5,no,'Mesh to T-post',lab(d))]
        q=View(1100,t['BG'],9)
        q.hatch(-16,-8,30,8,'earth','x'); q.line(-16,0,14,0,'heavy')
        q.line(0,0,0,24,'heavy'); q.line(0,0.3,-12,0.3,'heavy',col=RED)
        for x in (-4,-11): p=q.P(x,0.3); q.add(f'<path d="M{p[0]-4:.1f} {p[1]+20:.1f} V{p[1]-1:.1f} H{p[0]+4:.1f} V{p[1]+20:.1f}" fill="none" stroke="{INK}" stroke-width="1.1"/>')
        q.dim(-12,0,0,0,40,'1\'-0"'); q.key(-4,-1,11,-70,40); q.text(-15,4,'OUTSIDE',8.5,col=GREY,weight=600)
        out5=[q.svg(),view_title(940,1110,280,6,no,'Apron pin',lab(q))]
        kx=[(10,'Galvanized fence clips or 14 ga tie wire, 3 per post min.'),(11,'6" landscape staple, 12" O.C.')]
    elif k=='better':
        d=View(800,1000,5.2)  # floppy top section
        d.line(0,27,0,48,'heavy'); d.rect(-0.75+1,30,1.5,24,'med',fill='#5C6B68')
        bp=d.P(-3,27); d.add(f'<path d="M{bp[0]:.1f} {bp[1]:.1f} h14 l4 -7 l5 14 l4 -7 h14" fill="none" stroke="{INK}" stroke-width="0.8"/>')
        d.line(0,48,-12.6,60.6,'med'); 
        for z in (44,48): p=d.P(0,z); d.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="3" fill="none" stroke="{RED}" stroke-width="1.4"/>')
        d.dim(0,48,-12.6,60.6,-22,'18"'); d.key(0,48,12,60,-20); d.key(-6,54,5,-50,-20); d.text(-12,36,'OUTSIDE',8.5,col=GREY,weight=600,anchor='end')
        # corner inset, plan (keynote 13): the floppy top is slit at the corner post and the two flaps overlap 6"
        c=View(800,660,3.6)
        c.line(0,0,22,0,'heavy'); c.line(0,0,0,22,'heavy')             # mesh, two runs, at the post
        c.line(-1,-1,22,-8,'med',dash='5 3'); c.line(-1,-1,-8,22,'med',dash='5 3')   # floppy top leaning out, seen from above
        c.poly([(-1,-1),(6.5,-3.4),(-3.4,6.5)],'light',fill='#F6E3DC',col=RED)        # 6 in overlap of the two flaps
        c.rect(-1,-1,2,2,'med',fill='#5C6B68')
        for (x,y) in ((2.5,-2),(-2,2.5)): q2=c.P(x,y); c.add(f'<circle cx="{q2[0]:.1f}" cy="{q2[1]:.1f}" r="2.6" fill="none" stroke="{RED}" stroke-width="1.3"/>')
        c.key(-2,2.5,13,-50,-20); c.text(4,24,'CORNER, PLAN',8.5,col=GREY,weight=600,dy=-6)
        out4=[d.svg(),c.svg(),view_title(640,1110,280,5,no,'Floppy top',lab(d))]
        q=View(1120,t['BG'],6)
        q.hatch(-28,-8,40,8,'earth','x'); q.line(-28,0,12,0,'heavy'); q.line(0,0,0,30,'heavy')
        q.line(0,6,-0.5,6,'hair'); q.line(-0.4,6,-0.4,-0.5,'med',col=RED); q.line(-0.4,-0.5,-24,-0.5,'heavy',col=RED)
        for z in (2,6): p=q.P(0,z); q.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="3" fill="none" stroke="{RED}" stroke-width="1.4"/>')
        q.dim(-24,0,0,0,40,'2\'-0"'); q.key(0,4,12,50,-20); q.key(-14,-0.5,3,-50,30)
        out5=[q.svg(),view_title(940,1110,280,6,no,'Apron to fence',lab(q))]
        kx=[(12,'Hog rings at 12" O.C. joining hex mesh to welded wire. '+pc())]
    elif k=='best':
        d=View(690,t['BG'],1.85)  # H-brace elevation
        d.hatch(-10,-30,120,30,'earth','x'); d.line(-10,0,110,0,'heavy')
        for x in (0,96): d.rect(x-1.75,-24,3.5,120,'med',fill='#fff')
        d.rect(1.75,62,92.5,3.5,'med',fill='#fff')
        d.line(94,96,2,2,'med',col=RED); d.line(94,94,2,4,'med',col=RED)
        d.dim(0,0,96,0,62,"8'-0\""); d.dim(98,0,98,62,26,"5'-2\"")
        d.key(48,63.75,13,0,-60); d.key(48,49,14,40,30)
        out4=[d.svg(),view_title(640,1110,280,5,no,'Corner H-brace',lab(d))]
        q=View(1110,t['BG'],5.5)
        q.hatch(-24,-8,40,8,'earth','x'); q.line(-24,0,16,0,'heavy'); q.rect(-1.75,-8,3.5,48,'cut',fill='#fff')
        q.line(-2.2,0,-2.2,40,'heavy'); q.line(-2.8,0,-2.8,24,'med',col=RED); q.line(-2.8,0.3,-14,0.3,'heavy',col=RED)
        for z in (6,18,30): p=q.P(-2.2,z); q.add(f'<rect x="{p[0]-2:.1f}" y="{p[1]-5:.1f}" width="4" height="10" fill="{INK}"/>')
        q.dim(6,0,6,24,26,"2'-0\""); q.key(-2.2,30,15,-60,-20); q.key(-2.8,12,5,-60,10)
        out5=[q.svg(),view_title(940,1110,280,6,no,'Mesh at post',lab(q))]
        kx=[(13,'4×4 horizontal brace, notched into posts, 2 1/2" HDG screws. '+pc()),(14,'Double loop of 12 1/2 ga high-tensile wire, twisted tight. '+pc()),(15,'1 1/2" HDG fence staples, 12" O.C.; do not drive tight on poly mesh.')]
    else:
        d=View(700,t['BG'],3.2)  # bay frame close-up
        d.hatch(-6,-6,80,6,'earth','x'); d.line(-6,0,74,0,'heavy')
        for x in (0,72): d.rect(x-1.75,-6,3.5,100,'med',fill='#fff')
        d.rect(1.75,-1,68.5,8.25,'med',fill='#F6F1E8'); d.rect(1.75,7.25,68.5,52,'med'); d.hatch(3.25,8.75,65.5,49,'panel','x')
        d.rect(1.75,59.25,68.5,3.5,'med',fill='#F6F1E8')
        for z in (66,80,94):
            d.line(1.75,z,70.25,z,'light')
            for x in (0,72): p=d.P(x+(-2.5 if x else 2.5),z); d.add(f'<circle cx="{p[0]:.1f}" cy="{p[1]:.1f}" r="2.2" fill="{INK}"/>')
        d.dim(0,0,72,0,36,"6'-0\" O.C."); d.dim(74,0,74,59.25,30,"4'-11 1/4\"")
        d.key(36,3,5,150,6); d.key(36,33,4,60,-80); d.key(36,61,16,-70,-40); d.key(36,80,8,40,-30)
        out4=[d.svg(),view_title(640,1110,280,5,no,'Typical bay',lab(d))]
        F=RULES['footing']; D=frost_depth(); r=F['holeDia']/2; bl=F['bellIn']['value']; gv=F['gravelBelow']; pig=F['postIntoGravel']
        BG=t['BG']; q=View(1130,BG,std(min(4.6,(1095-BG)/(D+gv+4),(BG-600)/24),'floor'))  # post footing section, 12 in belled hole (A1)
        q.hatch(-22,-D-gv-4,44,D+gv+4,'earth','x'); q.line(-22,0,22,0,'heavy')
        footing(q,0,depth=D)
        q.rect(-1.75,-D-pig,3.5,D+pig+12,'cut',fill='#fff')
        q.dim(-r,-D-gv,r,-D-gv,24,f'{F["holeDia"]:g}" DIA'); q.dim(r+bl+3,0,r+bl+3,-D,30,fmt_ft(D)+(' MIN' if D<=F['minDepth']['value'] else '')); q.dim(r+bl+3,-D,r+bl+3,-D-gv,30,f'{gv:g}"')
        q.dim(-r-bl,-D+F['bellHeightIn']['value'],-r-bl,-D,-24,'BELL')
        q.key(0,8,17,-70,-10); q.key(-3,-D/2,18,-60,0); q.key(-3,-D-gv/2,19,-60,0); q.key(3.5,1,20,60,-30)
        out5=[q.svg(),view_title(940,1110,280,6,no,'Post footing',lab(q))]
        kx=[(16,'2×4 cedar top rail; panel stapled to frame with 1 1/2" HDG staples.'),(17,'4×4 cedar post; bottom 2" in gravel for drainage.'),(18,f'Concrete, {F["holeDia"]:g}" dia hole (3× post width), belled slightly at the bottom; bottom at local frost depth or {F["minDepth"]["value"]:g}" min, whichever is deeper. (A1)'),(19,'6" compacted 3/4" gravel.'),(20,'Crown concrete 1 1/2" above grade to shed water.')]
    return ''.join(out4),''.join(out5),kx

def gate_view(k,t):
    """View 4: gate elevation for each level, with hardware. Returns (svg, keynotes, hardware rows)."""
    no=t['no']; CED='#F6F1E8'
    if k in ('good','better'):
        gh=t['gateH']; v=View(480,1000,3.125)
        tp=False; pw=3.5   # A1: gate posts are 4x4s set in concrete at every fence level
        D=frost_depth(); emb=D+RULES['footing']['postIntoGravel']; gvb=D+RULES['footing']['gravelBelow']
        BG=t['BG']; sc=std(min(3.125,(1095-BG)/(gvb+3),(BG-640)/(gh+30)),'floor'); v=View(480,BG,sc)
        v.hatch(-14,-gvb-3,74,gvb+3,'earth','x'); v.line(-14,0,60,0,'heavy')
        for x0 in (-pw,48): footing(v,x0+pw/2)
        for x0 in (-pw,48): v.rect(x0,-emb,pw,gh+12+emb,'med',fill='#fff')
        L,R,B,T=1,47,1.5 if tp else 2,gh
        v.hatch(L+1,B+1,R-L-2,T-B-2,'mesh2','x'); v.hatch(L+1,B+1,R-L-2,min(24,T-B-2),'hex','x')
        v.rect(L,B,R-L,T-B,'heavy'); v.rect(L+0.7,B+0.7,R-L-1.4,T-B-1.4,'hair')
        if not tp:
            v.rect(-0.5,-1.5,49,1.5,'med',fill='#E9E2D3')
        # hinges on the left post
        zs=(B+4,T-4)
        for z in zs:
            if tp:
                v.rect(-3.2,z-1,4.4,2,'med',fill=INK); v.line(-3.2,z,-0.2,z,'hair',col='#fff')
            else:
                v.rect(-2.8,z-0.6,4.2,1.2,'med',fill=INK); v.circle(-1.75,z,0.5,'med',fill='#fff')
        # latch on the right
        lz=T-4 if tp else gate_latch_z(gh)
        v.poly([(48.2,lz-1.2),(46,lz-1.2),(45,lz),(46,lz+1.2),(48.2,lz+1.2)],'med',fill=INK)
        if not tp: v.rect(48,lz-2.5,pw,5,'light')
        # dims
        v.dim(0,T+12,48,T+12,-18,"4'-0\" CLEAR"); v.dim(48+pw,0,48+pw,B,34 if not tp else 30,'1\"' if tp else '2\"')
        v.dim(48+pw,B,48+pw,T,34 if not tp else 30,fmt_ft(T-B)); v.dim(-pw,0,-pw,-emb,-26,fmt_ft(emb))
        v.dim(48+pw,0,48+pw,lz,64,fmt_ft(lz)) if not tp else None
        kn=[]; hw=[]
        if tp:
            v.key(-0.75,zs[1],22,-50,-30); v.key(46.5,lz,23,30,-95); v.key(30,12,24,-125,20); v.key(24,T-0.5,21,30,-50); v.key(24,0.6,25,-60,46)
            kn=[(21,'4\'-0" wide galvanized steel walk gate, welded-wire infill, bought as a kit (see Where to buy). Kits run 36" to 48" tall; if yours is taller than the 30" posts, use 6\' T-posts at the gate. '+pc()),
                (22,'(2) clamp-on T-post gate hinges with the gate\'s pins; set the top hinge 4" down. '+pc()),
                (23,'Gravity fork latch, clamp-on, padlockable. '+pc()),
                (24,'1" hex mesh over the lower 24" of the gate, zip-tied 6" O.C., so rabbits can\'t slip through. '+pc()),
                (25,'Bottom gap 1 1/2" max; lay a 12" strip of hex mesh flat under the swing and pin it. '+pc())]
            hw=[('Gate','4\' wide galvanized walk gate kit, 36" to 48" tall','1'),('Hinges','T-post gate hinge set; check it fits the gate\'s frame tube','2'),('Latch','Gravity fork latch, padlockable','1'),('Ties','UV-rated zip ties, 8"','25')]
        else:
            v.key(-1.75,60 if gh>40 else 30,26,-60,-10); v.key(-1.75,zs[1],22,-60,20); v.key(46.5,lz,23,85,-50); v.key(30,12,24,-125,20); v.key(24,T-0.5,21,40,-30); v.key(24,-0.75,25,-60,50); v.key(48+pw/2,-14,27,60,40)
            kn=[(21,f'4\'-0" × {fmt_ft(gh)} galvanized tube gate, 2"×4" welded wire. '+pc()),
                (22,'(2) 5/8" × 6" screw hinge pins into the post, with the gate kit\'s adjustable straps. '+pc()),
                (23,f'Two-way fork latch at {fmt_ft(lz)}, padlockable. '+pc()),
                (24,'1" hex mesh over the lower 24" of the gate, zip-tied 6" O.C. '+pc()),
                (25,f'2×6 ground-contact treated threshold, top flush with grade; the {t["apron"]:g}" apron runs under it. '+pc()),
                (26,f'4×4 ground-contact treated gate posts, {post_stock_ft(gh+12)}\' long; the T-posts are too light to hang a gate. '+pc()),
                (27,f'Gate posts set in concrete at every fence level: {RULES["footing"]["holeDia"]:g}" belled hole to the frost rule over {RULES["footing"]["gravelBelow"]:g}" gravel. (A1)')]
            hw=[('Gate',f'4\'-0" × {fmt_ft(gh)} galvanized tube gate kit','1'),('Posts',f'4×4 × {post_stock_ft(gh+12)}\' ground-contact treated','2'),('Concrete','Post-hole concrete, 50 lb bags, per post schedule','—'),('Hinges','5/8" × 6" screw hinge pin + strap (kit)','2'),('Latch','Two-way fork latch, padlockable','1'),('Threshold','2×6 × 4\' ground-contact treated','1'),('Fasteners','HDG, per IRC R317.3.1','—')]
        return v.svg()+view_title(340,1110,280,4,no,'Gate elevation and hardware',lab(v)),kn,hw
    # best and excellent: tall framed gates, 1/2" scale
    gh=94 if k=='best' else 72
    D=frost_depth(); emb=D+RULES['footing']['postIntoGravel']; gvb=D+RULES['footing']['gravelBelow']
    BG=t['BG']; v=View(470,BG,std(min(2.083333,(1095-BG)/(gvb+3)),'floor'))
    up=96 if k=='best' else 108
    v.hatch(-14,-gvb-3,78,gvb+3,'earth','x'); v.line(-14,0,64,0,'heavy')
    for x0 in (-3.5,48):
        footing(v,x0+1.75)
        v.rect(x0,-emb,3.5,up+emb,'med',fill='#fff')
    L,R,B=0.5,47.5,1.5; T=B+gh
    v.hatch(L+3.5,B+3.5,R-L-7,T-B-7,'mesh2' if k=='best' else 'panel','x'); v.hatch(L+3.5,B+3.5,R-L-7,24-3.5,'hex' if k=='best' else 'mesh','x')
    v.rect(L,B,3.5,T-B,'med',fill=CED); v.rect(R-3.5,B,3.5,T-B,'med',fill=CED)
    v.rect(L+3.5,B,R-L-7,3.5,'med',fill=CED); v.rect(L+3.5,T-3.5,R-L-7,3.5,'med',fill=CED)
    mid=B+(T-B)/2
    v.rect(L+3.5,mid-1.75,R-L-7,3.5,'med',fill=CED)
    v.poly([(L+3.5,B+3.5),(L+3.5,B+7.5),(R-3.5,mid-1.75),(R-3.5,mid-5.75)],'med',fill=CED)
    v.poly([(L+3.5,mid+1.75),(L+3.5,mid+5.75),(R-3.5,T-3.5),(R-3.5,T-7.5)],'med',fill=CED)
    zs=(B+1.75,mid,T-1.75)
    for z in zs: v.poly([(-2.8,z-1.2),(0.6,z-1.2),(0.6,z-0.6),(9,z-0.35),(9,z+0.35),(0.6,z+0.6),(0.6,z+1.2),(-2.8,z+1.2)],'med',fill=INK)
    v.rect(42,39.5,8.5,1,'med',fill=INK); v.rect(49,38,2,3.5,'med',fill='#fff')
    v.dim(0,96,48,96,-16,"4'-0\" CLEAR"); v.dim(51.5,B,51.5,T,32,fmt_ft(gh))
    kn=[]; hw=[]
    if k=='best':
        v.key(-1.75,70,26,-60,0); v.key(8,zs[2],22,-60,-30); v.key(46,40,23,80,-40); v.key(24,12,24,90,40); v.key(12,mid+10,21,-100,40); v.key(L+1.75,30,28,-60,30)
        kn=[(21,'2×4 ground-contact treated frame, laid flat, half-lap corners, two diagonal braces running up from the hinge side; deer mesh infill. '+pc()),
            (22,'(3) 8" heavy-duty T-hinges, HDG, through-bolted to the post with 5/16" carriage bolts. '+pc()),
            (23,'Two-way gravity latch at 40", padlockable. '+pc()),
            (24,'1" hex mesh over the lower 24" of the gate. '+UGA),
            (26,f'4×4 ground-contact treated gate posts, {post_stock_ft(96)}\' long, in concrete to the frost rule ({RULES["footing"]["holeDia"]:g}" belled hole, A1); H-braced to the next post (keynote 7).'),
            (28,'Anti-sag cable and turnbuckle, top hinge corner to bottom latch corner. '+pc())]
        hw=[('Hinges','8" HD T-hinge, HDG, (2) 5/16" × 5" carriage bolts each','3'),('Latch','Two-way gravity latch, padlockable','1'),('Anti-sag','Cable + turnbuckle kit, 4\' gate','1'),('Posts',f'4×4 × {post_stock_ft(96)}\' ground-contact treated, concrete per post schedule','2')]
    else:
        v.rect(-3.5,82.75,55,7.25,'med',fill=CED); v.rect(-0.25,-1.5,48.5,1.5,'med',fill='#E9E2D3'); v.line(0,81,48,81,'light')
        for (x,y,n,dx,dy) in [(-1.75,zs[2],3,-60,-34),(46,40,4,80,-40),(24,-0.75,5,-70,60),(30,86.4,6,60,-50)]:
            p=v.P(x,y); svg_b=f'<line x1="{p[0]:.1f}" y1="{p[1]:.1f}" x2="{p[0]+dx:.1f}" y2="{p[1]+dy:.1f}" stroke="{INK}" stroke-width="0.6"/><g transform="translate({p[0]+dx:.1f} {p[1]+dy:.1f})"><circle r="13" fill="#fff" stroke="{INK}" stroke-width="1.1"/><line x1="-13" x2="13" stroke="{INK}" stroke-width="0.7"/><text y="-2.5" font-family="{SANS}" font-size="9.5" font-weight="600" text-anchor="middle" fill="{INK}">{n}</text><text y="9" font-family="{SANS}" font-size="7" text-anchor="middle" fill="{INK}">F-501</text></g>'
            v.add(svg_b)
    return v.svg()+view_title(340,1110,280,4,no,'Gate elevation' + (' and hardware' if k=='best' else ', see F-501'),lab(v)),kn,hw

if __name__=='__main__':
    for k in T: open(''+f'CD-{T[k]["no"]}.dc.html','w').write(fence_sheet(k))
    print('ok')
