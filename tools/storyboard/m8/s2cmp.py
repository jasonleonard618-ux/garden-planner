# M8 Stage 2 side-by-side boards: Gate 2 (left) vs Stage 2 (right)
import json
from kit import *
from compare3 import pair
W2 = 'previous pass · Dec 7'
BAND = 'Forest band for the header and title, paper below for the working part. Words, numbers and script unchanged (text diff).'
MAP = 'Forest header only; the aerial stays the picture and the panel stays paper. Words, numbers and script unchanged.'
J = [
 ('site', 'M8-S2C-Site-06', 'Site 06 · Hours of sun', 'Site-06-Sun-hours', 900, MAP),
 ('site', 'M8-S2C-Site-06b', 'Site 06b · After the sun map', 'Site-06b-After-the-sun', 900, MAP),
 ('site', 'M8-S2C-Site-04', 'Site 04 · Beds', 'R5-Beds', 900, MAP),
 ('save', 'M8-S2C-SAVE-01', 'Saved progress 01 · Save my yard', 'SAVE-01-Save-my-yard', 900, MAP + ' The save chip reads in mist on the band.'),
 ('save', 'M8-S2C-SAVE-02', 'Saved progress 02 · Saves as you go', 'SAVE-02-Saves-as-you-go', 900, BAND + ' The Finish later popover still hangs from the header chip.'),
 ('save', 'M8-S2C-SAVE-03', 'Saved progress 03 · Pick up where you left off', 'SAVE-03-Pick-up', 1010, BAND + ' The title runs full width in the band; the step list and spot card start below it, so the frame is 1010 px tall.'),
 ('save', 'M8-S2C-SAVE-04', 'Saved progress 04 · My gardens', 'SAVE-04-My-gardens', 900, BAND + ' The storyboard toggle sits on the band: selected is a paper pill.'),
 ('grow', 'M8-S2C-Grow-03', 'Grow 03 · Bed layout', 'R5-Layout', 900, 'The left panel opens its title onto the band and turns paper below; the plan sits on paper overlapping the band. ' + 'Words, numbers and script unchanged.'),
 ('grow', 'M8-S2C-Grow-04', 'Grow 04 · Planting calendar', 'R5-Calendar', 900, BAND + ' Title and legend in the band (plant out = paper dot); the chart moves down 34 px. After your comments: row rules sit between rows, harvest bars take each crop\'s colour, frost lines in ink.'),
 ('grow', 'M8-S2C-Grow-phone', 'Grow 02 · crop picks, phone', 'Grow-phone', None, 'Forest band holds the phone header, step bar, title and lede, as on the Stage 1 desktop. Photos, pills, the five levels and counts unchanged.'),
 ('build', 'M8-S2C-Build-03', 'Build 03 · Steps', 'BUILD-STEPS', 900, BAND + ' Next: shopping list stays the one terracotta action, now in the band.'),
 ('build', 'M8-S2C-Build-04', 'Build 04 · Shopping list', 'BUILD-SHOP', 900, BAND + ' The title moves into the band on one line; totals and the aisle list start below it. Four aisle sections get a square library photo.'),
 ('build', 'M8-S2C-Build-05', 'Build 05 · The sheets', 'R5-Export', 900, 'The left panel opens its title onto the band; the sheet set stays a cream sheet overlapping it. Words, numbers and script unchanged.'),
 ('build', 'M8-S2C-Build-05a', 'Build 05a · Sheets on a computer', 'R10-Plan-desktop', 900, 'The viewer toolbar becomes the forest band; the sheet, list and bed table stay paper. Words, numbers and script unchanged.'),
 ('build', 'M8-S2C-Build-phone', 'Build 01 · summary, phone', 'Build-phone', None, 'Forest band holds the header, the 01 to 05 sub-nav, title and lede. Each line gets a 64 px square picture, the same swap as the Stage 1 desktop Build, so the R1 picture pair at the top goes.'),
 ('care', 'M8-S2C-This-week', 'This week', 'GROW-07-This-week', 900, BAND + ' After your comments: more room under the title, the dates sit above the side column, each task has a photo (radish and hive have none in the library yet) and the list sits on paper with hairlines.'),
]
PH = {'Grow-phone': (4060, 4092), 'Build-phone': (2974, 2911)}
PAIRS = []
for sec, key, title, name, h, note in J:
    w = 390 if name in PH else 1440
    ho, hn = PH.get(name, (900, h))
    k, html, W, H = pair(key, title, 'G2-' + name, 'M8-S2-' + name, w, ho, hn, note, W2)
    html = html.replace('>Gate 2</span>', '>Stage 2</span>').replace('>Before</span>', '>Gate 2</span>').replace('M8 Gate 2 · Field system carried over', 'M8 Stage 2 · Stage 1 system carried over').replace('M8 G2 compare', 'M8 S2 compare')
    PAIRS.append((sec, k, html, W, H))
if __name__ == '__main__':
    meta = []
    for sec, key, html, W, H in PAIRS:
        open(f'/home/user/m8/out/project/{key}.dc.html', 'w').write(html); meta.append((sec, key, W, H)); print(key, W, H)
    json.dump(meta, open('/tmp/s2meta.json', 'w'))
