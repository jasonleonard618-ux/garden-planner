# M8 Stage 2 item 3: verification board (UX1, UX2, sample garden ground truth), in the Stage 2 look itself
import verify as V
from kit import *
import s2
OK, FLAG = V.OK, V.FLAG
INFO = f'<span style="{mono(11, T["ink2"], "0.08em", 600, True)}">For the build</span>'
NOTE = f'<span style="{mono(11, T["ink2"], "0.08em", 600, True)}">Layout only</span>'
SECTIONS = [
 ('Arrival · sunrise video (your 12/7 asset)', [
  ('About 3.5 s, easing out', '4.04 s of footage plays fast at first and slows as it lands (rate 1.52 down to 0.85), so the whole run takes 3.5 s. The wordmark shows from about 1.0 to 2.6 s, then the headline and form fade in', OK),
  ('Final frame = the static hero', 'The still hero is the clip\'s last decoded frame, same crop and position, so the hand-off doesn\'t jump', OK),
  ('Return visits, reduced motion, slow media', 'One saved flag (no ID, no account) skips the clip next time; reduced motion and a clip not playing within 0.9 s both show the still at once; a click, key or scroll skips', OK),
  ('Top bar stays crisp', 'Top scrim and night-backed Sign in unchanged. The last frame puts the sun behind Features, so a soft local shade keeps every link at 4.5:1 or better (worst pixel 4.8:1)', OK),
  ('Files', 'Your clip is HEVC, which Chrome can\'t always play: served as WebM (1.3 MB) and H.264 MP4 (2.0 MB, 0.8 MB phone)', INFO)]),
 ('UX1 · one flow, defaults plus drawers', [
  ('One terracotta action per screen; in-flow screens keep the 7-step bar', 'The band only recolours the bar (done = mist, current = light terracotta). Steps keeps its single Next button in the band; every other action stays where it was', OK),
  ('Detail stays in drawers, nothing new on the surface', 'How we figure the hours · Is 4 × 8 ideal? · Source · How the steps are grouped · Where prices come from', OK),
  ('No Guide me / Customize split anywhere', 'Searched every S2 frame', OK)]),
 ('UX2 · Summary, exploded view, steps, shopping list, sheets', [
  ('Build order and hand-offs unchanged', 'Build phone: See it built: exploded view · Steps: Next: shopping list · Shopping list: Next: the sheets · Sheets: Download PDF', OK),
  ('Step labels', 'Beds = step 3, Layout = 5, Build preview = 6, Saved progress 03 = stopped at 5, the same as Gate 2', OK)]),
 ('Sample garden · 48 Sample Lane, Meriden', [
  ('$8,796 estimated total', 'Shopping list total · Build phone total · My gardens, finished state', OK),
  ('8 cedar beds, Better, 18 1/2 in', 'Beds soil line · Build phone, Wood bed · Better row · Steps, weekend 3 · Layout, 8 beds', OK),
  ('Excellent fence, 20 posts', 'Steps: dig 20 holes · Shopping list: 20 fence posts · Sheets: Fence posts 20 · Build phone spec list', OK),
  ('104 ft of fence + 4 ft south gate', 'Build phone: 104 ft + 4 ft gate · 20 posts · A-101 viewer: 3 bays each side of a 4 ft gate, south side', OK),
  ('Spot A 11.4 hrs; beds 9.6 to 10.4 hrs', 'Site 06 and 06b · Saved progress 01, 03, 04 · Layout badges 10.1 / 10.3 / 10.4 / 10.2 / 9.8 / 9.9 / 9.6 / 9.7', OK)]),
 ('How drift was kept at zero', [
  ('Words, numbers and scripts', '14 desktop boards and the Grow phone: a text diff against each Gate 2 frame (s2check.py) finds no changed word or number. Scripts match apart from colour values', OK),
  ('Build phone', 'The R1 picture anchor gives way to a picture on each build line, the same swap you approved on the Stage 1 desktop Build. All other words match', OK),
  ('Where the layout moved to make room for the band', 'Shopping list title moves into the band and the list starts below it · Calendar chart and This week side column start under the band · Saved progress 03 grows to 1010 px tall · Sheets and Layout panels open their title onto the band', NOTE),
  ('Map screens keep the aerial as the picture', 'Site 06, 06b, Beds and Saved progress 01 get the forest header only; the panel stays paper so the map reads first', NOTE)]),
 ('Left as is, for your call', [
  ('Site 04 fills the whole 48 × 32 spot', 'At the defaults it shows 12 beds and 384 sq ft. The sample is 8 beds in a 30 × 24 garden', FLAG),
  ('Sheets page thumbnails are older drawings', 'F-100 thumb says 26 × 22 ft and 96 ft of fence; the footing thumb says Columbus, Ohio and 15 posts. Swap for the sample-m5b sheets', FLAG),
  ('Layout plan picture keeps the mint hatch from the old look', 'Baked into the picture; re-render with the bed drawings in M12', FLAG),
  ('Rules 2026-12-07.1 put the takeoff near $9,092', 'Screens stay at $8,796 until M11 wires them to the takeoff, as decided', FLAG),
  ('Fasteners and hardware has no photo', 'The other four Shopping list sections use library photos (cedar bed, pea gravel, Excellent fence, topsoil). There is no real photo of screws and hinges yet', FLAG)]),
]
def board():
    secs = ''
    for title, rows in SECTIONS:
        trs = ''.join(f'<tr><td style="padding: 12px 24px 12px 0; border-top: 1px solid {T["rule"]}; vertical-align: top; width: 34%; {fr(15, T["ink"], 600, 1.35)}">{a}</td>'
                      f'<td style="padding: 12px 24px 12px 0; border-top: 1px solid {T["rule"]}; vertical-align: top; {fr(14, T["ink2"], 400, 1.45)}">{b}</td>'
                      f'<td style="padding: 14px 0 12px; border-top: 1px solid {T["rule"]}; vertical-align: top; text-align: right; white-space: nowrap">{c}</td></tr>' for a, b, c in rows)
        secs += (f'<section style="display: flex; flex-direction: column; gap: 8px"><h2 style="margin: 0; {cas(24, T["ink"], 1.2, "-0.005em")}">{title}</h2>'
                 f'<table style="width: 100%; border-collapse: collapse; border-bottom: 1px solid {T["rule"]}"><tbody>{trs}</tbody></table></section>')
    top = (f'<div style="padding: 56px 72px 44px; display: flex; flex-direction: column; gap: 12px"><span style="{mono(11, T["mist"], "0.1em", 500, True)}">M8 Stage 2 · verification</span>'
           f'<h1 style="margin: 0; {cas(44, T["paper"], 1.08, "-0.015em")}">Every Stage 2 board, checked against UX1, UX2 and <em style="color: {T["terraglow"]}">the sample garden</em>.</h1>'
           f'<p style="margin: 0; max-width: 940px; {fr(16, T["mist"])}">Each S2 board sits beside its Gate 2 version in the Stage 2 row. Rows marked Layout only moved things to fit the band; no words or numbers changed. Rows marked Carried, flagged were already wrong before M8.</p></div>')
    body = (f'<div style="width: 1440px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}">{s2.band(top)}'
            f'<div style="padding: 44px 72px 64px; display: flex; flex-direction: column; gap: 36px">{secs}</div></div>')
    return doc('M8 S2 · Verification checklist', 1440, 2117, body)
if __name__ == '__main__':
    open('/home/user/m8/out/project/M8-S2-Verify.dc.html', 'w').write(board())
