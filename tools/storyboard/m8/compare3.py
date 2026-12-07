# Gate 2: each restyled board beside its M7 (or Gate 1) original, at full scale
import json
from kit import *
def pair(key, title, old, new, w, h_old, h_new, note, was='M7 · Dec 6'):
    pane = lambda label, sub, name, hh: (f'<div style="display: flex; flex-direction: column; gap: 12px"><div style="display: flex; align-items: baseline; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid {T["rule2"]}">'
        f'<span style="{mono(12, T["ink"], "0.08em", 600, True)}">{label}</span><span style="{fr(14, T["ink2"], 400, 1.3)}">{sub}</span></div>'
        f'<div style="width: {w}px; height: {hh}px; border: 1px solid {T["rule"]}"><dc-import name="{name}" hint-size="{w}px,{hh}px"></dc-import></div></div>')
    W = 2 * w + 48 + 112; H = max(h_old, h_new) + 250
    body = (f'<div style="width: {W}px; box-sizing: border-box; padding: 44px 56px 56px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}; display: flex; flex-direction: column; gap: 28px">'
            f'<div style="display: flex; flex-direction: column; gap: 10px"><span style="{eyebrow()}">M8 Gate 2 · Field system carried over</span><h1 style="margin: 0; {cas(36 if w > 400 else 28, T["ink"], 1.1)}">{title}</h1>'
            f'<p style="margin: 0; max-width: 1400px; {fr(15, T["ink2"], 400, 1.5)}">{note}</p></div>'
            f'<div style="display: grid; grid-template-columns: {w}px {w}px; gap: 48px; align-items: start">{pane("Before", was, old, h_old)}{pane("Gate 2", "this pass", new, h_new)}</div></div>')
    return key, doc(f'M8 G2 compare: {title}', W, H, body), W, H

CARRY = 'Same markup, words, data and script as M7; only colour, ground and type colour moved to the approved tokens.'
PAIRS = [
 ('site', pair('G2C-Site-06', 'Site 06 · Hours of sun', 'R5-Sun-hours', 'G2-Site-06-Sun-hours', 1440, 900, 900, 'Paper panel on hairlines over the full aerial; heat map recoloured slate to gold; Hours / Play the day tabs, seasons and the open drawer kept. Spot A 11.4 hrs.')),
 ('site', pair('G2C-Site-06b', 'Site 06b · After the sun map', 'SITE-06b-After-the-sun', 'G2-Site-06b-After-the-sun', 1440, 900, 900, 'Golden-hour glow instead of the frosted panel; the three spot tags (11.4 / 11.5 / 3.6 hrs) and the two choices, Fit beds here and Save my yard, free.')),
 ('site', pair('G2C-Site-04', 'Site 04 · Beds', 'R5-Beds', 'G2-R5-Beds', 1440, 900, 900, CARRY + ' Selected options are forest pills; the soil line keeps Est.')),
 ('save', pair('G2C-SAVE-01', 'Saved progress 01 · Save my yard', 'SAVE-01-Save-my-yard', 'G2-SAVE-01-Save-my-yard', 1440, 900, 900, 'Paper dialog over the dimmed map; what a half-finished plan keeps, in the same words.')),
 ('save', pair('G2C-SAVE-02', 'Saved progress 02 · Saves as you go', 'SAVE-02-Saves-as-you-go', 'G2-SAVE-02-Saves-as-you-go', 1440, 900, 900, 'Save chip in the header (three states), Finish later popover.')),
 ('save', pair('G2C-SAVE-03', 'Saved progress 03 · Pick up where you left off', 'SAVE-03-Pick-up', 'G2-SAVE-03-Pick-up', 1440, 900, 900, 'Step list with step 5 marked in pale sun; the spot thumbnail and what was kept.')),
 ('save', pair('G2C-SAVE-04', 'Saved progress 04 · My gardens', 'SAVE-04-My-gardens', 'G2-SAVE-04-My-gardens', 1440, 900, 900, 'Ruled rows with aerial thumbnails instead of cards; the Mid-plan / Finished toggle still works.')),
 ('grow', pair('G2C-Grow-03', 'Grow 03 · Bed layout', 'R5-Layout', 'G2-R5-Layout', 1440, 900, 900, CARRY + ' Sun badges are forest with paper type and turn terracotta only when a bed falls short (try If the maple fills in).')),
 ('grow', pair('G2C-Grow-04', 'Grow 04 · Planting calendar', 'R5-Calendar', 'G2-R5-Calendar', 1440, 900, 900, CARRY + ' Harvest bars move from coral to golden-hour sun, so terracotta stays the one button.')),
 ('grow', pair('G2C-Grow-phone', 'Grow 02 · crop picks, phone', 'M8-P2-Grow-phone', 'G2-Grow-phone', 390, 3170, 4060, 'Brought up to the approved R1 desktop: photos, pick pills, the five levels, live counts, marigold row, Could also grow.', 'Gate 1 · Dec 7')),
 ('build', pair('G2C-Build-03', 'Build 03 · Steps', 'BUILD-STEPS', 'G2-BUILD-STEPS', 1440, 900, 900, CARRY + ' The four weekends read as ruled columns, not filled cards.')),
 ('build', pair('G2C-Build-04', 'Build 04 · Shopping list', 'BUILD-SHOP', 'G2-BUILD-SHOP', 1440, 900, 900, CARRY + ' $8,796 total, every line and Got it control unchanged.')),
 ('build', pair('G2C-Build-05', 'Build 05 · The sheets', 'R5-Export', 'G2-R5-Export', 1440, 900, 900, CARRY + ' 9 sheets, 20 fence posts, 8 beds, paper size picker.')),
 ('build', pair('G2C-Build-05a', 'Build 05a · Sheets on a computer', 'R10-Plan-desktop', 'G2-R10-Plan-desktop', 1440, 900, 900, CARRY + ' The viewer is now paper throughout; the sheet keeps its title block.')),
 ('build', pair('G2C-Build-phone', 'Build 01 · summary, phone', 'M8-P3-Build-phone', 'G2-Build-phone', 390, 2780, 2974, 'Brought up to R1: the bed and fence pictures follow the picks at the top of the summary.', 'Gate 1 · Dec 7')),
 ('care', pair('G2C-This-week', 'This week', 'GROW-07-This-week', 'G2-GROW-07-This-week', 1440, 900, 900, CARRY + ' Task kinds are a small dot and a Plex Mono word instead of filled pills.')),
]
if __name__ == '__main__':
    meta = []
    for sec, (key, html, W, H) in PAIRS:
        open(f'/home/user/m8/out/project/{key}.dc.html', 'w').write(html); meta.append((sec, key, W, H))
    json.dump(meta, open('/tmp/g2meta.json', 'w'))
    print(len(meta))
