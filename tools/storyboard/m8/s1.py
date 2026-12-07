# M8 Stage 1 (Jason, 2026-12-07 7:57 AM ET): richer pilots. Deep forest bands for header + title zones,
# paper working surfaces for dense specs, row-level build thumbnails back on Build, Grow photos kept.
import json, re
from kit import *
import grow2 as G, build as B, home as H, tokens as TK
P, F, NIGHT, INKD = T['paper'], T['forest'], T['night'], T['ink']
GLOW, MIST, RD = T['terraglow'], T['mist'], T['ruledark']

def darkheader(current, step_n, step_label, pad=56):
    navs = ''
    for n in ['Site', 'Grow', 'Build', 'My gardens']:
        on = n == current
        navs += (f'<a href="#" {"aria-current=\"page\" " if on else ""}style="display: flex; align-items: center; height: 64px; padding: 0 2px; box-sizing: border-box; '
                 f'border-bottom: 2px solid {P if on else "transparent"}; text-decoration: none; {fr(14, P if on else MIST, 600 if on else 500, 1)}">{n}</a>')
    segs = ''.join(f'<span style="width: 20px; height: 3px; border-radius: 2px; background: {MIST if i < step_n-1 else (GLOW if i == step_n-1 else "rgba(250,247,240,0.22)")}"></span>' for i in range(7))
    return (f'<header style="display: flex; align-items: center; justify-content: space-between; height: 64px; padding: 0 {pad}px; border-bottom: 1px solid {RD}">'
            f'{wordmark(color=P, square=P, leaf=F)}<nav aria-label="Main" style="display: flex; gap: 32px">{navs}</nav>'
            f'<div style="display: flex; flex-direction: column; align-items: flex-end; gap: 7px"><span style="{mono(11, MIST, "0.08em", 500, True)}">Step {step_n} of 7 · {step_label}</span>'
            f'<span aria-hidden="true" style="display: flex; gap: 4px">{segs}</span></div></header>')

def band(inner):
    # the forest band: brand richness on header + title; a faint ground-light gradient keeps it from reading flat
    return (f'<div style="background: {F}; background-image: radial-gradient(ellipse 70% 120% at 88% 0%, rgba(226,162,59,0.16) 0%, rgba(226,162,59,0) 60%), linear-gradient(180deg, {F} 0%, #1A4130 100%); color: {P}">{inner}</div>')

def darkseq(pad=56):
    items = ''
    for i, s in enumerate(B.SEQ):
        on = i == 0
        items += (f'<li style="flex: none"><a href="#" {"aria-current=\"step\" " if on else ""}style="display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 20px 0 0; margin-right: 16px; text-decoration: none; '
                  f'border-bottom: 2px solid {GLOW if on else "transparent"}; {fr(14, P if on else MIST, 600 if on else 500, 1)}">'
                  f'<span style="{mono(11.5, GLOW if on else MIST, "0")}">{i+1:02d}</span>{s}</a></li>')
    return f'<nav aria-label="Build steps" style="padding: 0 {pad}px"><ol style="display: flex; margin: 0; padding: 0; list-style: none">{items}</ol></nav>'

# ---------- Grow ----------
def grow_s1():
    g = ''.join(G.great_entry(i, c) for i, c in enumerate(G.GREAT))
    r = ''.join(G.row(8 + k, d, role) for k, (d, role, _, _) in enumerate(G.ROWS))
    a = G.row(12, G.ARTI, 'Crop · perennial')
    sec = lambda title, count: (f'<div style="display: flex; align-items: baseline; gap: 14px; padding-bottom: 12px">'
                                f'<h2 style="margin: 0; {cas(26, T["ink"], 1.15, "-0.01em")}">{title}</h2><span style="{mono(11, T["ink2"], "0.08em", 500, True)}">{count}</span></div>')
    facts = ''.join(f'<div style="display: flex; flex-direction: column; gap: 4px; padding: 0 0 0 20px; border-left: 1px solid {RD}"><span style="{mono(10.5, MIST, "0.1em", 500, True)}">{k}</span><span style="{mono(17, P, "0")}">{v}</span></div>'
                    for k, v in [('Season', 'Apr 20 – Oct 15'), ('Zone', '6b'), ('Sun in your beds', '9.6–10.4 hrs')])
    title = (f'<div style="padding: 44px 56px 48px">'
             f'<div style="display: flex; flex-direction: column; gap: 14px"><span style="{mono(11, MIST, "0.1em", 500, True)}">Grow · your crop picks</span>'
             f'<h1 style="margin: 0; {cas(48, P, 1.06, "-0.015em")}"><em style="font-style: italic; color: {GLOW}">{{{{ headWord }}}}</em> that fit your sun and frost dates.</h1>'
             f'<p style="margin: 0; max-width: 820px; {fr(16, MIST)}">{{{{ lede }}}}</p></div></div>')
    main = (f'<div style="display: flex; flex-direction: column; gap: 44px; min-width: 0">'
            f'<section aria-label="Great fit">{sec("Great fit", "{{ great }} of 8 picked")}'
            f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 40px; border-bottom: 1px solid {T["rule"]}">{g}</div></section>'
            f'<section aria-label="Cool-season crop and helpers" style="display: flex; flex-direction: column; gap: 4px">{sec("Cool-season crop and helpers", "1 crop · 4 helper plants")}'
            f'<p style="margin: 0 0 10px; max-width: 740px; {fr(14, T["ink2"], 400, 1.5)}">{G.HELP_TXT}</p><div style="border-bottom: 1px solid {T["rule"]}">{r}</div></section>'
            f'<section aria-label="Could also grow" style="display: flex; flex-direction: column; gap: 4px">{sec("Could also grow", "1 suggestion")}<div style="border-bottom: 1px solid {T["rule"]}">{a}</div></section></div>')
    body = (f'<div style="width: 1440px; background: {P}; font-family: {FR}; color: {T["ink"]}">{band(darkheader("Grow", 4, "Plants") + title)}'
            f'<div style="display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 56px; padding: 40px 56px 72px">{main}{G.rail()}</div>'
            f'<div style="padding: 0 56px 24px; {mono(10.5, T["ink3"], "0.06em")}">PHOTOS · WIKIMEDIA COMMONS, NPS, SAATPILOT, STARR · <a href="#" style="color: inherit">PHOTO CREDITS</a></div></div>')
    return doc('M8 Stage 1: Grow crop picks, desktop (forest band)', 1440, 2125, body, script=G.script())

# ---------- Build ----------
U = lambda i, pos: f"url(/_blob/{i}) {pos} no-repeat"
IMG = {  # same crops M7 Build 01 used; soil adds the two soil-fill pictures
 'bed': [U('04f3d7bfaca2bf1562171d21c4aa540c', 'center/cover'), U('75f8ef35205f8b89c3182a8614a90423', '50% 55%/cover'), U('e54e8abbf146a3a656f99e121e84f741', 'center/cover'),
         U('96ac1c6b6d7cef7a4839ed39d6fc79bf', '50% 50%/cover'), U('0440ea276b2eded9510f234239e1d1b6', '50% 60%/cover')],
 'soil': [U('cd0eb7b90955ddae6c6c95c942de0fe6', 'center/cover')] * 3 + [U('faf174c9891e20704c3bfb68c5a84c4c', 'center/cover'), U('0440ea276b2eded9510f234239e1d1b6', '50% 60%/cover')],
 'path': [U('04f3d7bfaca2bf1562171d21c4aa540c', '96% 86%/300%'), U('96ac1c6b6d7cef7a4839ed39d6fc79bf', '8% 94%/300%'), U('255b4142f520083954726f5c462d20c7', 'center/cover'), U('04f3d7bfaca2bf1562171d21c4aa540c', '4% 94%/300%')],
 'water': [U('ae2c842cf742595dbe8320b935f70417', '45% 50%/cover'), U('4c384daaaf5dbb90dd3567d0f1a56de4', 'center/cover'), U('3ab75bbdf3984a555f89bc46b95093ce', 'center/cover')],
 'fence': [U('bea078d6f97a6689a943d2b252b1271f', '42% 45%/200%'), U('693eafa637e2d8b35581856c90b256b6', 'center/cover'), U('335f08a099928df45e07f7fbc5e40a66', 'center/cover'), U('a07ee2c6ff6564e64416b9fff77e2030', 'center/cover')]}
ALT = {'bed': 'bed level', 'soil': 'soil', 'path': 'path surface', 'water': 'watering', 'fence': 'fence level'}

def build_script():
    s = B.SCRIPT.replace('  return {\n', '  const IMG = ' + json.dumps(IMG) + ';\n  return {\n', 1)
    for part, key, idx in [('Beds', 'bed', 's.bed'), ('Soil', 'soil', 's.bed'), ('Paths', 'path', 's.path'), ('Water', 'water', 's.water'), ('Fence', 'fence', 's.fence')]:
        s = s.replace("{ part: '%s', " % part, "{ part: '%s', bg: IMG.%s[%s], " % (part, key, idx), 1)
    return s

def ledger_s1():
    th = lambda t, al='left', w='': f'<th scope="col" style="padding: 0 12px 8px 0; text-align: {al}; {mono(10.5, T["ink2"], "0.08em", 500, True)}{"; width: " + w if w else ""}">{t}</th>'
    row = (f'<sc-for list="{{{{ lines }}}}" as="L" hint-placeholder-count="5"><tr style="vertical-align: top">'
           f'<td style="padding: 14px 16px 14px 0; border-top: 1px solid {T["rule"]}"><div role="img" aria-label="{{{{ L.value }}}}" style="width: 72px; height: 72px; border-radius: 4px; background: {{{{ L.bg }}}}; background-color: {T["linen"]}"></div></td>'
           f'<td style="padding: 16px 12px 14px 0; border-top: 1px solid {T["rule"]}"><div style="display: flex; flex-direction: column; gap: 4px"><span style="{mono(10.5, T["ink2"], "0.08em", 500, True)}">{{{{ L.part }}}}</span><span style="{cas(19, T["ink"], 1.2, "0")}">{{{{ L.value }}}}</span>'
           f'<span style="{fr(13, T["ink2"], 400, 1.45)}">{{{{ L.desc }}}}</span></div></td>'
           f'<td style="padding: 32px 12px 14px 0; border-top: 1px solid {T["rule"]}; {mono(12.5, T["ink"], "0")}; line-height: 1.5">{{{{ L.qty }}}}</td>'
           f'<td style="padding: 31px 12px 14px 0; border-top: 1px solid {T["rule"]}; text-align: right; white-space: nowrap"><span style="{mono(14, T["ink"], "0")}">{{{{ L.price }}}}</span> {est()}</td>'
           f'<td style="padding: 24px 0 14px; border-top: 1px solid {T["rule"]}; text-align: right"><sc-if value="{{{{ L.change }}}}" hint-placeholder-val="{{{{ true }}}}"><button type="button" onClick="{{{{ L.next }}}}" style="min-height: 44px; padding: 0 4px; border: 0; background: transparent; {fr(13.5, T["forest"], 600, 1)}; text-decoration: underline; text-underline-offset: 3px; cursor: pointer">Change</button></sc-if></td></tr></sc-for>')
    specrow = (f'<sc-if value="{{{{ excellent }}}}" hint-placeholder-val="{{{{ true }}}}"><tr><td></td><td colspan="4" style="padding: 0 0 16px">{B.spec_block()}</td></tr></sc-if>')
    total = (f'<tr><td></td><td colspan="2" style="padding: 14px 12px 0 0; border-top: 2px solid {T["ink"]}; {fr(14, T["ink"], 600, 1.3)}">Estimated total, this spring</td>'
             f'<td style="padding: 12px 12px 0 0; border-top: 2px solid {T["ink"]}; text-align: right; white-space: nowrap"><span style="{mono(18, T["ink"], "0", 500)}">{{{{ total }}}}</span> {est()}</td><td style="border-top: 2px solid {T["ink"]}"></td></tr>')
    return (f'<section aria-label="Your build" style="display: flex; flex-direction: column; gap: 12px"><h2 style="margin: 0; {cas(24, T["ink"], 1.2, "-0.005em")}">Your build</h2>'
            f'<table style="width: 100%; border-collapse: collapse"><thead><tr>{th("", w="88px")}{th("Part and pick")}{th("Size and amount", w="190px")}{th("Price", "right", "128px")}{th("", "right", "70px")}</tr></thead>'
            f'<tbody>{row}{specrow}{total}</tbody></table>{B.legend()}</section>')

def build_s1():
    title = (f'<div style="display: flex; flex-direction: column; gap: 14px; max-width: 980px; padding: 40px 56px 44px">'
             f'<span style="{mono(11, MIST, "0.1em", 500, True)}">Build · your build summary</span>'
             f'<h1 style="margin: 0; {cas(46, P, 1.06, "-0.015em")}">Eight cedar beds behind a <em style="font-style: italic; color: {GLOW}">deer-proof fence</em>, watered by drip.</h1>'
             f'<p style="margin: 0; {fr(16, MIST)}">{B.LEDE}</p></div>')
    main = f'<div style="display: flex; flex-direction: column; gap: 28px; min-width: 0">{B.questions()}{ledger_s1()}</div>'
    body = (f'<div style="width: 1440px; background: {P}; font-family: {FR}; color: {T["ink"]}">{band(darkheader("Build", 6, "Build preview") + darkseq() + "<div style=" + chr(34) + "border-top: 1px solid " + RD + chr(34) + "></div>" + title)}'
            f'<div style="display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: 48px; padding: 36px 56px 64px; align-items: start">{main}{B.summary()}</div></div>')
    return doc('M8 Stage 1: Build summary, desktop (forest band, row pictures)', 1440, 1598, body, script=build_script())

# ---------- Home ----------
def sources_s1(mobile=False):
    s = H.sources(mobile)
    s = s.replace(f'background: {T["cream"]}', f'background: {F}', 1)
    s = s.replace(f'border-top: 1px solid {T["rule2"]}', f'border-top: 1px solid {RD}')
    s = s.replace(eyebrow(), eyebrow(MIST)).replace(cas(28 if mobile else 36, T["ink"], 1.12), cas(28 if mobile else 36, P, 1.12))
    s = s.replace(f'color: {T["terraink"]}', f'color: {GLOW}').replace(fr(15, T["ink"], 600, 1.3), fr(15, P, 600, 1.3)).replace(fr(14.5, T["ink2"]), fr(14.5, MIST))
    return s
def closing_s1(mobile=False):
    s = H.closing(mobile)
    return s.replace(f'background: {T["forest"]}; color: {P}', f'background: {INKD}; color: {P}', 1).replace(f'color: {T["sunpale"]}', f'color: {GLOW}')
def home_s1():
    body = (f'<div style="width: 1440px; background: {P}; font-family: {FR}; color: {T["ink"]}">{H.hero()}{H.how()}{sources_s1()}{closing_s1()}</div>')
    return doc('M8 Stage 1: home page, desktop', 1440, 2900, body, css=H.ARR_CSS)

# ---------- Tokens ----------
def tokens_s1():
    s = TK.tokens()
    i = s.index('<header style="display: flex; justify-content: space-between'); j = s.index('</header>', i) + len('</header>')
    head = (f'<header style="margin: -64px -56px 0; padding: 56px 56px 52px; background: {F}; background-image: radial-gradient(ellipse 60% 140% at 90% 0%, rgba(226,162,59,0.16) 0%, rgba(226,162,59,0) 60%); display: flex; justify-content: space-between; align-items: flex-end; gap: 48px">'
            f'<div style="display: flex; flex-direction: column; gap: 14px">{wordmark(color=P, size=24, msize=34, square=P, leaf=F)}'
            f'<span style="{eyebrow(MIST)}">M8 · design kit · Stage 1, richer direction · Dec 7, 2026</span><h1 style="margin: 0; max-width: 900px; {cas(48, P, 1.08, "-0.015em")}">Deep forest where the brand speaks, <em style="font-style: italic; color: {GLOW}">warm paper</em> where you read the numbers.</h1></div>'
            f'<p style="margin: 0; max-width: 380px; {fr(14, MIST, 400, 1.5)}">Gate 1 tokens stay; Stage 1 adds the forest band, two on-forest colours and row pictures. Repo copy: <span style="{mono(12.5, P)}">src/styles/hortara-tokens.css</span>.</p></header>')
    s = s[:i] + head + s[j:]
    # A0: the surface rule, shown, plus the on-forest swatches with their contrast
    def dsw(name, hx, role, on=F):
        cp = TK.C(hx, on) if hx.startswith('#') else None
        return (f'<div style="display: flex; flex-direction: column; gap: 6px"><div style="height: 64px; border-radius: 4px; background: {hx}; border: 1px solid {T["rule"]}"></div>'
                f'<span style="{fr(13, T["ink"], 600, 1.2)}">--{name}</span><span style="{mono(12, T["ink"])}">{hx}</span><span style="{fr(12, T["ink2"], 400, 1.35)}">{role}</span>'
                + (f'<span style="{mono(10.5, T["ink3"], "0.04em")}">{cp:.1f}:1 on forest</span>' if cp else '') + '</div>')
    sw = (dsw('forest', F, 'Band: header, title zone, home bands') + dsw('ink', INKD, 'Deepest band: closing, footer') + dsw('paper', P, 'Type on forest; every working surface')
          + dsw('mist', MIST, 'Secondary type and nav on forest') + dsw('terraglow', GLOW, 'Accent words on forest (display only)') + dsw('ruledark', 'rgba(250,247,240,0.18)', 'Hairline on forest') + dsw('sun', T['sun'], 'Data on forest: step bar, season'))
    demo_rows = ''.join(f'<div style="display: grid; grid-template-columns: 56px minmax(0,1fr) 120px; gap: 14px; align-items: center; padding: 10px 0; border-top: 1px solid {T["rule"]}">'
                        f'<div style="width: 56px; height: 56px; border-radius: 4px; background: {bg}; background-color: {T["linen"]}"></div>'
                        f'<div style="display: flex; flex-direction: column; gap: 2px"><span style="{mono(10, T["ink2"], "0.08em", 500, True)}">{p}</span><span style="{cas(16, T["ink"], 1.2, "0")}">{v}</span></div>'
                        f'<span style="text-align: right; {mono(13, T["ink"])}">{pr}</span></div>'
                        for p, v, pr, bg in [('Beds', 'Wood bed · Better', '$2,348', IMG['bed'][1]), ('Soil', 'Topsoil + compost', '$652', IMG['soil'][1]), ('Fence', 'Excellent · with pergola', '$5,518', IMG['fence'][3])])
    demo = (f'<div style="border: 1px solid {T["rule"]}; border-radius: 8px; overflow: hidden">'
            f'<div style="background: {F}; padding: 18px 24px 22px; display: flex; flex-direction: column; gap: 8px"><span style="{mono(10.5, MIST, "0.1em", 500, True)}">Band · header and title</span>'
            f'<span style="{cas(28, P, 1.1)}">Eight cedar beds behind a <em style="color: {GLOW}">deer-proof fence</em>.</span><span style="{fr(13.5, MIST, 400, 1.45)}">Ledes and nav in mist; one accent in terraglow.</span></div>'
            f'<div style="background: {P}; padding: 6px 24px 14px">{demo_rows}</div></div>')
    rules = [('Band', 'Every app screen opens on a forest band: header, step bar, sub-nav, eyebrow, title and lede. 160 to 300 px tall. Never holds tables, forms or long lists.'),
             ('Working surface', 'Below the band: paper. Specs, tables, ledgers and lists stay ink on paper for easy reading.'),
             ('Home rhythm', 'Photo hero (night) → paper how-it-works → forest sources band → ink closing. Never two same-colour bands touching.'),
             ('Row pictures', 'Square 72 px material or build photos beside each part line and crop row; r4; a linen well if the photo fails.'),
             ('Accent on forest', 'Terraglow for one italic accent; the action button stays terracotta with white type (5.4:1).')]
    rl = ''.join(f'<div style="display: grid; grid-template-columns: 140px minmax(0,1fr); gap: 14px; padding: 10px 0; border-top: 1px solid {T["rule"]}"><span style="{fr(13, T["ink"], 600, 1.3)}">{a}</span><span style="{fr(13, T["ink2"], 400, 1.45)}">{b}</span></div>' for a, b in rules)
    a0 = (f'<section style="display: flex; flex-direction: column; gap: 22px; padding-top: 8px"><div style="display: flex; align-items: baseline; gap: 16px">'
          f'<span style="{mono(12, T["terraink"], "0.04em", 500)}">A0</span><h2 style="margin: 0; {cas(28, T["ink"], 1.15)}">Surfaces: forest band, paper to work on</h2>'
          f'<span style="{mono(11, T["terraink"], "0.08em", 600, True)}">New in Stage 1</span></div>'
          f'<div style="display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 16px">{sw}</div>'
          f'<div style="display: grid; grid-template-columns: minmax(0, 6fr) minmax(0, 5fr); gap: 48px; align-items: start">{demo}<div style="border-bottom: 1px solid {T["rule"]}">{rl}</div></div></section>')
    k = s.index('<section style="display: flex; flex-direction: column; gap: 22px; padding-top: 40px')
    s = s[:k] + a0 + s[k:]
    s = s.replace("M8 Gate 1: design tokens", "M8 Stage 1: design tokens (richer direction)")
    s = s.replace("'$preview': {'width': 1440, 'height': 4740}", "")
    return s.replace('"height": 4740', '"height": 5454')

if __name__ == '__main__':
    out = '/home/user/m8/out/project/'
    for name, fn in [('M8-S1-Tokens', tokens_s1), ('M8-S1-Home-desktop', home_s1), ('M8-S1-Grow-desktop', grow_s1), ('M8-S1-Build-desktop', build_s1)]:
        open(out + name + '.dc.html', 'w').write(fn()); print(name)
