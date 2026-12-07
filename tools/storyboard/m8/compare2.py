from kit import *
def cmp2(title, old, old_h, new, new_h, changed, kept, behav, H):
    pane = lambda label, sub, name, h: (f'<div style="display: flex; flex-direction: column; gap: 12px"><div style="display: flex; align-items: baseline; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid {T["rule2"]}">'
        f'<span style="{mono(12, T["ink"], "0.08em", 600, True)}">{label}</span><span style="{fr(14, T["ink2"], 400, 1.3)}">{sub}</span></div>'
        f'<div style="width: 1440px; height: {h}px; border: 1px solid {T["rule"]}"><dc-import name="{name}" hint-size="1440px,{h}px"></dc-import></div></div>')
    lst = lambda items: ''.join(f'<li style="padding: 8px 0; border-top: 1px solid {T["rule"]}; {fr(15, T["ink"], 400, 1.5)}">{x}</li>' for x in items)
    col = lambda h, items, color=T['ink']: (f'<div style="display: flex; flex-direction: column; gap: 8px"><h3 style="margin: 0; {fr(16, color, 600, 1.3)}">{h}</h3><ul style="margin: 0; padding: 0; list-style: none; border-bottom: 1px solid {T["rule"]}">{lst(items)}</ul></div>')
    body = (f'<div style="width: 3040px; box-sizing: border-box; padding: 48px 56px 64px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}; display: flex; flex-direction: column; gap: 36px">'
            f'<div style="display: flex; flex-direction: column; gap: 10px"><span style="{eyebrow()}">M8 Gate 1 · refinement R1 · Dec 6, 9:23 PM request</span><h1 style="margin: 0; {cas(44, T["ink"], 1.1)}">{title}</h1></div>'
            f'<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 48px">{col("What changed", changed)}{col("Kept exactly", kept)}{col("Changes that need your OK (on screen only, no data or math)", behav, T["terraink"])}</div>'
            f'<div style="display: grid; grid-template-columns: 1440px 1440px; gap: 48px; align-items: start">{pane("Gate 1 · Dec 7", "as presented", old, old_h)}{pane("Refined · R1", "this pass", new, new_h)}</div></div>')
    return doc(f'M8 R1 compare: {title}', 3040, H, body)

GROW = cmp2('Grow crop picks: Gate 1 vs refined', 'M8-P2-Grow-desktop', 1360, 'M8-P2r-Grow-desktop', 2050,
  ['Real photographs for all 13 entries, one 4:3 crop and one warm colour grade; no drawings, no empty circles. Crops picked out are shown faded.',
   'No more 4×3 grid of rounded boxes: Great fit is a two-column list on hairlines with 200 × 150 photos; helpers are compact table rows with small photos; no outlined chips.',
   'Five levels, top to bottom: name and pick (Caslon 24 + pill), Works (forest dot, bold word), sun bar with bed and hours, plants and spacing in Plex Mono, then Latin name, timing and tip in quiet grey.',
   'Picked is a forest pill with a check; not picked is a paper pill with a plus. It sits clear of the name, so Strawberry no longer collides.',
   'Rail is one cream block, "Your garden": Season, Site (zone, frost-free days, bed sun, pH) and Your 8 beds, on one set of hairlines. Actions sit below it.',
   'Counts follow the picks: headline word, lede, "8 of 8 picked", section counts and the rail line all read from the same state (pick artichoke and it says Ten crops).'],
  ['Same crops, order, fit lines, sun and bed hours, plant counts, spacing and tips as Gate 1 and Grow 03.', 'Season Apr 20 to Oct 15, zone 6b, 178 days, 9.6 to 10.4 hrs, pH 5.9; the 8-bed room table.',
   'Why drawer, Add a crop, Lay out my beds; tokens, type roles and palette unchanged.'],
  ['Marigold gets its own helper row (4 plants, bed 1, 9 in apart). It was already in bed 1 and in the "4 helper plants" count, but had no entry, so the count did not add up.',
   'Section heading now counts it out: "Cool-season crop and helpers · 1 crop · 4 helper plants", so Nine crops = 8 Great fit + lettuce.',
   'Artichoke moves to its own "Could also grow" row, not picked.', 'Lede wording: "9 crops picked … plus 4 helper plants we added for pest control."',
   'Photo credits line at the foot (CC BY and BY-SA photos need it; the credits page is the PH-05 frame).'], 2760)

BUILD = cmp2('Build summary: Gate 1 vs refined', 'M8-P3-Build-desktop', 1330, 'M8-P3r-Build-desktop', 1330,
  ['One quiet anchor at the top of the summary panel: a picture of your bed level and of your fence level, side by side, with Plex Mono captions.',
   'The pictures follow the picks: Change on Beds or Fence swaps the picture (Good, Better, Best, stock tank, in the ground; four fence levels).'],
  ['The ledger, Plex Mono numbers, $8,796, Est. and Verified tags, Excellent fence spec list, both questions, the UX2 tab row and every price.'],
  ['The pictures are the AI illustrations already on the Build 01a/01b photo panels, labelled "Illustrations of your picks, not your yard." Real photos can replace them when you have them.'], 1700)

if __name__ == '__main__':
    open('/home/user/m8/out/project/M8-R1-Grow-compare.dc.html', 'w').write(GROW)
    open('/home/user/m8/out/project/M8-R1-Build-compare.dc.html', 'w').write(BUILD)
