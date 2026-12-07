# M8 Stage 2 (Jason, 2026-12-07 13:33Z): the approved Stage 1 system carried to the remaining M8 boards.
# Source = the Gate 2 frames. Only colour, the header and the band change; words, numbers and scripts stay
# as they are (checked by text diff in s2check.py). Layouts shift down where the band needs room.
import re, sys
from kit import *
import gate2, s1
P, F, INK = T['paper'], T['forest'], T['ink']
GLOW, MIST, RD = T['terraglow'], T['mist'], T['ruledark']
OUT = '/home/user/m8/out/project/'
BANDBG = (f'background: {F}; background-image: radial-gradient(ellipse 70% 120% at 88% 0%, rgba(226,162,59,0.16) 0%, rgba(226,162,59,0) 60%), '
          f'linear-gradient(180deg, {F} 0%, #1A4130 100%)')
ROOTBG = '<div style="position: absolute; inset: 0; background: #FAF7F0"></div>'

def dheader(current, step=None, label=None, extra=''):
    navs = ''
    for n in ['Site', 'Grow', 'Build', 'My gardens']:
        on = n == current
        navs += (f'<a href="#" {"aria-current=\"page\" " if on else ""}style="display: flex; align-items: center; height: 64px; box-sizing: border-box; border-bottom: 2px solid {P if on else "transparent"}; '
                 f'text-decoration: none; {fr(14, P if on else MIST, 600 if on else 500, 1)}">{n}</a>')
    right = ''
    if step:
        segs = ''.join(f'<span style="width: 20px; height: 3px; border-radius: 2px; background: {MIST if i < step-1 else (GLOW if i == step-1 else "rgba(250,247,240,0.22)")}"></span>' for i in range(7))
        right = (f'<div style="display: flex; flex-direction: column; align-items: flex-end; gap: 7px"><span style="{mono(11, MIST, "0.08em", 500, True)}">{label}</span>'
                 f'<span aria-hidden="true" style="display: flex; gap: 4px">{segs}</span></div>')
    return (f'<header style="position: relative; z-index: 5; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; height: 64px; padding: 0 56px; border-bottom: 1px solid {RD}">'
            f'<div>{wordmark(color=P, square=P, leaf=F)}</div><nav aria-label="Main" style="display: flex; gap: 32px">{navs}</nav><div style="display: flex; justify-content: flex-end; align-items: center; gap: 20px">{extra}{right}</div></header>')

def dsavechip(text='Saved · just now', icon=None):
    ic = icon if icon is not None else CHECK.replace('14', '12')
    return (f'<span style="display: inline-flex; align-items: center; gap: 6px; {fr(12.5, MIST, 500, 1)}"><span aria-hidden="true" style="display: flex">{ic}</span>{text}</span>'
            f'<button type="button" style="min-height: 32px; padding: 0 12px; border-radius: 999px; border: 1px solid rgba(250,247,240,0.6); background: transparent; {fr(12.5, P, 500, 1)}; cursor: pointer">Finish later</button>')

def band(inner, extra=''):
    return f'<div style="position: relative; {BANDBG}; color: {P}{extra}">{inner}</div>'

def bandbox(h):
    return f'<div aria-hidden="true" style="position: absolute; left: 0; top: 0; width: 100%; height: {h}px; {BANDBG}"></div>'

def nowrap(seg):
    # single-line titles stay on one line wherever the frame is shown (boards can render type a touch wider)
    return seg.replace('<h1 style="margin: 0;', '<h1 style="margin: 0; white-space: nowrap;', 1)

def ontitle(seg):
    """recolour a title zone (eyebrow, h1, lede) for the forest band"""
    def h1(m):
        st = m.group(1)
        st = st.replace(f'color: {INK}', f'color: {P}') if 'color:' in st else st.replace('margin: 0;', f'margin: 0; color: {P};', 1)
        return f'<h1 style="{st}"'
    seg = re.sub(r'<h1 style="([^"]*)"', h1, seg)
    seg = seg.replace('background: #B04A2A"></span>', f'background: {GLOW}"></span>')   # eyebrow dot
    for a, b in [(INK, MIST), ('#9B3D20', GLOW), ('#47534D', MIST), ('#5F6963', MIST)]:
        seg = seg.replace(f'color: {a}', f'color: {b}')
    return seg

def between(s, a, b, fn, inclusive_b=False):
    i = s.index(a); j = s.index(b, i + len(a)) + (len(b) if inclusive_b else 0)
    return s[:i] + fn(s[i:j]) + s[j:]

def swap_header(s, *a, **k):
    return re.sub(r'<header\b.*?</header>', dheader(*a, **k).replace('\\', '\\\\'), s, count=1, flags=re.S)

def height(s, h):
    s = s.replace('height: 900px; overflow: hidden', f'height: {h}px; overflow: hidden', 1)
    return s.replace('"height": 900}', f'"height": {h}}}', 1)

def retitle(s, new):
    return re.sub(r'<title>M8 G2 · ([^<]*)</title>', lambda m: f'<title>M8 S2 · {m.group(1)}</title>', s, count=1)

def src(name):
    return open(OUT + 'G2-' + name + '.dc.html').read()

def panelcap(s, sec, cap):
    # the left panel's title zone opens onto the band; the panel turns paper below it
    i = s.index(sec); j = s.index('"', i + len(sec))
    st = s[i:j].replace('background: #FAF7F0;', f'background: linear-gradient(180deg, transparent 0 {cap}px, {P} {cap}px);', 1)
    return s[:i] + st + s[j:]

# ---------- carried screens (absolute layouts) ----------
def steps():
    s = swap_header(src('BUILD-STEPS'), 'Build', 6, 'Step 6 of 7 · Build preview')
    s = s.replace(ROOTBG, ROOTBG + bandbox(236), 1)
    grid = '<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; flex: 1; align-items: start">'
    s = between(s, '<div style="position: absolute; left: 56px; top: 104px', grid, lambda g: nowrap(ontitle(g)))
    return s.replace(grid, grid.replace('gap: 12px;', 'gap: 12px; margin-top: 44px;'), 1)

def calendar():
    s = swap_header(src('R5-Calendar'), 'Grow')
    s = s.replace(ROOTBG, ROOTBG + bandbox(236), 1)
    svg = '<svg width="1440" height="900" viewBox="0 0 1440 900" style="position: absolute; left: 0; top: 0" role="img"'
    def leg(seg):
        return nowrap(ontitle(seg)).replace('border-radius: 7px; background: #1F4A36', f'border-radius: 7px; background: {P}')
    s = between(s, '<div style="position: absolute; left: 56px; top: 104px', svg, leg)
    s = s.replace(svg, svg.replace('top: 0"', 'top: 34px"'), 1)
    i = s.index(svg.replace('top: 0"', 'top: 34px"')); j = s.index('</svg>', i)
    g = s[i:j]
    # Jason 12/7: row rules ran through the crop names. Rules now sit between rows, under each one.
    g = re.sub(r'<line x1="100" y1="([\d.]+)" x2="1390" y2="[\d.]+"', lambda m: f'<line x1="100" y1="{float(m.group(1)) + 22:.1f}" x2="1390" y2="{float(m.group(1)) + 22:.1f}"', g)
    # Jason 12/7: harvest bars take the colour of the crop's own dot, so each row reads as one plant
    out, col = '', None
    for tok in re.split(r'(<circle cx="110" cy="[\d.]+" r="6" fill="#[0-9A-Fa-f]{6}"></circle>|<rect [^>]*rx="10" fill="#E2A23B"></rect>)', g):
        m = re.match(r'<circle cx="110" cy="[\d.]+" r="6" fill="(#[0-9A-Fa-f]{6})"', tok)
        if m: col = m.group(1)
        if col and tok.endswith('rx="10" fill="#E2A23B"></rect>'): tok = tok.replace('fill="#E2A23B"', f'fill="{col}"')
        out += tok
    # frost lines: the old pale blue (1.6:1 on paper) becomes ink, text at 7:1
    out = out.replace('stroke="#9CC4FF"', 'stroke="#5F6963"').replace('fill="#9CC4FF"', 'fill="#47534D"')
    # Jason 12/7: bars read chunky. Harvest 20 -> 12 px, start-indoors 14 -> 10 px, same centre line
    out = re.sub(r'y="([\d.]+)"( width="[\d.]+") height="20" rx="10"', lambda m: f'y="{float(m.group(1)) + 4:g}"{m.group(2)} height="12" rx="6"', out)
    out = re.sub(r'y="([\d.]+)"( width="[\d.]+") height="14" rx="7" fill="url\(#hatch5\)"', lambda m: f'y="{float(m.group(1)) + 2:g}"{m.group(2)} height="10" rx="5" fill="url(#hatch5)"', out)
    s = s[:i] + out + s[j:]
    # legend: Harvest swatch shows the crop colours instead of one gold bar
    s = s.replace('<span style="width: 30px; height: 14px; border-radius: 7px; background: #E2A23B"></span>Harvest',
                  '<span style="width: 30px; height: 10px; border-radius: 5px; background: linear-gradient(90deg, #D9472B 0 33%, #E08A1E 33% 66%, #4E8A3A 66%)"></span>Harvest', 1)
    return s

def week():
    s = swap_header(src('GROW-07-This-week'), 'My gardens')
    s = s.replace(ROOTBG, ROOTBG + bandbox(228), 1)
    pills = '<div style="display: flex; gap: 6px; flex-wrap: wrap">'
    s = between(s, '<section style="position: absolute; left: 56px; top: 104px', pills,
                lambda g: nowrap(ontitle(g)).replace('<span style="font-size: 13px">20 days', f'<span style="font-size: 13px; color: {P}">20 days'))
    s = s.replace(pills, pills.replace('flex-wrap: wrap', 'flex-wrap: wrap; margin-top: 58px'), 1)
    # the week's dates move to the top of the side column, so a wide title never crowds them
    d0 = '<span style="display: flex; flex-direction: column; align-items: flex-end; gap: 2px">'
    i = s.index(d0); j = s.index('</span></span>', i) + len('</span></span>')
    date = s[i:j].replace(d0, '<div style="position: absolute; left: 984px; right: 56px; top: 132px; display: flex; flex-direction: column; align-items: flex-start; gap: 4px">', 1)[:-len('</span>')] + '</div>'
    s = s[:i] + s[j:]
    s = s.replace('<aside style="position: absolute; left: 984px; right: 56px; top: 104px;', date + '<aside style="position: absolute; left: 984px; right: 56px; top: 254px;', 1)
    # Jason 12/7: the list read as lost. A photo per task (real ones only), and the list sits on paper with
    # hairlines instead of a cream box. Radish and hive have no photo in the library yet: a linen square holds the place.
    box = '<div style="flex: 1; min-height: 0; padding: 4px 22px 8px; border-radius: 8px; background: #F2ECDF; border: 1px solid #D8CFBC">'
    s = s.replace(box, '<div style="flex: 1; min-height: 0; border-bottom: 1px solid #D8CFBC">', 1)
    li = 'grid-template-columns: 44px 30px minmax(0,1fr) auto; gap: 12px; align-items: center; padding: 12px 0;'
    s = s.replace(li, 'grid-template-columns: 40px 52px 26px minmax(0,1fr) auto; gap: 14px; align-items: center; padding: 10px 0;')
    import json
    ph = json.load(open('/home/user/m8/gen/photo_ids.json'))
    pics = [ph['tomato'], ph['basil'], ph['lettuce'], None, '01aff3fc869db754859db4cc9486ec17', None, ph['fence_exc']]
    alts = ['Tomato plant', 'Basil', 'Lettuce', '', 'Colorado potato beetles on a potato leaf', '', 'Garden fence with its gate']
    out, k = '', 0
    for part in s.split('<input type="checkbox" id="t'):
        if k:
            pic = pics[k - 1]
            th = (f'<img src="/_blob/{pic}" alt="{alts[k - 1]}" style="width: 52px; height: 52px; border-radius: 4px; object-fit: cover; display: block">' if pic else
                  f'<span aria-hidden="true" style="width: 52px; height: 52px; border-radius: 4px; background: {T["linen"]}; display: block"></span>')
            out += th + '<input type="checkbox" id="t' + part
        else:
            out += part
        k += 1
    return out

SHOPIMG = {'LUMBER': s1.IMG['bed'][1], 'CONCRETE AND GRAVEL': s1.IMG['path'][1], 'FENCING AND WIRE': s1.IMG['fence'][3], 'GARDEN CENTER AND IRRIGATION': s1.IMG['soil'][0]}
def shop():
    s = swap_header(src('BUILD-SHOP'), 'Build', 6, 'Step 6 of 7 · Build preview')
    s = s.replace(ROOTBG, ROOTBG + bandbox(232), 1)
    # title out of the aside into the band, one line wide; totals and the list stay on paper below
    a0 = '<aside style="position: absolute; left: 0; top: 0; width: 360px; bottom: 0; display: flex; flex-direction: column; gap: 12px">'
    i = s.index(a0) + len(a0)
    j = s.index('<div style="display: flex; flex-direction: column"><div style="display: flex; justify-content: space-between; padding: 7px 0', i)
    title = s[i:j]; s = s[:i] + s[j:]
    title = nowrap(ontitle(title)).replace('font-size: 36px', 'font-size: 40px')
    title = title.replace('<p style="margin: 0;', '<p style="margin: 0; max-width: 640px;', 1)
    block = f'<div style="position: absolute; left: 56px; top: 104px; width: 900px; display: flex; flex-direction: column; gap: 12px">{title}</div>'
    s = s.replace('<div style="position: absolute; left: 56px; top: 104px; right: 56px; bottom: 28px">', block + '<div style="position: absolute; left: 56px; top: 264px; right: 56px; bottom: 28px">', 1)
    for k, bg in SHOPIMG.items():
        lab = f'{k}</span><table'
        m = re.search(r'<span style="([^"]*)">' + re.escape(lab), s)
        thumb = f'<span role="img" aria-label="" style="width: 40px; height: 40px; flex: none; border-radius: 4px; background: {bg}"></span>'
        s = s[:m.start()] + f'<span style="display: flex; align-items: center; gap: 10px; margin-bottom: 4px">{thumb}<span style="{m.group(1)}">{k}</span></span><table' + s[m.end():]
    return s

def paneltitle(s, w, pt, px, gap):
    # the left panel runs flush from the header down; its title zone carries its own forest band, so the band
    # always ends below the title however the title wraps (fixed band heights cut a 3-line title on the board)
    sec = f'<section style="position: absolute; left: 28px; top: 96px; width: {w}px;'
    i = s.index(sec); j = s.index('">', i)
    st = s[i:j].replace(f'left: 28px; top: 96px; width: {w}px;', f'left: 0; top: 64px; width: {w + 28}px;', 1).replace('bottom: 28px', 'bottom: 0', 1)
    st = st.replace('border-radius: 8px', 'border-radius: 0', 1)
    st = re.sub(r'padding: (\d+)px (\d+)px (\d+)px;', lambda m: f'padding: {m.group(1)}px {m.group(2)}px {m.group(3)}px {int(m.group(2)) + 28}px;', st, count=1)
    k = s.index('</h1>', j) + 5
    wrap = (f'<div style="margin: -{pt}px -{px}px 0 -{px + 28}px; padding: {pt + 32}px {px}px 30px {px + 28}px; display: flex; flex-direction: column; gap: {gap}px; {BANDBG}">'
            + ontitle(s[j + 2:k]) + '</div>')
    return s[:i] + st + '">' + wrap + s[k:]

def export():
    s = swap_header(src('R5-Export'), 'Build', 6, 'Step 6 of 7 · Build preview')
    s = s.replace(ROOTBG, ROOTBG + bandbox(64), 1)
    # Jason 12/7 (go): split screens keep only the forest header; the panel title stays ink on paper (Gate 2)
    return s

def layout():
    s = swap_header(src('R5-Layout'), 'Grow', 5, 'Step 5 of 7 · Layout')
    s = s.replace(ROOTBG, ROOTBG + bandbox(64), 1)
    return s  # header only, panel title on paper (Jason 12/7)

def beds():
    s = swap_header(src('R5-Beds'), 'Site', 3, 'Step 3 of 7 · Beds')
    return s.replace('<header style="position: relative;', f'<header style="{BANDBG}; position: relative;', 1)

def viewer():
    s = src('R10-Plan-desktop')
    i = s.index('<header style="position: absolute; left: 0; right: 0; top: 0; height: 68px;'); j = s.index('</header>', i)
    h = s[i:j]
    h = h.replace('border-bottom: 1px solid #D8CFBC', f'border-bottom: 1px solid {RD}; {BANDBG}; color: {P}', 1)
    h = h.replace('background: #E7DFCD', f'background: {RD}')                               # divider
    h = h.replace('background: #E3EADB; color: #47534D', f'background: rgba(250,247,240,0.12); color: {MIST}')  # chip
    h = h.replace('background: transparent; color: #17251F', f'background: transparent; color: {P}')
    h = re.sub(r'border: 1px solid #(?:5F6963|B5A88E|D8CFBC)', 'border: 1px solid rgba(250,247,240,0.6)', h)
    h = h.replace(f'color: {INK}', f'color: {P}').replace('color: #47534D', f'color: {MIST}')
    h = h.replace('fill="#1F4A36"', f'fill="{P}"', 1)
    return s[:i] + h + s[j:]

# ---------- redrawn screens (gate2 generators, dark header) ----------
def with_dark(fn, wrap=True):
    oh, oc = gate2.header, gate2.savechip
    gate2.header = (lambda *a, **k: band(dheader(*a, **k))) if wrap else dheader
    gate2.savechip = dsavechip
    try:
        return fn()
    finally:
        gate2.header, gate2.savechip = oh, oc

def site06(): return with_dark(gate2.site06)
def site06b(): return with_dark(gate2.site06b)
def save01():
    s = with_dark(gate2.save01)
    return s.replace('Not saved yet</span>', 'Not saved yet</span>', 1)

def save02():
    s = with_dark(gate2.save02, wrap=False)
    hs = s.index('<header'); A = s.index('<div style="padding: 40px 56px">', hs)
    K = s.index('<div style="border-bottom: 1px solid #D8CFBC">', A)
    top = s[hs:A] + ontitle(s[A:K]).replace('padding: 40px 56px', 'padding: 40px 56px 34px', 1) + '</div></div>'
    return s[:hs] + band(top) + '<div style="padding: 30px 56px 40px"><div style="display: flex; flex-direction: column; gap: 14px; width: 620px">' + s[K:]

def save03():
    s = with_dark(gate2.save03, wrap=False)
    hs = s.index('<header'); he = s.index('</header>', hs) + 9
    g0 = '<div style="display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 56px; padding: 40px 56px">'
    m0 = '<div style="display: flex; flex-direction: column; gap: 18px">'
    i = s.index(g0 + m0) + len(g0 + m0); K = s.index('<div style="border-bottom: 1px solid #D8CFBC">', i)
    title = s[i:K]
    s = s[:i] + s[K:]
    top = s[hs:he] + f'<div style="padding: 40px 56px 36px; max-width: 980px; display: flex; flex-direction: column; gap: 18px">{ontitle(title)}</div>'
    s = s[:hs] + band(top) + s[he:]
    s = s.replace(g0, g0.replace('padding: 40px 56px', 'padding: 32px 56px 40px'), 1)
    return height(s, 1010)

def save04():
    s = with_dark(gate2.save04, wrap=False)
    hs = s.index('<header'); A = s.index('<div style="padding: 40px 56px; max-width: 1100px">', hs)
    K = s.index('<div style="margin-top: 28px">', A)
    t = ontitle(s[A:K]).replace('padding: 40px 56px;', 'padding: 40px 56px 36px;', 1)
    t = t.replace('border: 1px solid #5F6963; border-radius: 999px; padding: 3px', 'border: 1px solid rgba(250,247,240,0.6); border-radius: 999px; padding: 3px')
    top = s[hs:A] + t + '</div>'
    s = s[:hs] + band(top) + '<div style="padding: 0 56px 40px; max-width: 1100px">' + s[K:].replace('<div style="margin-top: 28px">', '<div style="margin-top: 12px">', 1)
    # the storyboard toggle sits on the band: selected = paper pill, ink type
    s = s.replace("midBg: f ? 'transparent' : '#1F4A36', midFg: f ? '#17251F' : '#FAF7F0', doneBg: f ? '#1F4A36' : 'transparent', doneFg: f ? '#FAF7F0' : '#17251F'",
                  "midBg: f ? 'transparent' : '#FAF7F0', midFg: f ? '#FAF7F0' : '#17251F', doneBg: f ? '#FAF7F0' : 'transparent', doneFg: f ? '#17251F' : '#FAF7F0'")
    return s

FRAMES = {'BUILD-STEPS': steps, 'R5-Calendar': calendar, 'GROW-07-This-week': week, 'BUILD-SHOP': shop, 'R5-Export': export, 'R5-Layout': layout,
          'R5-Beds': beds, 'R10-Plan-desktop': viewer, 'Site-06-Sun-hours': site06, 'Site-06b-After-the-sun': site06b,
          'SAVE-01-Save-my-yard': save01, 'SAVE-02-Saves-as-you-go': save02, 'SAVE-03-Pick-up': save03, 'SAVE-04-My-gardens': save04}

# ---------- phones ----------
import build as B
def dmobheader(step_n, step_label):
    segs = ''.join(f'<span style="flex: 1; height: 3px; border-radius: 2px; background: {MIST if i < step_n-1 else (GLOW if i == step_n-1 else "rgba(250,247,240,0.22)")}"></span>' for i in range(7))
    return (f'<header style="border-bottom: 1px solid {RD}">'
            f'<div style="display: flex; align-items: center; justify-content: space-between; height: 56px; padding: 0 12px 0 20px">{wordmark(color=P, size=19, msize=26, square=P, leaf=F)}'
            f'<button type="button" aria-label="Menu: Site, Grow, Build, My gardens" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border: 0; background: transparent; color: {P}; cursor: pointer">{MENU}</button></div>'
            f'<div style="display: flex; flex-direction: column; gap: 6px; padding: 0 20px 12px"><span style="{mono(11, MIST, "0.08em", 500, True)}">Step {step_n} of 7 · {step_label}</span><span aria-hidden="true" style="display: flex; gap: 3px">{segs}</span></div></header>')

def dseqnav_mob():
    s = B.seqnav(True)
    s = s.replace(f'border-bottom: 1px solid {T["rule"]}', f'border-bottom: 1px solid {RD}', 1)
    s = s.replace(f'border-bottom: 2px solid {F}', f'border-bottom: 2px solid {GLOW}')
    s = s.replace(f'color: {INK}', f'color: {P}').replace(f'color: {T["ink2"]}', f'color: {MIST}')
    return s.replace(f'color: {F}', f'color: {GLOW}').replace(f'color: {T["ink3"]}', f'color: {MIST}')

def grow_phone():
    s = src('Grow-phone')
    hs = s.index('<header'); he = s.index('</header>', hs) + 9
    c0 = '<div style="display: flex; flex-direction: column; gap: 16px; padding: 24px 20px 0">'
    i = s.index(c0, he) + len(c0); K = s.index('<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr))', i)
    top = dmobheader(4, 'Plants') + f'<div style="display: flex; flex-direction: column; gap: 16px; padding: 24px 20px 28px">{ontitle(s[i:K])}</div>'
    s = s[:hs] + band(top) + '<div style="display: flex; flex-direction: column; gap: 16px; padding: 20px 20px 0">' + s[K:]
    s = s.replace('"height": 4060}', '"height": 4092}')
    return s.replace('M8 G2', 'M8 S2', 1)

def build_phone():
    m = B.build_mobile()
    hs = m.index('<header'); c0 = '<div style="display: flex; flex-direction: column; gap: 20px; padding: 24px 20px 0">'
    he = m.index(c0)
    i = he + len(c0); K = m.index('</p>', i) + 4
    top = dmobheader(6, 'Build preview') + dseqnav_mob() + f'<div style="display: flex; flex-direction: column; gap: 14px; padding: 24px 20px 28px">{ontitle(m[i:K])}</div>'
    m = m[:hs] + band(top) + c0.replace('padding: 24px 20px 0', 'padding: 20px 20px 0') + m[K:]
    # row pictures, as on the Stage 1 desktop ledger
    r0 = f'<sc-for list="{{{{ lines }}}}" as="L" hint-placeholder-count="5"><div style="display: flex; flex-direction: column; gap: 4px; padding: 14px 0; border-top: 1px solid {T["rule"]}">'
    pic = f'<div role="img" aria-label="{{{{ L.value }}}}" style="width: 64px; height: 64px; flex: none; border-radius: 4px; background: {{{{ L.bg }}}}; background-color: {T["linen"]}"></div>'
    r1 = f'<sc-for list="{{{{ lines }}}}" as="L" hint-placeholder-count="5"><div style="display: flex; gap: 14px; padding: 14px 0; border-top: 1px solid {T["rule"]}">{pic}<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 4px">'
    assert r0 in m
    m = m.replace(r0, r1, 1)
    j = m.index(r1) ; k = m.index('</sc-for>', j)
    m = m[:k] + '</div>' + m[k:]
    m = m.replace(B.SCRIPT, s1.build_script())
    m = m.replace('M8 pilot 3: Build summary and takeoff, phone', 'M8 S2: Build summary, phone').replace('"height": 2780}', '"height": 2911}')
    return m

FRAMES.update({'Grow-phone': grow_phone, 'Build-phone': build_phone})

if __name__ == '__main__':
    want = sys.argv[1:]
    for k, f in FRAMES.items():
        if want and k not in want: continue
        s = f()
        s = re.sub(r'<title>M8 G2 · ', '<title>M8 S2 · ', s, count=1)
        open(OUT + 'M8-S2-' + k + '.dc.html', 'w').write(s)
        print('M8-S2-' + k)

