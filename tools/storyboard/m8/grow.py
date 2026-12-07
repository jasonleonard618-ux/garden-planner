from kit import *
import json
IMG = dict(TOM='4fb174666b49f40d6db6c6ba9f8ef4a9', PEP='c5a38a9f1ff15ae558a6e48e8b14ab24', BAS='17c213e15df0361c140b0ec093ac6419', STR='81787f56476d2d8494545afd575fa180',
           CUC='f631ed7ba3ec8e28fefe47eb363d5cf9', BEN='24c1be753344a1c458a158a8608cf6ac', CAR='d9da05dabca6e5685e0d138772da49c6', KAL='8e06d81b645500720c407a0ecc4df903',
           LET='74b7c317019202854d62b75bd2ccb4bd', ALY='d2af756a86762e219e2e74ddc917117f', THY='8da515776bf06fe47489718600e63d76')
# name, latin, fit text, fact, need, bed hrs, bed label, chip, img, spread ft, plants/beds (Grow 03), spacing (crops.ts)
GREAT = [
 ('Tomato', 'Solanum lycopersicum', 'bed 1 gets 10.1 hrs', '70–90 days', 6, 10.1, 'Bed 1 · 10.1', 'Stake or cage it', 'TOM', 2.5, '12 plants · beds 1, 2', '24 in apart'),
 ('Pepper', 'Capsicum annuum', 'bed 5 gets 9.8 hrs', 'Likes warm soil', 6, 9.8, 'Bed 5 · 9.8', 'Fits a 6b summer', 'PEP', 1.5, '12 plants · bed 5', '15 in apart'),
 ('Basil', 'Ocimum basilicum', 'bed 5 gets 9.8 hrs', 'No frost', 6, 9.8, 'Bed 5 · 9.8', 'Plant after May 10, soil above 60°F', 'BAS', 1.0, '24 plants · beds 1, 2, 5', '12 in apart'),
 ('Strawberry', 'Fragaria × ananassa', 'bed 8 gets 9.7 hrs', 'Zones 3–9', 6, 9.7, 'Bed 8 · 9.7', 'Comes back each year', 'STR', 1.0, '32 plants · bed 8', '12 in apart'),
 ('Cucumber', 'Cucumis sativus', 'bed 3 gets 10.4 hrs', 'Climbs a trellis', 6, 10.4, 'Bed 3 · 10.4', 'North row, shades nothing', 'CUC', 1.5, '9 plants · bed 3', '9 × 12 in'),
 ('Pole bean', 'Phaseolus vulgaris', 'bed 4 gets 10.2 hrs', '60 days', 6, 10.2, 'Bed 4 · 10.2', 'Adds nitrogen', 'BEN', 1.25, '16 plants · bed 4', '4 × 12 in'),
 ('Carrot', 'Daucus carota', 'bed 4 gets 10.2 hrs', 'Loose soil', 6, 10.2, 'Bed 4 · 10.2', 'Raised beds help', 'CAR', 0.4, '100 plants · bed 4', '3 in apart'),
 ('Kale', 'Brassica oleracea', 'bed 7 gets 9.6 hrs', 'Frost-hardy', 3, 9.6, 'Bed 7 · 9.6', 'Picks into November', 'KAL', 1.5, '6 plants · bed 7', '18 in apart'),
]
HELP = [
 ('Lettuce', 'Lactuca sativa', 'bed 6 gets 9.9 hrs', 'Bolts in heat', 3, 9.9, 'Bed 6 · 9.9', 'Spring and fall', 'LET', 0.75, '46 plants · beds 3, 6', '8 in apart'),
 ('Sweet alyssum', 'Lobularia maritima', 'bed 6 gets 9.9 hrs', 'Added for pest control', 6, 9.9, 'Bed 6 · 9.9', 'Draws aphid-eaters', 'ALY', 0.5, '2 plants · bed 6', '6 in apart'),
 ('Thyme + arugula', 'Helpers for the kale', 'bed 7 gets 9.6 hrs', 'Added for pest control', 6, 9.6, 'Bed 7 · 9.6', 'Cut cabbage pests', 'THY', 1.0, '3 thyme, 32 arugula · bed 7', '12 in · 4 in'),
 ('Artichoke', 'Cynara scolymus', 'your beds get 9.6–10.4 hrs', 'Perennial in zone 7+', 6, 10.0, 'Beds 9.6–10.4', 'Grow it as an annual here', None, None, 'Not placed yet', '—'),
]
BEDS = [(1, '10.1', 'Tomatoes, basil, marigold', 'Full'), (2, '10.3', 'Paste tomatoes, basil', 'Full'), (3, '10.4', 'Cucumbers, lettuce', 'Full'), (4, '10.2', 'Pole beans, carrots', 'Full'),
        (5, '9.8', 'Peppers, basil', 'Full'), (6, '9.9', 'Lettuce, sweet alyssum', 'Room for 6 more lettuce'), (7, '9.6', 'Kale, thyme, arugula', 'Room for 2 more kale'), (8, '9.7', 'Strawberries', 'Full')]

def drawing(code, spread, box):
    if not code:
        return (f'<span aria-hidden="true" style="flex: none; width: {box}px; height: {box}px; display: flex; align-items: center; justify-content: center; border: 1px dashed {T["rule2"]}; border-radius: {box}px; '
                f'{mono(9, T["ink3"], "0.04em")}; text-align: center">no<br>drawing</span>')
    # drawn to the crop's mature spread: 2.5 ft fills the box, smaller crops draw smaller
    px = round(box * (0.4 + 0.6 * min(spread, 2.5) / 2.5))
    return (f'<span style="flex: none; width: {box}px; height: {box}px; display: flex; align-items: center; justify-content: center">'
            f'<img src="/_blob/{IMG[code]}" alt="" style="width: {px}px; height: {px}px; object-fit: contain"></span>')

def checkbox(i, mob=False):
    return (f'<button type="button" onClick="{{{{ c{i}.toggle }}}}" aria-pressed="{{{{ c{i}.pressed }}}}" aria-label="{{{{ c{i}.label }}}}" '
            f'style="flex: none; display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; margin: -10px -10px 0 0; border: 0; background: transparent; cursor: pointer">'
            f'<span style="display: flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 5px; box-sizing: border-box; border: {{{{ c{i}.border }}}}; background: {{{{ c{i}.bg }}}}; color: {T["white"]}">'
            f'<sc-if value="{{{{ c{i}.on }}}}" hint-placeholder-val="{{{{ true }}}}">{CHECK}</sc-if></span></button>')

def entry(i, c, mob=False):
    name, latin, fit, fact, need, hrs, bedl, chip, img, spread, plants, spacing = c
    head = (f'<div style="display: flex; align-items: flex-start; gap: 12px">{drawing(img, spread, 48 if mob else 56)}'
            f'<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; padding-top: 4px"><h3 style="margin: 0; {cas(20 if mob else 21, T["ink"], 1.15, "0")}">{name}</h3>'
            f'<span style="{fr(12.5, T["ink3"], 400, 1.3)}; font-style: italic">{latin}</span></div>{checkbox(i, mob)}</div>')
    return (f'<article style="display: flex; flex-direction: column; gap: 12px; padding: 14px; border: 1px solid {T["rule"]}; border-radius: 8px; background: {T["paper"]}">'
            f'{head}<div style="display: flex; flex-direction: column; gap: 4px">{works(fit)}<span style="{fr(13, T["ink2"], 400, 1.35)}">{fact}</span></div>'
            f'{sunbar(need, hrs, bedl)}'
            f'<dl style="margin: 0; display: grid; grid-template-columns: auto minmax(0,1fr); column-gap: 10px; row-gap: 3px; padding-top: 10px; border-top: 1px solid {T["rule"]}; {mono(11, T["ink"], "0.02em")}">'
            f'<dt style="color: {T["ink2"]}">PLANTS</dt><dd style="margin: 0">{plants}</dd><dt style="color: {T["ink2"]}">SPACING</dt><dd style="margin: 0">{spacing}</dd></dl>'
            f'<div style="display: flex; flex-wrap: wrap; gap: 6px; margin-top: auto">{note(chip)}</div></article>')

WHY_TXT = ('Works or Doesn\'t fit comes from sun and season, the two things that make a crop fail. Sun needs: 6+ hrs for fruiting crops (UConn Extension, Vegetable Garden Basics; Iowa State), '
           '3 to 4 for leafy greens (Iowa State). Sweet alyssum at 6+ is a practical choice. Grey chips are tips you can act on; they never block a pick.')
def why(mob=False):
    return (f'<div style="border-top: 1px solid {T["rule"]}; border-bottom: 1px solid {T["rule"]}">'
            f'<button type="button" onClick="{{{{ toggleWhy }}}}" aria-expanded="{{{{ whyOpen }}}}" style="display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 48px; padding: 0; border: 0; background: transparent; cursor: pointer; {fr(14, T["forest"], 600, 1.2)}">'
            f'<span>How fit is judged · sources</span><span style="{mono(16, T["forest"], "0")}">{{{{ whySign }}}}</span></button>'
            f'<sc-if value="{{{{ whyShown }}}}" hint-placeholder-val="{{{{ true }}}}"><div style="padding: 0 0 16px; display: flex; flex-direction: column; gap: 10px">'
            f'<p style="margin: 0; {fr(13.5, T["ink2"], 400, 1.55)}">{WHY_TXT}</p>'
            f'<p style="margin: 0; {mono(11, T["ink2"], "0.04em")}; line-height: 1.6">SUN · UConn Extension, Vegetable Garden Basics · Iowa State Extension<br>SPACING · CSU GardenNotes #713 · Missouri G6201</p></div></sc-if></div>')

def season(mob=False):
    months = 'JFMAMJJASOND'
    ticks = ''.join(f'<span style="flex: 1; text-align: center">{m}</span>' for m in months)
    # Apr 20 → Oct 15 on a Jan–Dec bar
    lo = (3 + 19/30) / 12 * 100; hi = (9 + 14/31) / 12 * 100
    bar = (f'<div style="display: flex; flex-direction: column; gap: 6px"><div style="position: relative; height: 18px; {mono(10.5, T["ink2"], "0.04em", 500, True)}">'
           f'<span style="position: absolute; left: {lo:.1f}%; transform: translateX(-50%)">Apr 20</span><span style="position: absolute; left: {hi:.1f}%; transform: translateX(-50%)">Oct 15</span></div>'
           f'<div role="img" aria-label="Frost-free season April 20 to October 15" style="position: relative; height: 8px; border-radius: 4px; background: {T["linen"]}"><span style="position: absolute; left: {lo:.1f}%; width: {hi-lo:.1f}%; top: 0; bottom: 0; border-radius: 4px; background: {T["sun"]}"></span></div>'
           f'<div style="display: flex; {mono(10, T["ink3"], "0")}">{ticks}</div></div>')
    stat = lambda k, v, u='': (f'<div style="display: flex; flex-direction: column; gap: 4px; padding: 12px 0; border-top: 1px solid {T["rule"]}"><span style="{fr(12.5, T["ink2"], 500, 1.2)}">{k}</span>'
                               f'<span style="{mono(22, T["ink"], "-0.01em")}">{v}<span style="{mono(11, T["ink2"], "0.06em", 500, True)}">{u}</span></span></div>')
    return (f'<section aria-label="Your growing season" style="display: flex; flex-direction: column; gap: 14px"><h2 style="margin: 0; {fr(15, T["ink"], 600, 1.3)}">Your growing season</h2>{bar}'
            f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 20px">{stat("Zone", "6b")}{stat("Season", "178", " days")}{stat("Bed sun", "9.6–10.4", " hrs")}{stat("Soil pH", "5.9")}</div></section>')

def beds_table():
    rows = ''.join(f'<tr><td style="padding: 8px 8px 8px 0; border-top: 1px solid {T["rule"]}; {mono(12.5, T["ink"])}">{n}</td>'
                   f'<td style="padding: 8px 8px; border-top: 1px solid {T["rule"]}; {mono(12.5, T["ink"])}; text-align: right">{h}</td>'
                   f'<td style="padding: 8px 0 8px 8px; border-top: 1px solid {T["rule"]}; {fr(12.5, T["ink2"] if r == "Full" else T["forest"], 400 if r == "Full" else 600, 1.3)}">{r}<br><span style="{fr(12, T["ink3"], 400, 1.3)}">{c}</span></td></tr>'
                   for n, h, c, r in BEDS)
    th = lambda t, al='left': f'<th scope="col" style="padding: 0 8px 6px 0; text-align: {al}; {mono(10.5, T["ink2"], "0.08em", 500, True)}">{t}</th>'
    return (f'<section aria-label="Your 8 beds" style="display: flex; flex-direction: column; gap: 10px"><h2 style="margin: 0; {fr(15, T["ink"], 600, 1.3)}">Your 8 beds</h2>'
            f'<table style="width: 100%; border-collapse: collapse; border-bottom: 1px solid {T["rule"]}"><thead><tr>{th("Bed")}{th("Hrs", "right")}{th("Room")}</tr></thead><tbody>{rows}</tbody></table>'
            f'<span style="{fr(12, T["ink3"], 400, 1.4)}">Counts come from the bed layout and catalog spacing.</span></section>')

def script_for(n):
    names = [c[0] for c in GREAT + HELP]
    return ('class Component extends DCLogic {\nstate = { picked: ' + json.dumps([True]*11 + [False]) + ', why: false };\nrenderVals() {\n  const s = this.state;\n  const names = ' + json.dumps(names) + ';\n'
            '  const v = { whyOpen: s.why ? "true" : "false", whyShown: s.why, whySign: s.why ? "−" : "+", toggleWhy: () => this.setState({ why: !s.why }) };\n'
            '  names.forEach((nm, i) => { const on = s.picked[i]; v["c" + i] = { on: on, pressed: on ? "true" : "false", label: "Pick " + nm,\n'
            '    bg: on ? "#1F4A36" : "transparent", border: on ? "1.5px solid #1F4A36" : "1.5px solid #5F6963",\n'
            '    toggle: () => { const p = s.picked.slice(); p[i] = !p[i]; this.setState({ picked: p }); } }; });\n'
            '  const n = s.picked.filter(Boolean).length; v.count = n; return v;\n}\n}')

LEDE = ('9 picked, your favorites first. The gold bar is the sun each crop needs; the dark tick is the sun in the bed it lands in. Your beds get 9.6 to 10.4 hrs.')
HELP_TXT = 'We add helpers only where trials show fewer pests: alyssum, thyme and arugula here, and marigold with the bed 1 tomatoes.'

def grow_desktop():
    g = ''.join(entry(i, c) for i, c in enumerate(GREAT))
    h = ''.join(entry(i + len(GREAT), c) for i, c in enumerate(HELP))
    main = (f'<div style="display: flex; flex-direction: column; gap: 28px; min-width: 0">'
            f'<div style="display: flex; flex-direction: column; gap: 12px"><h1 style="margin: 0; {cas(44, T["ink"], 1.08, "-0.015em")}"><em style="font-style: italic; color: {T["terraink"]}">Nine crops</em> that fit your sun and frost dates.</h1>'
            f'<p style="margin: 0; max-width: 720px; {fr(16, T["ink2"])}">{LEDE}</p></div>'
            f'<section aria-label="Great fit" style="display: flex; flex-direction: column; gap: 14px"><div style="display: flex; align-items: baseline; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid {T["rule2"]}"><h2 style="margin: 0; {fr(15, T["ink"], 600, 1.3)}">Great fit</h2><span style="{mono(11, T["ink2"], "0.08em", 500, True)}">8 crops</span></div>'
            f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px">{g}</div></section>'
            f'<section aria-label="Helpers and cool-season crops" style="display: flex; flex-direction: column; gap: 14px"><div style="display: flex; align-items: baseline; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid {T["rule2"]}"><h2 style="margin: 0; flex: none; {fr(15, T["ink"], 600, 1.3)}">Helpers and cool-season crops</h2><span style="{fr(13.5, T["ink2"], 400, 1.4)}">{HELP_TXT}</span></div>'
            f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px">{h}</div></section></div>')
    rail = (f'<aside style="display: flex; flex-direction: column; gap: 28px; padding-left: 32px; border-left: 1px solid {T["rule"]}">{season()}{beds_table()}'
            f'<div style="display: flex; flex-direction: column; gap: 14px"><p style="margin: 0; {fr(14.5, T["ink"], 400, 1.5)}">9 crops and 4 helper plants fill your 8 beds, with room for fall lettuce.</p>'
            f'{btn_secondary("Add a crop", PLUS)}</div>{why()}<div>{btn_primary("Lay out my beds")}</div></aside>')
    body = (f'<div style="width: 1440px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}">{appheader("Grow", 4, "Plants")}'
            f'<div style="display: grid; grid-template-columns: minmax(0, 9fr) minmax(0, 3fr); gap: 32px; padding: 40px 56px 64px">{main}{rail}</div></div>')
    return doc('M8 pilot 2: Grow crop picks, desktop', 1440, 1360, body, script=script_for(12))

def grow_mobile():
    def mentry(i, c):
        name, latin, fit, fact, need, hrs, bedl, chip, img, spread, plants, spacing = c
        return (f'<article style="display: flex; flex-direction: column; gap: 10px; padding: 16px 0; border-top: 1px solid {T["rule"]}">'
                f'<div style="display: flex; align-items: flex-start; gap: 12px">{drawing(img, spread, 48)}<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px">'
                f'<h3 style="margin: 0; {cas(19, T["ink"], 1.15, "0")}">{name}</h3>{works(fit)}<span style="{fr(13, T["ink2"], 400, 1.35)}">{fact}</span></div>{checkbox(i, True)}</div>'
                f'{sunbar(need, hrs, bedl)}<div style="display: flex; justify-content: space-between; gap: 8px; {mono(11, T["ink2"], "0.04em")}"><span>{plants}</span><span>{spacing}</span></div>'
                f'<div>{note(chip)}</div></article>')
    g = ''.join(mentry(i, c) for i, c in enumerate(GREAT)); h = ''.join(mentry(i + len(GREAT), c) for i, c in enumerate(HELP))
    strip = (f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); border-top: 1px solid {T["rule"]}; border-bottom: 1px solid {T["rule"]}">'
             + ''.join(f'<div style="display: flex; flex-direction: column; gap: 3px; padding: 10px 0 10px {0 if k == "Zone" else 10}px; {"" if k == "Zone" else "border-left: 1px solid " + T["rule"]}"><span style="{fr(11.5, T["ink2"], 500, 1.2)}">{k}</span><span style="{mono(15, T["ink"])}">{v}</span></div>'
                       for k, v in [('Zone', '6b'), ('Season', '178 d'), ('Bed sun', '9.6–10.4'), ('Soil pH', '5.9')]) + '</div>')
    beds = (f'<div style="border-top: 1px solid {T["rule"]}"><button type="button" aria-expanded="false" style="display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 48px; padding: 0; border: 0; background: transparent; cursor: pointer; {fr(14, T["ink"], 600, 1.2)}">'
            f'<span>Your 8 beds <span style="{mono(11, T["ink2"], "0.04em")}">· 6 full · 2 with room</span></span><span style="{mono(16, T["forest"], "0")}">+</span></button></div>')
    body = (f'<div style="width: 390px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}">{mobheader(4, "Plants")}'
            f'<div style="display: flex; flex-direction: column; gap: 18px; padding: 24px 20px 0"><h1 style="margin: 0; {cas(30, T["ink"], 1.1, "-0.01em")}"><em style="font-style: italic; color: {T["terraink"]}">Nine crops</em> that fit your sun and frost dates.</h1>'
            f'<p style="margin: 0; {fr(15, T["ink2"])}">{LEDE}</p>{strip}'
            f'<h2 style="margin: 8px 0 0; {fr(15, T["ink"], 600, 1.3)}">Great fit <span style="{mono(11, T["ink2"], "0.08em", 500, True)}">· 8 crops</span></h2><div>{g}</div>'
            f'<div style="display: flex; flex-direction: column; gap: 6px"><h2 style="margin: 8px 0 0; {fr(15, T["ink"], 600, 1.3)}">Helpers and cool-season crops</h2><p style="margin: 0; {fr(13.5, T["ink2"], 400, 1.45)}">{HELP_TXT}</p></div><div>{h}</div>'
            f'<p style="margin: 0; {fr(14.5, T["ink"], 400, 1.5)}">9 crops and 4 helper plants fill your 8 beds, with room for fall lettuce.</p><div>{btn_secondary("Add a crop", PLUS)}</div>'
            f'<div>{beds}{why(True)}</div></div>'
            f'<div style="position: sticky; bottom: 0; margin-top: 24px; padding: 12px 20px 20px; background: {T["paper"]}; border-top: 1px solid {T["rule"]}">{btn_primary("Lay out my beds", full=True)}</div></div>')
    return doc('M8 pilot 2: Grow crop picks, phone', 390, 3170, body, script=script_for(12))
