# Gate 1 refinement R1 (Jason, 2026-12-06 9:23 PM ET): Grow crop picks, desktop, with real photos
import json
from kit import *
from grow import GREAT, HELP, BEDS, season as _season, why, LEDE as _OLD_LEDE
PH = json.load(open('/home/user/m8/gen/photo_ids.json'))

# same data as Gate 1; photo key per crop. Marigold row shows the bed 1 helper that was already in the layout (Grow 03: 4 marigold, crops.ts 9 in).
PHOTO = {'Tomato': 'tomato', 'Pepper': 'pepper', 'Basil': 'basil', 'Strawberry': 'strawberry', 'Cucumber': 'cucumber', 'Pole bean': 'bean',
         'Carrot': 'carrot', 'Kale': 'kale', 'Lettuce': 'lettuce', 'Sweet alyssum': 'alyssum', 'Thyme + arugula': 'thyme', 'Marigold': 'marigold', 'Artichoke': 'artichoke'}
LETTUCE = HELP[0]
HELPERS = [HELP[1], HELP[2], ('Marigold', 'Tagetes patula', 'bed 1 gets 10.1 hrs', 'Added for pest control', 6, 10.1, 'Bed 1 · 10.1', 'Fewer thrips and whiteflies on the tomatoes',
                              'MAR', 0.75, '4 plants · bed 1', '9 in apart')]
ARTI = HELP[3]
ROWS = [(LETTUCE, 'Crop · cool season', 1, 0)] + [(h, 'Helper', 0, n) for h, n in zip(HELPERS, (1, 2, 1))]   # (data, role, crops, helper plants)
ALL = GREAT + [r[0] for r in ROWS] + [ARTI]
CROPS = [1] * 9 + [0, 0, 0, 1]          # which entries count as crops (artichoke counts if picked)
HELPN = [0] * 9 + [1, 2, 1, 0]          # helper plants per entry

def pick(i, size='l'):
    # one unmistakable control: forest pill with a check when picked, paper pill with a plus when not
    h = 32 if size == 'l' else 30
    return (f'<button type="button" onClick="{{{{ c{i}.toggle }}}}" aria-pressed="{{{{ c{i}.pressed }}}}" aria-label="{{{{ c{i}.label }}}}" '
            f'style="display: inline-flex; align-items: center; gap: 6px; height: {h}px; padding: 0 12px 0 9px; border-radius: 999px; border: {{{{ c{i}.border }}}}; '
            f'background: {{{{ c{i}.bg }}}}; color: {{{{ c{i}.fg }}}}; {fr(12.5, weight=600, lh=1)}; cursor: pointer; white-space: nowrap">'
            f'<sc-if value="{{{{ c{i}.on }}}}" hint-placeholder-val="{{{{ true }}}}">{CHECK.replace("14", "13")}</sc-if>'
            f'<sc-if value="{{{{ c{i}.off }}}}" hint-placeholder-val="{{{{ false }}}}">{PLUS.replace("14", "13")}</sc-if>{{{{ c{i}.word }}}}</button>')

def photo(name, w, h, i, alt):
    return (f'<div style="position: relative; flex: none; width: {w}px; height: {h}px; border-radius: 4px; overflow: hidden; background: {T["linen"]}">'
            f'<img src="/_blob/{PH[PHOTO[name]]}" alt="{alt}" style="width: 100%; height: 100%; object-fit: cover; opacity: {{{{ c{i}.img }}}}"></div>')

def fitline(text):
    return (f'<span style="display: inline-flex; align-items: center; gap: 7px; {fr(13.5, T["forest"], 600, 1.3)}">'
            f'<span aria-hidden="true" style="flex: none; width: 8px; height: 8px; border-radius: 4px; background: {T["forest2"]}"></span>Works <span style="font-weight: 400; color: {T["ink2"]}">· {text}</span></span>')

def counts(plants, spacing):
    n, _, beds = plants.partition(' · ')
    return (f'<div style="display: flex; flex-wrap: wrap; gap: 4px 14px; {mono(12.5, T["ink"], "0.01em")}"><span>{n}</span><span>{spacing}</span>'
            f'<span style="color: {T["ink2"]}">{beds}</span></div>')

def quiet(latin, note_, fact):
    return f'<p style="margin: 0; {fr(12.5, T["ink3"], 400, 1.45)}"><em>{latin}</em> · {fact} · {note_}</p>'

def great_entry(i, c):
    name, latin, fit, fact, need, hrs, bedl, chip, img, spread, plants, spacing = c
    return (f'<article style="display: flex; gap: 20px; padding: 22px 0; border-top: 1px solid {T["rule"]}">'
            f'{photo(name, 200, 150, i, name + " growing in a garden")}'
            f'<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 10px">'
            f'<div style="display: flex; align-items: flex-start; justify-content: space-between; gap: 12px"><h3 style="margin: 0; {cas(24, T["ink"], 1.1, "-0.005em")}">{name}</h3>{pick(i)}</div>'
            f'{fitline("sun and season")}'
            f'{sunbar(need, hrs, bedl.replace(" · ", " · ") + " hrs")}'
            f'{counts(plants, spacing)}{quiet(latin, chip, fact)}</div></article>')

def row(i, c, role):
    name, latin, fit, fact, need, hrs, bedl, chip, img, spread, plants, spacing = c
    placed = plants != 'Not placed yet'
    return (f'<article style="display: grid; grid-template-columns: 96px minmax(0, 1fr) 236px minmax(0, 1.1fr) auto; gap: 20px; align-items: center; padding: 14px 0; border-top: 1px solid {T["rule"]}">'
            f'{photo(name, 96, 72, i, name)}'
            f'<div style="display: flex; flex-direction: column; gap: 4px; min-width: 0"><span style="{mono(10.5, T["ink2"], "0.08em", 500, True)}">{role}</span>'
            f'<h3 style="margin: 0; {cas(19, T["ink"], 1.15, "0")}">{name}</h3>{fitline("sun and season") if True else ""}</div>'
            f'{sunbar(need, hrs, bedl)}'
            f'<div style="display: flex; flex-direction: column; gap: 4px">{counts(plants, spacing) if placed else f"<span style=" + chr(34) + mono(12.5, T["ink2"]) + chr(34) + ">Not placed yet</span>"}'
            f'<p style="margin: 0; {fr(12.5, T["ink3"], 400, 1.4)}"><em>{latin}</em> · {chip}</p></div>'
            f'<div>{pick(i, "s")}</div></article>')

def rail():
    months = 'JFMAMJJASOND'
    lo = (3 + 19/30) / 12 * 100; hi = (9 + 14/31) / 12 * 100
    lab = lambda t: f'<span style="{mono(10.5, T["ink2"], "0.1em", 500, True)}">{t}</span>'
    season = (f'<div style="display: flex; flex-direction: column; gap: 8px">{lab("Season")}'
              f'<div style="position: relative; height: 16px; {mono(10.5, T["ink"], "0.02em")}"><span style="position: absolute; left: {lo:.1f}%; transform: translateX(-50%)">Apr 20</span><span style="position: absolute; left: {hi:.1f}%; transform: translateX(-50%)">Oct 15</span></div>'
              f'<div role="img" aria-label="Frost-free season April 20 to October 15" style="position: relative; height: 6px; border-radius: 3px; background: {T["linen"]}"><span style="position: absolute; left: {lo:.1f}%; width: {hi-lo:.1f}%; top: 0; bottom: 0; border-radius: 3px; background: {T["sun"]}"></span></div>'
              f'<div style="display: flex; {mono(9.5, T["ink3"], "0")}">{"".join(f"<span style=" + chr(34) + "flex: 1; text-align: center" + chr(34) + f">{m}</span>" for m in months)}</div></div>')
    stat = lambda k, v, u='': (f'<div style="display: flex; justify-content: space-between; align-items: baseline; padding: 9px 0; border-top: 1px solid {T["rule"]}">'
                               f'<span style="{fr(13, T["ink2"], 400, 1.2)}">{k}</span><span style="{mono(15, T["ink"])}">{v}<span style="{mono(10.5, T["ink2"], "0.06em", 500, True)}">{u}</span></span></div>')
    site = (f'<div style="display: flex; flex-direction: column">{lab("Site")}<div style="height: 6px"></div>{stat("Hardiness zone", "6b")}{stat("Frost-free days", "178")}{stat("Sun in your beds", "9.6–10.4", " hrs")}{stat("Soil pH", "5.9")}</div>')
    rows = ''.join(f'<tr><td style="padding: 8px 10px 8px 0; border-top: 1px solid {T["rule"]}; vertical-align: top; {mono(12.5, T["ink"])}">{n}</td>'
                   f'<td style="padding: 8px 10px 8px 0; border-top: 1px solid {T["rule"]}; vertical-align: top; {fr(12.5, T["ink"], 400, 1.35)}">{c}'
                   f'{"" if r == "Full" else "<br><span style=" + chr(34) + fr(12, T["forest"], 600, 1.35) + chr(34) + ">" + r + "</span>"}</td>'
                   f'<td style="padding: 8px 0; border-top: 1px solid {T["rule"]}; vertical-align: top; text-align: right; {mono(12.5, T["ink2"])}">{h}</td></tr>' for n, h, c, r in BEDS)
    beds = (f'<div style="display: flex; flex-direction: column; gap: 6px"><div style="display: flex; justify-content: space-between; align-items: baseline">{lab("Your 8 beds")}<span style="{mono(10.5, T["ink2"], "0.06em")}">6 FULL · 2 WITH ROOM</span></div>'
            f'<table style="width: 100%; border-collapse: collapse"><thead><tr>'
            f'<th scope="col" style="padding: 0 10px 4px 0; text-align: left; {mono(10, T["ink3"], "0.08em", 500, True)}">Bed</th><th scope="col" style="padding: 0 10px 4px 0; text-align: left; {mono(10, T["ink3"], "0.08em", 500, True)}">Planted</th><th scope="col" style="padding: 0 0 4px; text-align: right; {mono(10, T["ink3"], "0.08em", 500, True)}">Hrs</th></tr></thead>'
            f'<tbody>{rows}</tbody></table><span style="padding-top: 6px; border-top: 1px solid {T["rule"]}; {fr(11.5, T["ink3"], 400, 1.4)}">From the bed layout and catalog spacing.</span></div>')
    ref = (f'<section aria-label="Your garden" style="display: flex; flex-direction: column; gap: 24px; padding: 24px; border-radius: 8px; background: {T["cream"]}">'
           f'<h2 style="margin: 0; {cas(21, T["ink"], 1.2, "0")}">Your garden</h2>{season}{site}{beds}</section>')
    return (f'<aside style="display: flex; flex-direction: column; gap: 22px">{ref}'
            f'<p style="margin: 0; {fr(14.5, T["ink"], 400, 1.5)}">{{{{ railLine }}}}</p>'
            f'<div style="display: flex; flex-direction: column; gap: 16px">{btn_secondary("Add a crop", PLUS)}{why()}<div>{btn_primary("Lay out my beds")}</div></div></aside>')

WORDS = ['No crops', 'One crop', 'Two crops', 'Three crops', 'Four crops', 'Five crops', 'Six crops', 'Seven crops', 'Eight crops', 'Nine crops', 'Ten crops', 'Eleven crops']

def script():
    names = [c[0] for c in ALL]
    return ('class Component extends DCLogic {\nstate = { picked: ' + json.dumps([True] * 12 + [False]) + ', why: false };\nrenderVals() {\n  const s = this.state;\n'
            '  const names = ' + json.dumps(names) + ', crops = ' + json.dumps(CROPS) + ', helpn = ' + json.dumps(HELPN) + ', words = ' + json.dumps(WORDS) + ';\n'
            '  const v = { whyOpen: s.why ? "true" : "false", whyShown: s.why, whySign: s.why ? "−" : "+", toggleWhy: () => this.setState({ why: !s.why }) };\n'
            '  names.forEach((nm, i) => { const on = s.picked[i]; v["c" + i] = { on: on, off: !on, pressed: on ? "true" : "false", label: (on ? "Remove " : "Pick ") + nm, word: on ? "Picked" : "Pick",\n'
            '    bg: on ? "#1F4A36" : "#FAF7F0", fg: on ? "#FAF7F0" : "#17251F", border: on ? "1px solid #1F4A36" : "1px solid #5F6963", img: on ? 1 : 0.55,\n'
            '    toggle: () => { const p = s.picked.slice(); p[i] = !p[i]; this.setState({ picked: p }); } }; });\n'
            '  let n = 0, h = 0; s.picked.forEach((on, i) => { if (on) { n += crops[i]; h += helpn[i]; } });\n'
            '  const great = s.picked.slice(0, 8).filter(Boolean).length;\n'
            '  v.headWord = words[Math.min(n, 11)]; v.n = n; v.h = h; v.great = great;\n'
            '  v.lede = n + (n === 1 ? " crop" : " crops") + " picked, your favorites first, plus " + h + (h === 1 ? " helper plant" : " helper plants") + " we added for pest control. Gold is the sun a crop needs; the ink tick is the sun in the bed it lands in. Your beds get 9.6 to 10.4 hrs.";\n'
            '  v.railLine = n + (n === 1 ? " crop and " : " crops and ") + h + (h === 1 ? " helper" : " helpers") + " fill your 8 beds. Beds 6 and 7 have room for more lettuce and kale.";\n'
            '  return v;\n}\n}')

HELP_TXT = 'We add helpers only where trials show fewer pests: alyssum with the lettuce, thyme and arugula with the kale, and marigold with the bed 1 tomatoes.'

def grow_refined():
    g = ''.join(great_entry(i, c) for i, c in enumerate(GREAT))
    r = ''.join(row(8 + k, d, role) for k, (d, role, _, _) in enumerate(ROWS))
    a = row(12, ARTI, 'Crop · perennial')
    sec = lambda title, count, extra='': (f'<div style="display: flex; align-items: baseline; gap: 14px; padding-bottom: 12px">'
                                          f'<h2 style="margin: 0; {cas(26, T["ink"], 1.15, "-0.01em")}">{title}</h2><span style="{mono(11, T["ink2"], "0.08em", 500, True)}">{count}</span>{extra}</div>')
    main = (f'<div style="display: flex; flex-direction: column; gap: 44px; min-width: 0">'
            f'<div style="display: flex; flex-direction: column; gap: 14px"><h1 style="margin: 0; {cas(44, T["ink"], 1.08, "-0.015em")}"><em style="font-style: italic; color: {T["terraink"]}">{{{{ headWord }}}}</em> that fit your sun and frost dates.</h1>'
            f'<p style="margin: 0; max-width: 740px; {fr(16, T["ink2"])}">{{{{ lede }}}}</p></div>'
            f'<section aria-label="Great fit">{sec("Great fit", "{{ great }} of 8 picked")}'
            f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 40px; border-bottom: 1px solid {T["rule"]}">{g}</div></section>'
            f'<section aria-label="Cool-season crop and helpers" style="display: flex; flex-direction: column; gap: 4px">{sec("Cool-season crop and helpers", "1 crop · 4 helper plants")}'
            f'<p style="margin: 0 0 10px; max-width: 740px; {fr(14, T["ink2"], 400, 1.5)}">{HELP_TXT}</p><div style="border-bottom: 1px solid {T["rule"]}">{r}</div></section>'
            f'<section aria-label="Could also grow" style="display: flex; flex-direction: column; gap: 4px">{sec("Could also grow", "1 suggestion")}<div style="border-bottom: 1px solid {T["rule"]}">{a}</div></section></div>')
    body = (f'<div style="width: 1440px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}">{appheader("Grow", 4, "Plants")}'
            f'<div style="display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 56px; padding: 44px 56px 72px">{main}{rail()}</div>'
            f'<div style="padding: 0 56px 24px; {mono(10.5, T["ink3"], "0.06em")}">PHOTOS · WIKIMEDIA COMMONS, NPS, SAATPILOT, STARR · <a href="#" style="color: inherit">PHOTO CREDITS</a></div></div>')
    return doc('M8 Gate 1 R1: Grow crop picks, desktop (refined)', 1440, 2050, body, script=script())

if __name__ == '__main__':
    open('/home/user/m8/out/project/M8-P2r-Grow-desktop.dc.html', 'w').write(grow_refined())
