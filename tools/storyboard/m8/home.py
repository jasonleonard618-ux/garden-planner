from kit import *
HERO='3e83615eb626dd8d1d8d896a57f52272'; YARD='bf95079adcaed7c1a6f644d4ad9df356'
HARVEST='ab8cfdc9f135ef6256a131f371aea5b4'; PLAN='91008a8ef6f958060e846c6182881014'
TIER1='05438e8d4cc92b3b2cb901435887c014'; TIER2='75a34534324c3ef5d5d1369da47f692d'
P=T['paper']

# ---------- arrival CSS (two identical keyframe sets so Replay can restart) ----------
def kf(sfx):
    return f'''
@keyframes shade{sfx}{{0%{{opacity:.58}}7%{{opacity:.58}}59%{{opacity:0}}100%{{opacity:0}}}}
@keyframes glow{sfx}{{0%{{opacity:0}}26%{{opacity:.85}}70%{{opacity:.3}}100%{{opacity:0}}}}
@keyframes push{sfx}{{0%{{transform:scale(1)}}100%{{transform:scale(1.04)}}}}
@keyframes sweep{sfx}{{0%{{transform:translateX(38%);opacity:0}}26%{{transform:translateX(38%);opacity:0}}44%{{opacity:1}}70%{{opacity:1}}81%{{transform:translateX(-36%);opacity:0}}100%{{transform:translateX(-36%);opacity:0}}}}
@keyframes bigmark{sfx}{{0%{{opacity:0;transform:translate(-50%,-50%) translateY(10px);letter-spacing:.04em}}41%{{opacity:0;transform:translate(-50%,-50%) translateY(10px);letter-spacing:.04em}}59%{{opacity:1;transform:translate(-50%,-50%);letter-spacing:0}}69%{{opacity:1;transform:translate(-50%,-50%)}}80%{{opacity:0;transform:translate(-50%,-50%) translateY(-12px) scale(.97)}}100%{{opacity:0}}}}
@keyframes ui{sfx}{{0%{{opacity:0;transform:translateY(10px)}}76%{{opacity:0;transform:translateY(10px)}}100%{{opacity:1;transform:none}}}}
@keyframes nav{sfx}{{0%{{opacity:0}}78%{{opacity:0}}100%{{opacity:1}}}}
@keyframes scrim{sfx}{{0%{{opacity:0}}59%{{opacity:0}}100%{{opacity:1}}}}
.run{sfx} .arr-shade{{animation:shade{sfx} 2.7s linear both}}
.run{sfx} .arr-glow{{animation:glow{sfx} 2.7s ease-out both}}
.run{sfx} .arr-photo{{animation:push{sfx} 2.7s cubic-bezier(.2,.6,.2,1) both}}
.run{sfx} .arr-sweep{{animation:sweep{sfx} 2.7s cubic-bezier(.4,0,.2,1) both}}
.run{sfx} .arr-bigmark{{animation:bigmark{sfx} 2.7s ease-out both}}
.run{sfx} .arr-ui{{animation:ui{sfx} 2.7s cubic-bezier(.2,.7,.2,1) both}}
.run{sfx} .arr-nav{{animation:nav{sfx} 2.7s ease-out both}}
.run{sfx} .arr-scrim{{animation:scrim{sfx} 2.7s ease-out both}}'''
ARR_CSS = f'''
.arr-photo{{transform:scale(1.04);transform-origin:56% 74%}}
.arr-shade,.arr-glow,.arr-sweep,.arr-bigmark{{opacity:0}}
{kf('A')}{kf('B')}
.rm .arr-shade,.rm .arr-glow,.rm .arr-sweep,.rm .arr-bigmark{{animation:none !important;opacity:0}}
.rm .arr-photo{{animation:none !important;transform:scale(1.04)}}
.rm .arr-ui,.rm .arr-nav,.rm .arr-scrim{{animation:none !important;opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){{.arr-shade,.arr-glow,.arr-sweep,.arr-bigmark{{animation:none !important;opacity:0}}.arr-photo{{animation:none !important}}.arr-ui,.arr-nav,.arr-scrim{{animation:none !important;opacity:1;transform:none}}}}
'''

def hero(w=1440, h=860, arrival=False, mobile=False):
    pad = 20 if mobile else 56
    objpos = '42% 70%' if mobile else '50% 60%'
    # functional scrim: darkens only the tree canopy behind the type, plus the bottom caption band
    scrim = ('linear-gradient(180deg, rgba(16,36,29,0.55) 0%, rgba(16,36,29,0) 16%), linear-gradient(90deg, rgba(16,36,29,0.80) 0%, rgba(16,36,29,0.62) 30%, rgba(16,36,29,0.18) 48%, rgba(16,36,29,0) 60%), linear-gradient(0deg, rgba(16,36,29,0.62) 0%, rgba(16,36,29,0) 20%)'
             if not mobile else
             'linear-gradient(180deg, rgba(16,36,29,0.6) 0%, rgba(16,36,29,0) 24%, rgba(16,36,29,0) 80%, rgba(16,36,29,0.5) 100%)')
    layers = (f'<img class="arr-photo" src="/_blob/{HERO}" alt="A kitchen garden of raised cedar beds behind a shingled house at golden hour" '
              f'style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: {objpos}">')
    if arrival:
        layers += ('<div class="arr-shade" aria-hidden="true" style="position: absolute; inset: 0; background: #0E2019; mix-blend-mode: multiply"></div>'
                   '<div class="arr-glow" aria-hidden="true" style="position: absolute; inset: 0; background: radial-gradient(ellipse 62% 72% at 97% 3%, rgba(255,196,118,0.62) 0%, rgba(255,170,92,0.20) 42%, rgba(255,170,92,0) 72%); mix-blend-mode: screen"></div>'
                   # broad low-angle light: one faint wash across the yard, a stronger pass masked to the two bed areas
                   '<div aria-hidden="true" style="position: absolute; inset: 0; overflow: hidden; opacity: 0.55"><div class="arr-sweep" style="position: absolute; top: -10%; bottom: -10%; left: -60%; right: -60%; background: linear-gradient(112deg, rgba(255,214,150,0) 38%, rgba(255,208,140,0.55) 50%, rgba(255,214,150,0) 62%); mix-blend-mode: soft-light"></div></div>'
                   '<div class="arr-bedmask" aria-hidden="true" style="position: absolute; inset: 0; overflow: hidden"><div class="arr-sweep" style="position: absolute; top: -10%; bottom: -10%; left: -60%; right: -60%; background: linear-gradient(112deg, rgba(255,214,150,0) 40%, rgba(255,210,150,0.5) 50%, rgba(255,214,150,0) 60%); mix-blend-mode: soft-light"></div></div>')
    layers += f'<div class="arr-scrim" aria-hidden="true" style="position: absolute; inset: 0; background: {scrim}"></div>'
    layers += '<div class="arr-nav" aria-hidden="true" style="position: absolute; left: 0; right: 0; top: 0; height: 96px; background: linear-gradient(180deg, rgba(23,37,31,0.45) 0%, rgba(23,37,31,0.22) 55%, rgba(23,37,31,0) 100%); pointer-events: none"></div>'
    if arrival:
        layers += f'<div class="arr-bigmark" aria-hidden="true" style="position: absolute; left: 50%; top: 42%; transform: translate(-50%,-50%); {cas(96 if not mobile else 56, P, 1, "0")}; text-shadow: 0 1px 24px rgba(16,36,29,0.35); white-space: nowrap">Hortara</div>'
    if mobile:
        nav = (f'<div class="arr-nav" style="position: absolute; left: 0; right: 0; top: 0; display: flex; align-items: center; justify-content: space-between; height: 56px; padding: 0 12px 0 {pad}px">'
               f'{wordmark(P, 19, 26, square="rgba(250,247,240,0.14)", leaf=P)}'
               f'<button type="button" aria-label="Menu: How it works, Features, Sources, Sign in" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border: 0; background: transparent; color: {P}; cursor: pointer">{MENU}</button></div>')
    else:
        links = ''.join(f'<a href="#" style="display: flex; align-items: center; min-height: 44px; text-decoration: none; {fr(14, P, 500, 1)}">{t}</a>' for t in ['How it works', 'Features', 'Sources'])
        nav = (f'<div class="arr-nav" style="position: absolute; left: {pad}px; right: {pad}px; top: 22px; display: flex; align-items: center; justify-content: space-between">'
               f'{wordmark(P, 22, 30, square="rgba(250,247,240,0.14)", leaf=P)}'
               f'<nav aria-label="Main" style="display: flex; align-items: center; gap: 32px">{links}'
               f'<a href="#" style="display: flex; align-items: center; min-height: 40px; padding: 0 18px; border: 1px solid rgba(250,247,240,0.72); border-radius: 999px; background: rgba(16,36,29,0.42); text-decoration: none; {fr(14, P, 500, 1)}">Sign in</a></nav></div>')
    hsize = 38 if mobile else 56
    top = 96 if mobile else 132
    width = w - 2*pad if mobile else 540
    form_dir = 'column' if mobile else 'row'
    ui = (f'<div class="arr-ui" style="position: absolute; left: {pad}px; top: {top}px; width: {width}px; display: flex; flex-direction: column; gap: {16 if mobile else 20}px">'
          f'<span style="{eyebrow("#E9E2D2")}">Garden planner, Connecticut pilot</span>'
          f'<h1 style="margin: 0; {cas(hsize, P, 1.04, "-0.015em")}">Find the <em style="font-style: italic; color: {T["sunpale"]}">sunniest spot</em> in your yard and what will grow there.</h1>'
          f'<p style="margin: 0; {fr(16, "#EDE7DA", 400, 1.55)}">Type your address and we measure the sun across your yard from real roof and tree heights. Then you pick crops for those hours and get drawings to build the beds. Free to use, and free to save. You pay only for the build drawings.</p>'
          f'<form style="display: flex; flex-direction: {form_dir}; gap: 8px; margin-top: 4px"><label for="addr{1 if mobile else 0}" style="position: absolute; left: -9999px">Your address</label>'
          f'<input id="addr{1 if mobile else 0}" type="text" placeholder="Your street address" style="flex: 1; min-height: 52px; padding: 0 20px; border-radius: 999px; border: 1px solid rgba(250,247,240,0.7); background: rgba(250,247,240,0.96); color: {T["ink"]}; {fr(15, lh=1)}">'
          f'<button type="submit" style="min-height: 52px; padding: 0 26px; border-radius: 999px; border: 0; background: {T["terra"]}; color: {T["white"]}; {fr(15, weight=600, lh=1)}; cursor: pointer">See my yard</button></form>'
          f'<p style="margin: 0; display: flex; align-items: flex-start; gap: 8px; {fr(12.5, "#DCD5C6", 400, 1.45)}"><span style="display: flex; padding-top: 2px">{LOCK}</span>We only use your address to find your yard on the map. It isn&#x27;t stored unless you save a garden, and we never sell it or share it.</p></div>')
    if mobile:
        cap = (f'<div class="arr-ui" style="position: absolute; left: {pad}px; right: {pad}px; bottom: 18px; display: flex; flex-direction: column; gap: 6px; border-top: 1px solid rgba(250,247,240,0.4); padding-top: 12px">'
               f'<span style="{fr(13, P, 500, 1.35)}"><span style="{mono(11, T["sunpale"])}">01&#160;&#160;</span>Sun hours for every spot in the yard</span>'
               f'<span style="{fr(13, P, 500, 1.35)}"><span style="{mono(11, T["sunpale"])}">02&#160;&#160;</span>Cut lists and a shopping list for each bed</span></div>')
    else:
        cap = (f'<div class="arr-ui" style="position: absolute; left: {pad}px; right: {pad}px; bottom: 22px; display: flex; align-items: baseline; gap: 48px; border-top: 1px solid rgba(250,247,240,0.4); padding-top: 14px">'
               f'<span style="{fr(14, P, 500, 1.3)}"><span style="{mono(11, T["sunpale"])}">01&#160;&#160;</span>Sun hours for every spot in the yard</span>'
               f'<span style="{fr(14, P, 500, 1.3)}"><span style="{mono(11, T["sunpale"])}">02&#160;&#160;</span>Cut lists and a shopping list for each bed</span>'
               f'<a href="#" style="margin-left: auto; {mono(10.5, "#DCD5C6", "0.06em")}; text-decoration: none">Photo credits</a></div>')
    if mobile:
        ui = ui.replace(f'position: absolute; left: {pad}px; top: {top}px; width: {width}px;', f'position: relative; padding: 28px {pad}px 0;')
        cap = cap.replace(f'position: absolute; left: {pad}px; right: {pad}px; bottom: 18px;', f'position: relative; margin: 28px {pad}px 0; padding-bottom: 24px;')
        return (f'<section class="on-photo" aria-label="Welcome" style="position: relative; width: {w}px; background: {T["night"]}">'
                f'<div style="position: relative; height: 380px; overflow: hidden">{layers}{nav}</div>{ui}{cap}</section>')
    return (f'<section class="on-photo" aria-label="Welcome" style="position: relative; width: {w}px; height: {h}px; overflow: hidden; background: {T["night"]}">{layers}{nav}{ui}{cap}</section>')

def how(w=1440, mobile=False):
    pad = 20 if mobile else 56
    head = (f'<div style="display: flex; flex-direction: {"column" if mobile else "row"}; justify-content: space-between; align-items: {"flex-start" if mobile else "flex-end"}; gap: {16 if mobile else 48}px">'
            f'<div style="display: flex; flex-direction: column; gap: 14px; max-width: 760px"><span style="{eyebrow()}">How it works</span>'
            f'<h2 style="margin: 0; {cas(30 if mobile else 48, T["ink"], 1.08, "-0.015em")}"><em style="font-style: italic; color: {T["terraink"]}">About fifteen minutes</em>, all drawn on your own yard.</h2></div>'
            f'<p style="margin: 0; max-width: 360px; {fr(16, T["ink2"])}">Every recommendation shows where it came from.</p></div>')
    def step(code, title, body, proof):
        return (f'<div style="display: flex; flex-direction: column; gap: 10px; padding: 24px 0; border-top: 1px solid {T["rule"]}">'
                f'<span style="{eyebrow()}">{code}</span><h3 style="margin: 0; {cas(24 if mobile else 26, T["ink"], 1.15)}">{title}</h3>'
                f'<p style="margin: 0; {fr(15, T["ink2"])}">{body}</p>{proof}</div>')
    yard = (f'<figure style="margin: 0; display: flex; flex-direction: column; gap: 12px">'
            f'<div style="position: relative; height: {300 if mobile else 560}px; border-radius: 8px; overflow: hidden; background: {T["linen"]}">'
            f'<img src="/_blob/{YARD}" alt="Aerial view of a back yard with spot A marked" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 62% 40%">'
            f'<div aria-hidden="true" style="position: absolute; left: 62.7%; top: 22%; width: 13.3%; height: 15%; border: 1.5px solid {T["sun"]}; border-radius: 2px"></div>'
            f'<div style="position: absolute; right: calc(37.3% + 12px); top: 22%; display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; background: {P}; border-radius: 4px">'
            f'<span style="{mono(10.5, T["ink2"], "0.08em", 500, True)}">Spot A · growing season</span><span style="{mono(22, T["ink"], "-0.01em")}">11.4 hrs</span></div></div>'
            f'<figcaption style="display: flex; flex-direction: column; gap: 10px; padding-top: 8px"><span style="{eyebrow()}">01 · Site</span><h3 style="margin: 0; {cas(24 if mobile else 26, T["ink"], 1.15)}">Find the sunniest spot</h3><p style="margin: 0; max-width: 560px; {fr(15, T["ink2"])}">We model shade from your house, trees and fences for every hour of the year, then rank the spots in your yard.</p></figcaption></figure>')
    s1 = (f'<div style="display: flex; flex-direction: column; gap: 10px"><h3 style="margin: 0; {cas(24 if mobile else 26, T["ink"], 1.15)}">Find the sunniest spot</h3></div>')
    pair = (f'<div style="display: flex; flex-direction: column; gap: 0; margin-top: 6px; border-top: 1px dotted {T["rule2"]}">'
            + ''.join(f'<div style="display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 9px 0; border-bottom: 1px dotted {T["rule2"]}">'
                      f'<span style="display: flex; flex-direction: column; gap: 2px"><span style="{cas(17, T["ink"], 1.2, "0")}">{a}</span><span style="{fr(12.5, T["ink2"], 400, 1.35)}">{b}</span></span>'
                      f'<span style="flex: none; {fr(12.5, T["forest"], 500, 1.2)}">{c}</span></div>' for a, b, c in [
                ('Tomato + basil + marigold', 'Fewer thrips and whiteflies in trials', 'Backed by trials'),
                ('Lettuce + sweet alyssum', 'Hoverflies eat the aphids · USDA-ARS Salinas', 'Backed by trials'),
                ('Peppers', 'Need 6 or more hrs; your spot has 11.4', 'Fits your sun')]) + '</div>')
    plan = (f'<img src="/_blob/{PLAN}" alt="Plan view of two planted 4 by 8 beds" style="width: 100%; height: {150 if mobile else 170}px; object-fit: cover; border-radius: 8px; background: {T["linen"]}; margin-top: 6px">')
    tiers = (f'<div style="display: flex; flex-direction: column; gap: 10px; margin-top: 6px"><div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); height: 130px; border: 1px solid {T["rule"]}; border-radius: 8px; overflow: hidden">'
             f'<div style="background: {T["cream"]} url(/_blob/{TIER1}) center/contain no-repeat"></div><div style="background: {T["cream"]} url(/_blob/{TIER2}) center/contain no-repeat; border-left: 1px solid {T["rule"]}"></div></div>'
             f'<div style="display: flex; {mono(11.5, T["ink"], "0.06em", 500, True)}">'
             + ''.join(f'<span style="flex: 1; padding: 6px 0 0; border-top: 2px solid {c}">{t}</span>' for t, c in [('Good', T['rule2']), ('Better', T['cedar']), ('Best', T['forest2']), ('Excellent', T['forest'])]) + '</div></div>')
    right = (step('02 · Grow', 'Pick what grows there', 'Crops are matched to your sun and frost dates. Pairings are only suggested when field trials back them, with the source attached.', pair)
             + step('03 · Layout', 'Lay out the beds', 'A planting plan you can tap through. Turn a column into a wide walkway and the plant list updates.', plan)
             + step('04 · Build', 'Build plans at four levels, from Good to Excellent', 'Exploded drawings, cut lists, fence cut-aways and footing details, with a price for each level.', tiers))
    cols = 'minmax(0,1fr)' if mobile else 'minmax(0, 7fr) minmax(0, 5fr)'
    return (f'<section style="background: {P}; color: {T["ink"]}; padding: {56 if mobile else 112}px {pad}px {48 if mobile else 96}px; display: flex; flex-direction: column; gap: {32 if mobile else 56}px">{head}'
            f'<div style="display: grid; grid-template-columns: {cols}; gap: {24 if mobile else 64}px; align-items: start">'
            f'<div style="display: flex; flex-direction: column; gap: 16px">{yard}</div><div style="display: flex; flex-direction: column">{right}</div></div></section>')

def sources(mobile=False):
    pad = 20 if mobile else 56
    items = [('Pairings from trials', 'University of Minnesota Extension, USDA-ARS Salinas, and peer-reviewed field trials.'),
             ('Sun from real shade', 'Shadows cast by your actual buildings and trees, hour by hour.'),
             ('Builds to spec', 'Fence heights from University of Georgia Extension; frost depth from your local building code.')]
    cells = ''.join(f'<div style="display: flex; flex-direction: column; gap: 8px; padding: 20px 0 0; border-top: 1px solid {T["rule2"]}"><h3 style="margin: 0; {fr(15, T["ink"], 600, 1.3)}">{a}</h3><p style="margin: 0; {fr(14.5, T["ink2"])}">{b}</p></div>' for a, b in items)
    return (f'<section style="background: {T["cream"]}; padding: {48 if mobile else 88}px {pad}px; display: grid; grid-template-columns: {"minmax(0,1fr)" if mobile else "minmax(0, 5fr) minmax(0, 7fr)"}; gap: {28 if mobile else 64}px">'
            f'<div style="display: flex; flex-direction: column; gap: 14px"><span style="{eyebrow()}">Where the advice comes from</span>'
            f'<h2 style="margin: 0; {cas(28 if mobile else 36, T["ink"], 1.12)}">Every claim links to the study or <em style="font-style: italic; color: {T["terraink"]}">Extension guide</em> behind it.</h2></div>'
            f'<div style="display: grid; grid-template-columns: {"minmax(0,1fr)" if mobile else "repeat(3, minmax(0, 1fr))"}; gap: {20 if mobile else 32}px">{cells}</div></section>')

def closing(mobile=False):
    pad = 20 if mobile else 56
    return (f'<section style="background: {T["forest"]}; color: {P}; padding: {48 if mobile else 80}px {pad}px; display: flex; flex-direction: {"column" if mobile else "row"}; align-items: {"stretch" if mobile else "center"}; justify-content: space-between; gap: 24px">'
            f'<h2 style="margin: 0; {cas(30 if mobile else 44, P, 1.08)}">Start with your <em style="font-style: italic; color: {T["sunpale"]}">address.</em></h2>'
            f'<form style="display: flex; flex-direction: {"column" if mobile else "row"}; gap: 8px; width: {"auto" if mobile else "560px"}"><label for="addr-end{1 if mobile else 0}" style="position: absolute; left: -9999px">Street address</label>'
            f'<input id="addr-end{1 if mobile else 0}" type="text" placeholder="Street address" style="flex: 1; min-height: 52px; padding: 0 20px; border-radius: 999px; border: 0; background: {P}; color: {T["ink"]}; {fr(15, lh=1)}">'
            f'<button type="submit" style="min-height: 52px; padding: 0 26px; border-radius: 999px; border: 0; background: {T["terra"]}; color: {T["white"]}; {fr(15, weight=600, lh=1)}; cursor: pointer">See my yard</button></form></section>'
            f'<footer style="background: {T["night"]}; padding: 22px {pad}px; display: flex; flex-direction: {"column" if mobile else "row"}; justify-content: space-between; gap: 8px; {mono(11, "#B9C2BC", "0.04em")}">'
            f'<span>Hortara · pilot 2027</span><span>Imagery: USGS / Esri · Sources listed on every screen</span></footer>')

def home_desktop():
    body = (f'<div style="width: 1440px; background: {P}; font-family: {FR}; color: {T["ink"]}">{hero()}{how()}{sources()}{closing()}</div>')
    return doc('M8 pilot 1: home page, desktop', 1440, 2900, body, css=ARR_CSS)

def home_mobile():
    body = (f'<div style="width: 390px; background: {P}; font-family: {FR}; color: {T["ink"]}">{hero(390, 760, mobile=True)}{how(390, True)}{sources(True)}{closing(True)}</div>')
    return doc('M8 pilot 1: home page, phone', 390, 3846, body, css=ARR_CSS)

def arrival():
    ctl = lambda label, fn, pressed: (f'<button type="button" onClick="{{{{ {fn} }}}}" aria-pressed="{{{{ {pressed} }}}}" style="min-height: 40px; padding: 0 16px; border-radius: 999px; border: 1px solid {T["ink3"]}; '
                                      f'background: {{{{ {pressed}Bg }}}}; color: {{{{ {pressed}Fg }}}}; {fr(13, weight=500, lh=1)}; cursor: pointer">{label}</button>')
    controls = (f'<div style="display: flex; align-items: center; gap: 12px; height: 80px; padding: 0 56px; background: {T["cream"]}; border-top: 1px solid {T["rule"]}">'
                f'<span style="{eyebrow()}; margin-right: 12px">Storyboard controls</span>'
                + ctl('Play first visit (2.7 s)', 'replay', 'first') + ctl('Return visit: no animation', 'ret', 'retP') + ctl('Reduced motion', 'rm', 'rmP')
                + f'<span style="margin-left: auto; {fr(13, T["ink2"], 400, 1.4)}">The page is usable from the first frame; any click, key or scroll skips to the end.</span></div>')
    body = (f'<div style="width: 1440px; height: 940px; background: {P}; font-family: {FR}">'
            f'<div class="{{{{ cls }}}}">{hero(arrival=True)}</div>{controls}</div>')
    script = '''class Component extends DCLogic {
state = { n: 1, mode: 'first' };
renderVals() {
  const s = this.state;
  const cls = s.mode === 'first' ? (s.n % 2 ? 'runA' : 'runB') : (s.mode === 'rm' ? 'rm runA' : 'rm');
  const on = (m) => s.mode === m;
  return {
    cls: cls,
    replay: () => this.setState({ n: s.n + 1, mode: 'first' }),
    ret: () => this.setState({ mode: 'ret' }),
    rm: () => this.setState({ mode: 'rm' }),
    first: on('first') ? 'true' : 'false', firstBg: on('first') ? '#1F4A36' : 'transparent', firstFg: on('first') ? '#FAF7F0' : '#17251F',
    retP: on('ret') ? 'true' : 'false', retPBg: on('ret') ? '#1F4A36' : 'transparent', retPFg: on('ret') ? '#FAF7F0' : '#17251F',
    rmP: on('rm') ? 'true' : 'false', rmPBg: on('rm') ? '#1F4A36' : 'transparent', rmPFg: on('rm') ? '#FAF7F0' : '#17251F'
  };
}
}'''
    css = ARR_CSS + '\n.arr-bedmask{-webkit-mask-image:radial-gradient(ellipse 36% 34% at 32% 72%,#000 0%,rgba(0,0,0,.4) 60%,transparent 100%),radial-gradient(ellipse 34% 36% at 82% 70%,#000 0%,rgba(0,0,0,.4) 60%,transparent 100%);mask-image:radial-gradient(ellipse 36% 34% at 32% 72%,#000 0%,rgba(0,0,0,.4) 60%,transparent 100%),radial-gradient(ellipse 34% 36% at 82% 70%,#000 0%,rgba(0,0,0,.4) 60%,transparent 100%)}'
    return doc('M8 pilot 1: arrival, golden-hour transition', 1440, 940, body, css=css, script=script)

def seq():
    # five stills of the 2.7 s arrival, drawn with the same layers frozen at a moment
    stills = [('0.0 s', 'Photo at dawn light: same yard, cooler and darker', dict(shade=.58, glow=0, sweep=None, mark=0, ui=0, scale=1.0)),
              ('0.6 s', 'A warm glow rises from the sun, top right', dict(shade=.45, glow=.85, sweep=None, mark=0, ui=0, scale=1.01)),
              ('1.3 s', 'Light sweeps low across the yard; beds catch it first', dict(shade=.15, glow=.55, sweep=10, mark=.4, ui=0, scale=1.02)),
              ('1.9 s', 'Wordmark resolves in Libre Caslon', dict(shade=0, glow=.3, sweep=-25, mark=1, ui=0, scale=1.03)),
              ('2.7 s', 'Dissolves into the live hero (same as the static page)', dict(shade=0, glow=0, sweep=None, mark=0, ui=1, scale=1.04))]
    cells = ''
    for t, cap, k in stills:
        sw = ''
        if k['sweep'] is not None:
            sw = (f'<div aria-hidden="true" style="position: absolute; inset: 0; overflow: hidden; -webkit-mask-image: radial-gradient(ellipse 36% 34% at 32% 72%,#000 0%,rgba(0,0,0,.4) 60%,transparent 100%),radial-gradient(ellipse 34% 36% at 82% 70%,#000 0%,rgba(0,0,0,.4) 60%,transparent 100%)">'
                  f'<div style="position: absolute; top: -10%; bottom: -10%; left: -60%; right: -60%; transform: translateX({k["sweep"]}%); background: linear-gradient(112deg, rgba(255,214,150,0) 40%, rgba(255,210,150,0.5) 50%, rgba(255,214,150,0) 60%); mix-blend-mode: soft-light"></div></div>')
        ui = ''
        if k['ui']:
            ui = (f'<div style="position: absolute; inset: 0; background: linear-gradient(90deg, rgba(16,36,29,0.80) 0%, rgba(16,36,29,0.55) 34%, rgba(16,36,29,0) 60%)"></div>'
                  f'<div style="position: absolute; left: 12px; top: 40px; width: 140px; {cas(15, P, 1.05)}">Find the <em>sunniest spot</em> in your yard and what will grow there.</div>'
                  f'<div style="position: absolute; left: 12px; top: 12px; {cas(10, P, 1, "0")}">Hortara</div>')
        cells += (f'<figure style="margin: 0; display: flex; flex-direction: column; gap: 10px"><div style="position: relative; height: 150px; overflow: hidden; border-radius: 4px; background: {T["night"]}">'
                  f'<img src="/_blob/{HERO}" alt="" style="position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 60%; transform: scale({k["scale"]}); transform-origin: 56% 74%">'
                  f'<div style="position: absolute; inset: 0; background: #0E2019; mix-blend-mode: multiply; opacity: {k["shade"]}"></div>'
                  f'<div style="position: absolute; inset: 0; opacity: {k["glow"]}; background: radial-gradient(ellipse 62% 72% at 97% 3%, rgba(255,196,118,0.62) 0%, rgba(255,170,92,0.20) 42%, rgba(255,170,92,0) 72%); mix-blend-mode: screen"></div>'
                  f'{sw}<div style="position: absolute; left: 50%; top: 46%; transform: translate(-50%,-50%); opacity: {k["mark"]}; {cas(30, P, 1, "0")}">Hortara</div>{ui}</div>'
                  f'<figcaption style="display: flex; flex-direction: column; gap: 4px"><span style="{mono(12, T["ink"], "0.04em", 500)}">{t}</span><span style="{fr(13, T["ink2"], 400, 1.4)}">{cap}</span></figcaption></figure>')
    spec = [('Length', '2.7 s, then the live hero. No audio.'), ('Moves', 'Opacity and transform only, so phones stay smooth. One photo, no extra download.'),
            ('Who sees it', 'First visit in a browser only. Return visits and in-app navigation open on the finished hero.'),
            ('Never blocks', 'Address box works from the first frame. A click, key or scroll jumps to the end.'),
            ('Reduced motion', 'No push-in or sweep; the finished hero appears at once.'), ('If the photo fails', 'Deep green ground with the same type, so the page still reads.')]
    rows = ''.join(f'<div style="display: grid; grid-template-columns: 150px minmax(0,1fr); gap: 16px; padding: 10px 0; border-top: 1px solid {T["rule"]}"><span style="{mono(11.5, T["ink2"], "0.06em", 500, True)}">{a}</span><span style="{fr(14, T["ink"], 400, 1.45)}">{b}</span></div>' for a, b in spec)
    body = (f'<div style="width: 1440px; height: 700px; box-sizing: border-box; padding: 48px 56px; background: {P}; font-family: {FR}; display: flex; flex-direction: column; gap: 32px">'
            f'<div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 48px"><div style="display: flex; flex-direction: column; gap: 10px"><span style="{eyebrow()}">Pilot 1 · arrival sequence</span>'
            f'<h1 style="margin: 0; {cas(36, T["ink"], 1.1)}">The sun comes up on the yard in the photo, then the page is there.</h1></div></div>'
            f'<div style="display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 20px">{cells}</div>'
            f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 48px">{rows}</div></div>')
    return doc('M8 pilot 1: arrival sequence stills', 1440, 700, body)
