# Gate 2 item 3: side-by-side verification board (UX1, UX2, sample garden ground truth)
from kit import *
OK = f'<span style="{mono(11, T["forest"], "0.08em", 600, True)}">Matches</span>'
FLAG = f'<span style="{mono(11, T["terraink"], "0.08em", 600, True)}">Carried, flagged</span>'
SECTIONS = [
 ('UX1 · one flow, defaults plus drawers', [
  ('One terracotta action per screen; in-flow screens keep the 7-step bar', 'Step bar on Site 06, 06b, 04 · Grow 03 · Build 03, 04, 05 · Saved progress. Calendar, This week and My gardens sit outside the 7 steps, as in M7', OK),
  ('Detail stays in drawers, nothing new on the surface', 'How we figure the hours · Is 4 × 8 ideal? · Source · How the steps are grouped · Where prices come from', OK),
  ('No Guide me / Customize split anywhere', 'Searched every G2 frame', OK)]),
 ('UX2 · Summary, exploded view, steps, shopping list, sheets', [
  ('Build order and hand-offs unchanged', 'Build phone: See it built: exploded view · Steps: Next: shopping list · Shopping list: Next: the sheets · Sheets: Download PDF', OK),
  ('Step labels', 'Beds = step 3, Layout = 5, Build preview = 6, the same as M7', OK)]),
 ('Sample garden · 48 Sample Lane, Meriden', [
  ('$8,796 estimated total', 'Shopping list total · Build summary desktop and phone · My gardens row', OK),
  ('8 cedar beds, Better, 18 1/2 in', 'Beds soil line · Build summary · Steps, weekend 3 · Layout, 8 beds', OK),
  ('Excellent fence, 20 posts', 'Steps: dig 20 holes · Shopping list: 20 fence posts · Sheets: Fence posts 20 · Build summary', OK),
  ('104 ft of fence + 4 ft south gate', 'Build summary spec list · A-101 viewer: 3 bays each side of a 4 ft gate on the south side', OK),
  ('Spot A 11.4 hrs; beds 9.6 to 10.4 hrs', 'Site 06 and 06b · Sheets site thumbnail · Layout badges 10.1 / 10.3 / 10.4 / 10.2 / 9.8 / 9.9 / 9.6 / 9.7', OK)]),
 ('How drift was kept at zero', [
  ('Eight complex screens carried, not redrawn', 'Beds, Layout, Steps, Shopping list, Sheets, viewer, This week, Calendar: same markup, words and scripts as M7. A text diff finds only the frame title and the step label case changed', OK),
  ('Scripts', 'Identical apart from colour values (selected pill = forest, sun badges = forest, terracotta only when a bed falls short)', OK)]),
 ('Already wrong in M7, left as is so Gate 2 changes no content', [
  ('Site 04 fills the whole 48 × 32 spot', 'At the defaults it shows 12 beds and 384 sq ft. The sample is 8 beds in a 30 × 24 garden', FLAG),
  ('Sheets page thumbnails are older drawings', 'F-100 thumb says 26 × 22 ft and 96 ft of fence; the footing thumb says Columbus, Ohio and 15 posts. Swap for the sample-m5b sheets', FLAG),
  ('Layout plan picture keeps the mint hatch from the old look', 'Baked into the picture; re-render with the bed drawings in M12', FLAG),
  ('Rules 2026-12-07.1 put the takeoff near $9,092', 'Screens stay at $8,796 until M11 wires them to the takeoff, as decided', FLAG)]),
]
def board():
    secs = ''
    for title, rows in SECTIONS:
        trs = ''.join(f'<tr><td style="padding: 12px 24px 12px 0; border-top: 1px solid {T["rule"]}; vertical-align: top; width: 34%; {fr(15, T["ink"], 600, 1.35)}">{a}</td>'
                      f'<td style="padding: 12px 24px 12px 0; border-top: 1px solid {T["rule"]}; vertical-align: top; {fr(14, T["ink2"], 400, 1.45)}">{b}</td>'
                      f'<td style="padding: 14px 0 12px; border-top: 1px solid {T["rule"]}; vertical-align: top; text-align: right; white-space: nowrap">{c}</td></tr>' for a, b, c in rows)
        secs += (f'<section style="display: flex; flex-direction: column; gap: 8px"><h2 style="margin: 0; {cas(24, T["ink"], 1.2, "-0.005em")}">{title}</h2>'
                 f'<table style="width: 100%; border-collapse: collapse; border-bottom: 1px solid {T["rule"]}"><tbody>{trs}</tbody></table></section>')
    body = (f'<div style="width: 1440px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}; padding: 56px 72px 64px; box-sizing: border-box; display: flex; flex-direction: column; gap: 36px">'
            f'<div style="display: flex; flex-direction: column; gap: 12px"><span style="{eyebrow()}">M8 Gate 2 · verification</span>'
            f'<h1 style="margin: 0; {cas(44, T["ink"], 1.08, "-0.015em")}">Every Gate 2 board, checked against UX1, UX2 and the sample garden.</h1>'
            f'<p style="margin: 0; max-width: 900px; {fr(16, T["ink2"])}">Each G2 board sits beside its M7 original in the Gate 2 row. The four rows marked Carried, flagged were already wrong in M7; Gate 2 changes no content, so they wait for your call.</p></div>'
            f'{secs}</div>')
    return doc('M8 G2 · Verification checklist', 1440, 1510, body)
if __name__ == '__main__':
    open('/home/user/m8/out/project/G2-Verify.dc.html', 'w').write(board())
