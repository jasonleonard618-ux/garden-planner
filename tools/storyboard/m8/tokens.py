from kit import *
from build import seg
def L(h):
    h=h.lstrip('#'); r,g,b=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    f=lambda c: c/12.92 if c<=0.03928 else ((c+0.055)/1.055)**2.4
    return 0.2126*f(r)+0.7152*f(g)+0.0722*f(b)
def C(a,b):
    x,y=sorted([L(a),L(b)]); return (y+0.05)/(x+0.05)
GROUPS = [
 ('Surfaces', [('paper', 'Page ground, daylight cream'), ('cream', 'Bands, summary panels'), ('linen', 'Bar tracks, image wells'), ('rule', '1px dividers'), ('rule2', 'Strong dividers, dotted leaders')]),
 ('Ink and greens', [('ink', 'Text, totals'), ('ink2', 'Supporting text'), ('ink3', 'Labels, control borders'), ('forest', 'Brand green, selected, links'), ('forest2', '"Works" dot'), ('moss', 'Swatch only, never text'), ('sage', 'Quiet green tint')]),
 ('Light and material', [('sun', 'Sun data: bars, season'), ('sundeep', 'Sun text on cream'), ('sunpale', 'Accent type on photos'), ('terra', 'The one action per screen'), ('terraink', 'Accent words, "Doesn\'t fit"'), ('terrapale', 'Terracotta tint'), ('cedar', 'Material accent, swatch only'), ('night', 'Photo ground, footer')]),
]
TYPE = [
 ('display-1', cas(64, T['ink'], 1.04, '-0.015em'), 'Find the sunniest spot', 'Libre Caslon Text 400 · 64/66 · −1.5% · phone 38/40 · home hero only'),
 ('display-2', cas(44, T['ink'], 1.08, '-0.015em'), 'Nine crops that fit your sun', 'Libre Caslon Text 400 · 44/48 · −1.5% · phone 28–30 · screen titles'),
 ('heading', cas(28, T['ink'], 1.15, '-0.01em'), 'Pick what grows there', 'Libre Caslon Text 400 · 26–28/32 · phone 24 · section heads'),
 ('title', cas(21, T['ink'], 1.2, '0'), 'Tomato · Wood bed, Better', 'Libre Caslon Text 400 · 18–21/25 · crop and part names'),
 ('accent', cas(28, T['terraink'], 1.15, '0', True), 'deer-proof fence', 'Libre Caslon Text italic · terracotta ink · one fact per header, never a slogan half'),
 ('body-l', fr(17, T['ink'], 400, 1.55), 'Type your address and we measure the sun across your yard.', 'Libre Franklin 400 · 16–17/26 · ledes'),
 ('body', fr(15, T['ink'], 400, 1.55), 'Crops are matched to your sun and frost dates.', 'Libre Franklin 400 · 15/23 · phone 15'),
 ('small', fr(13, T['ink2'], 400, 1.45), 'Beds easy; fence and pergola hard', 'Libre Franklin 400 · 12.5–13/19 · captions, notes'),
 ('ui', fr(14, T['ink'], 600, 1.2), 'Lay out my beds · Change · Add a crop', 'Libre Franklin 500–600 · 13.5–15 · buttons, tabs, labels'),
 ('eyebrow', eyebrow(), 'Step 4 of 7 · Plants', 'IBM Plex Mono 500 · 11 · +10% · caps · section and step labels'),
 ('data-xl', mono(44, T['ink'], '-0.02em'), '$8,796', 'IBM Plex Mono 400 · 38–48 · tabular · the one total'),
 ('data', mono(14, T['ink'], '0'), '104 ft + 4 ft gate · 20 posts', 'IBM Plex Mono 400 · 12–14 · tabular · sizes, counts, prices, sheet codes'),
 ('tag', mono(10.5, T['ink3'], '0.08em', 500, True), 'Est. · Needs 6+ hrs · F-501', 'IBM Plex Mono 500 · 10.5 · +8% · caps · tags and bar labels'),
]
def tokens():
    def sw(key, role):
        hx = T[key]; cp = C(hx, T['paper'])
        grade = 'AA text' if cp >= 4.5 else ('large text / UI' if cp >= 3 else 'decor only')
        return (f'<div style="display: flex; flex-direction: column; gap: 6px"><div style="height: 64px; border-radius: 4px; background: {hx}; border: 1px solid {T["rule"]}"></div>'
                f'<span style="{fr(13, T["ink"], 600, 1.2)}">--{key}</span><span style="{mono(12, T["ink"])}">{hx}</span><span style="{fr(12, T["ink2"], 400, 1.35)}">{role}</span>'
                f'<span style="{mono(10.5, T["ink3"], "0.04em")}">{cp:.1f}:1 on paper · {grade}</span></div>')
    colors = ''.join(f'<div style="display: flex; flex-direction: column; gap: 14px"><h3 style="margin: 0; {fr(14, T["ink"], 600, 1.3)}">{g}</h3>'
                     f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px">{"".join(sw(k, r) for k, r in items)}</div></div>' for g, items in GROUPS)
    types = ''.join(f'<div style="display: grid; grid-template-columns: 110px minmax(0, 1fr) 420px; gap: 24px; align-items: baseline; padding: 14px 0; border-top: 1px solid {T["rule"]}">'
                    f'<span style="{mono(11, T["ink2"], "0.06em", 500, True)}">{n}</span><span style="{st}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis">{sample}</span><span style="{mono(11.5, T["ink2"], "0")}; line-height: 1.5">{spec}</span></div>'
                    for n, st, sample, spec in TYPE)
    spaces = ''.join(f'<div style="display: flex; align-items: center; gap: 12px"><span style="width: 60px; {mono(11.5, T["ink2"])}">s{i} {v}</span><span style="height: 10px; width: {v}px; background: {T["forest"]}"></span></div>' for i, v in enumerate([4, 8, 12, 16, 24, 32, 48, 64, 96], 1))
    layout = [('Desktop', '1440 frame · 56 margins · 12 columns, 24 gutter · content max 1328 · main 8–9 cols, rail 3–4 cols with a 1px rule'),
              ('Phone', '390 frame · 20 margins · 4 columns, 16 gutter · one column; rail content moves to drawers; the one action sticks to the bottom'),
              ('Rhythm', 'Sections 88–112 px apart on the home page, 24–40 inside app screens. Rules separate; boxes only for crop and part entries')]
    lay = ''.join(f'<div style="display: grid; grid-template-columns: 90px minmax(0,1fr); gap: 12px; padding: 10px 0; border-top: 1px solid {T["rule"]}"><span style="{fr(13, T["ink"], 600, 1.3)}">{a}</span><span style="{fr(13, T["ink2"], 400, 1.45)}">{b}</span></div>' for a, b in layout)
    def edge(label, css, spec):
        return (f'<div style="display: flex; flex-direction: column; gap: 8px"><div style="height: 44px; {css}"></div><span style="{fr(13, T["ink"], 600, 1.2)}">{label}</span><span style="{mono(11, T["ink2"], "0")}; line-height: 1.45">{spec}</span></div>')
    edges = (edge('Divider', f'border-top: 1px solid {T["rule"]}', '1px --rule · between rows and sections')
             + edge('Strong divider', f'border-top: 1px solid {T["rule2"]}', '1px --rule2 · under group heads')
             + edge('Leader', f'border-top: 1px dotted {T["rule2"]}', '1px dotted --rule2 · spec lists')
             + edge('Total rule', f'border-top: 2px solid {T["ink"]}', '2px --ink · above a total only')
             + edge('Entry box', f'border: 1px solid {T["rule"]}; border-radius: 8px', '1px --rule · r8 · crops, parts')
             + edge('Control edge', f'border: 1px solid {T["ink3"]}; border-radius: 999px', '1px --ink3 (3:1) · inputs, segments')
             + edge('Focus', f'border: 1px solid {T["rule"]}; border-radius: 6px; outline: 2px solid {T["forest"]}; outline-offset: 2px', '2px --forest, 2px offset · paper on photos')
             + edge('No shadow', f'background: {T["cream"]}; border-radius: 8px', 'Depth comes from surface tone, never a drop shadow'))
    comp_row = lambda label, html, spec: (f'<div style="display: grid; grid-template-columns: 170px minmax(0, 1fr) 380px; gap: 24px; align-items: center; padding: 16px 0; border-top: 1px solid {T["rule"]}">'
                                         f'<span style="{fr(13.5, T["ink"], 600, 1.3)}">{label}</span><div style="display: flex; flex-wrap: wrap; align-items: center; gap: 14px">{html}</div><span style="{fr(12.5, T["ink2"], 400, 1.45)}">{spec}</span></div>')
    stepbar = ''.join(f'<span style="width: 20px; height: 3px; border-radius: 2px; background: {T["forest"] if i < 3 else (T["terra"] if i == 3 else T["rule"])}"></span>' for i in range(7))
    segd = (f'<div style="display: inline-flex; border: 1px solid {T["ink3"]}; border-radius: 999px; padding: 3px">'
            + ''.join(f'<span style="display: inline-flex; align-items: center; min-height: 40px; padding: 0 16px; border-radius: 999px; background: {T["forest"] if i == 1 else "transparent"}; color: {T["paper"] if i == 1 else T["ink"]}; {fr(13.5, weight=500, lh=1)}">{l}</span>' for i, l in enumerate(['Lowest cost', 'Balanced', 'Built to last'])) + '</div>')
    cb = lambda on: (f'<span style="display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 5px; box-sizing: border-box; border: 1.5px solid {T["forest"] if on else T["ink3"]}; background: {T["forest"] if on else "transparent"}; color: #fff">{CHECK if on else ""}</span>')
    drawer = (f'<div style="width: 360px; border-top: 1px solid {T["rule"]}; border-bottom: 1px solid {T["rule"]}"><div style="display: flex; justify-content: space-between; align-items: center; min-height: 44px; {fr(14, T["forest"], 600, 1.2)}"><span>How fit is judged · sources</span><span style="{mono(16, T["forest"], "0")}">−</span></div>'
              f'<p style="margin: 0 0 12px; {fr(12.5, T["ink2"], 400, 1.5)}">Works or Doesn\'t fit comes from sun and season. Sources: UConn Extension; Iowa State.</p></div>')
    comps = (comp_row('Primary action', btn_primary('Lay out my beds'), 'Terracotta pill, white 15/600, 48 tall. One per screen; it moves the plan forward.')
             + comp_row('Secondary', btn_secondary('Add a crop', PLUS) + f'<a href="#" style="{fr(13.5, T["forest"], 600, 1)}; text-decoration: underline; text-underline-offset: 3px">Change</a>', 'Outline pill, 44 tall; underlined text link for in-row edits.')
             + comp_row('Segmented choice', segd, 'One answer from a short set. Selected = forest fill. 40 tall inside a 3px track; hit area 44+.')
             + comp_row('Pick', cb(True) + cb(False), '24 box in a 44 hit area. Forest when picked, ink-3 edge when not; never colour alone.')
             + comp_row('Crop fit', works('bed 1 gets 10.1 hrs') + nofit('needs 6+, bed gets 4.5'), 'Two states only (Q5). Dot + word for Works, cross + word for Doesn\'t fit. Never blocks a pick.')
             + comp_row('Note chip', note('Stake or cage it') + note('Grow it as an annual here'), 'Neutral tip, 1px rule edge, no fill. Fixable catches use this, never red.')
             + comp_row('Provenance', est() + verified() + f'<span style="{mono(12, T["ink"])}">42 in</span><span style="{fr(12, T["ink2"], 400, 1.3)}; font-style: italic">CT code, Table R301.2</span>', 'Est. = dotted mono tag on every estimate. Verified = solid forest, only after the user replaces a number (Q4). Code values: no tag, code named.')
             + comp_row('Sun bar', f'<div style="width: 260px">{sunbar(6, 10.1, "Bed 1 · 10.1")}</div>', 'Gold from the crop\'s need to the top of the scale; ink tick = the bed\'s hours. Numbers always printed beside it.')
             + comp_row('Why drawer', drawer, 'Row with rules top and bottom, plus/minus in mono. Sources in plain words, then codes.')
             + comp_row('Step bar', f'<span style="display: flex; flex-direction: column; gap: 7px"><span style="{mono(11, T["ink2"], "0.08em", 500, True)}">Step 4 of 7 · Plants</span><span style="display: flex; gap: 4px">{stepbar}</span></span>', 'Done = forest, current = terracotta, ahead = rule. Lives in the header, right side.')
             + comp_row('Data row', f'<span style="{mono(11, T["ink2"], "0.08em", 500, True)}; width: 70px">Fence</span><span style="{cas(18, T["ink"], 1.2, "0")}">Excellent · with pergola</span><span style="{mono(12.5, T["ink"])}">104 ft + 4 ft gate</span><span style="{mono(14, T["ink"])}">$5,518</span>{est()}', 'Part in mono caps, pick in Caslon, amounts in Plex Mono, prices right-aligned with tabular figures.'))
    princ = [('Responsive', 'Same tokens at every size. Phone type steps down one size; tables become stacked rows; rails become drawers; the action sticks to the bottom; nothing is hidden that the desktop shows.'),
             ('Touch and focus', 'Every control 44 px or more. A 2 px forest focus ring with 2 px offset on cream, paper-coloured on photos.'),
             ('Motion', '120 ms for press and hover, 200 ms for drawers, ease-out. The 2.7 s sunrise belongs to the first home visit only. prefers-reduced-motion removes all movement.'),
             ('Restraint', 'No drop shadows, no gradients except a scrim that makes type readable on a photo, no badges that carry no decision.')]
    pr = ''.join(f'<div style="display: flex; flex-direction: column; gap: 6px; padding-top: 14px; border-top: 1px solid {T["rule2"]}"><h3 style="margin: 0; {fr(14, T["ink"], 600, 1.3)}">{a}</h3><p style="margin: 0; {fr(13.5, T["ink2"], 400, 1.5)}">{b}</p></div>' for a, b in princ)
    sec = lambda n, title, inner: (f'<section style="display: flex; flex-direction: column; gap: 22px; padding-top: 40px; border-top: 1px solid {T["rule2"]}"><div style="display: flex; align-items: baseline; gap: 16px">'
                                   f'<span style="{mono(12, T["terraink"], "0.04em", 500)}">{n}</span><h2 style="margin: 0; {cas(28, T["ink"], 1.15)}">{title}</h2></div>{inner}</section>')
    body = (f'<div style="width: 1440px; box-sizing: border-box; padding: 64px 56px 80px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}; display: flex; flex-direction: column; gap: 48px">'
            f'<header style="display: flex; justify-content: space-between; align-items: flex-end; gap: 48px"><div style="display: flex; flex-direction: column; gap: 14px">{wordmark(size=24, msize=34)}'
            f'<span style="{eyebrow()}">M8 · design kit · Gate 1 pilot · Dec 7, 2026</span><h1 style="margin: 0; max-width: 900px; {cas(48, T["ink"], 1.08, "-0.015em")}">One set of colours, type and rules for the garden screens and the construction screens.</h1></div>'
            f'<p style="margin: 0; max-width: 380px; {fr(14, T["ink2"], 400, 1.5)}">Values here are the tokens. The repo copy is <span style="{mono(12.5, T["ink"])}">src/styles/hortara-tokens.css</span>. Proposed, not live: waits for Gate 1 approval.</p></header>'
            + sec('A1', 'Colour', f'<div style="display: flex; flex-direction: column; gap: 32px">{colors}</div>')
            + sec('A2', 'Type', f'<div style="display: flex; flex-direction: column; border-bottom: 1px solid {T["rule"]}">{types}</div><p style="margin: 0; {fr(13, T["ink2"], 400, 1.5)}">Fallbacks: Caslon → Georgia, Times New Roman; Franklin → Helvetica Neue, Arial; Plex Mono → ui-monospace, Menlo, Consolas. Plex Mono always with tabular figures. Caslon stays on titles and names; it never sets a button, a table cell or a paragraph.</p>')
            + sec('A3', 'Space and layout', f'<div style="display: grid; grid-template-columns: 360px minmax(0, 1fr); gap: 56px"><div style="display: flex; flex-direction: column; gap: 10px">{spaces}</div><div>{lay}</div></div>')
            + sec('A4', 'Rules, edges and depth', f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 28px 32px">{edges}</div><p style="margin: 0; {mono(11.5, T["ink2"], "0")}">RADIUS · r0 tables · r4 tags, chips · r8 entries, photos, panels · pill: buttons, segmented choices and inputs only</p>')
            + sec('A5', 'Components, status and provenance', f'<div style="border-bottom: 1px solid {T["rule"]}">{comps}</div>')
            + sec('A6', 'Principles', f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 28px">{pr}</div>')
            + '</div>')
    return doc('M8 Gate 1: design tokens', 1440, 4740, body)
