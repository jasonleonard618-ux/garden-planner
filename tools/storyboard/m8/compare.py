from kit import *
def cmp(code, title, orig, orig_h, new, new_h, show_h, changes, kept, behav, found, H=1500):
    sc = 0.5
    def pane(label, sub, name, w, h):
        return (f'<div style="display: flex; flex-direction: column; gap: 10px"><div style="display: flex; align-items: baseline; gap: 12px"><span style="{mono(11, T["ink2"], "0.08em", 500, True)}">{label}</span><span style="{fr(13, T["ink2"], 400, 1.3)}">{sub}</span></div>'
                f'<div style="position: relative; width: 720px; height: {show_h}px; overflow: hidden; border: 1px solid {T["rule"]}; border-radius: 4px; background: {T["linen"]}">'
                f'<div style="position: absolute; left: 0; top: 0; width: {w}px; height: {h}px; transform: scale({sc}); transform-origin: 0 0"><dc-import name="{name}" hint-size="{w}px,{h}px"></dc-import></div></div></div>')
    lst = lambda items: ''.join(f'<li style="padding: 7px 0; border-top: 1px solid {T["rule"]}; {fr(13.5, T["ink"], 400, 1.5)}">{x}</li>' for x in items)
    col = lambda h, items, color=T['ink']: (f'<div style="display: flex; flex-direction: column; gap: 8px"><h3 style="margin: 0; {fr(14, color, 600, 1.3)}">{h}</h3><ul style="margin: 0; padding: 0; list-style: none; border-bottom: 1px solid {T["rule"]}">{lst(items)}</ul></div>')
    body = (f'<div style="width: 1600px; box-sizing: border-box; padding: 48px 56px 64px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}; display: flex; flex-direction: column; gap: 32px">'
            f'<div style="display: flex; flex-direction: column; gap: 10px"><span style="{eyebrow()}">{code} · existing vs proposed</span><h1 style="margin: 0; {cas(36, T["ink"], 1.1)}">{title}</h1></div>'
            f'<div style="display: grid; grid-template-columns: 720px 720px; gap: 48px">{pane("M7 · approved", orig[1], orig[0], 1440, orig_h)}{pane("M8 · proposed", new[1], new[0], 1440 if "phone" not in new[0] else 390, new_h)}</div>'
            f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 48px">{col("What changed, visually", changes)}{col("Kept exactly (function, data, copy)", kept)}'
            f'{col("Behaviour or structure changes: need your OK, not built", behav, T["terraink"])}{col("Found while drafting (not changed)", found, T["ink2"])}</div></div>')
    return doc(f'M8 compare: {title}', 1600, H, body)

def all_compares():
    out = {}
    out['M8-C1-Home-compare'] = cmp('Pilot 1', 'Home page and arrival', ('R6-Home', '00 Home page, top 1,800 px'), 2980, ('M8-P1-Home-desktop', 'pilot 1, desktop, top 1,800 px'), 2900, 900,
        ['The golden-hour kitchen-garden photo stays, full bleed. The dark wash now sits only behind the type and the nav, so both beds stay in daylight.',
         'Frosted photo tiles are gone. Their two lines sit on a ruled caption rail at the foot of the photo.',
         'Accent word in pale sun instead of coral; the address field is cream-filled; "See my yard" is terracotta.',
         'How it works: four equal rounded cards become one large site figure and a ruled list, each step with its proof (pairings, plan, tiers).',
         'Sources on a cream band in three ruled columns; closing address on forest green; footer on deep green.',
         'Mark recoloured: forest square, sun-gold centre (was coral). Leaf shape unchanged.'],
        ['Every line of copy, including the privacy line and the photo credit link.', 'Nav: How it works, Features, Sources, Sign in.', 'Both address forms (hero and closing).',
         'The four steps, the three pairing rows, the four levels, the three source groups.', 'Phone: the same sections in the same order.'],
        ['New: the 2.7 s arrival (first browser visit only, stored as a flag in the browser; any click, key or scroll ends it; reduced motion shows the finished hero).',
         'Phone hero splits into photo on top, type below, so the beds are not covered. Same content.'],
        ['The home page level drawings still show 6×6 posts and a 24 in pier; the Build shopping list buys cedar 4×4 posts. Regenerate the thumbnails in M11.'], H=1600)
    out['M8-C2-Grow-compare'] = cmp('Pilot 2', 'Grow crop picks', ('R5-Plants', 'Grow 02 · Plant picks'), 900, ('M8-P2-Grow-desktop', 'pilot 2, desktop'), 1360, 680,
        ['Dark teal glass cards become ruled entries on cream; four columns kept.', 'Each crop shows its top-down drawing from our library, drawn at its mature spread, so a tomato reads bigger than a carrot.',
         'Sun bar: gold for what the crop needs, an ink tick for the bed\'s hours (was green + coral line).', 'Picked = forest check box (was a coral circle). Works = dot + word.',
         'All tips use one neutral chip (lettuce and artichoke chips were yellow and coral before, Q5).', 'Rail: season bar in gold, zone, days, sun and pH in Plex Mono; Why drawer is a ruled row.'],
        ['12 crops, same order, same picks (artichoke not picked).', 'Every fit line, fact and tip; the helpers sentence.', 'Season Apr 20 to Oct 15; zone 6b; 178 days; 9.6 to 10.4 hrs; pH 5.9.',
         'Why drawer text and sources.', '"9 crops and 4 helper plants fill your 8 beds..." and Lay out my beds.'],
        ['Each crop now lists plant count + beds (from Grow 03) and spacing (app catalog). Read-only, new on this screen.',
         '"Your 8 beds" room table added to the rail (Q8 drew it on Grow 03; this repeats it).', '"Add another crop from the catalog" becomes an Add a crop button that opens the Q6 drawer.',
         'The lede now names gold and ink instead of green and coral, to match the new bar.'],
        ['Sweet alyssum: storyboard says needs 6+ hrs, app catalog (crops.ts) says 4.', 'Artichoke has no catalog entry, spacing or drawing yet.',
         'Plant counts here follow Grow 03; HANDOFF already lists Grow 03 vs Build 06 count differences for M11.'])
    out['M8-C3-Build-compare'] = cmp('Pilot 3', 'Build summary and takeoff', ('R5-Build-options', 'Build 01 · Your build'), 900, ('M8-P3-Build-desktop', 'pilot 3, desktop'), 1330, 665,
        ['Dark teal becomes cream; the summary panel is a cream block with no shadow.', 'The four lines become a ledger: Part, Your pick, Size and amount, Price, Change.',
         'Prices, sizes and the $8,796 total in Plex Mono with tabular figures; a 2 px ink rule above the total only.', 'Est. tags kept on every estimate; a one-line legend explains Est., Verified and code values.'],
        ['Both questions with the same logic and notes (Balanced, + deer).', 'Bed, path, water and fence picks, their prices and Change.', 'Difficulty Hard, 53–74 hrs, 4 weekends, tools list.',
         '$8,796 Est.; This spring: All 8 beds / Start with 4; Each year after $265; See it built: exploded view.'],
        ['UX2 order shown as a tab row: 01 Summary, 02 Exploded view, 03 Steps, 04 Shopping list, 05 Sheets. New navigation; it only links the five existing Build screens.',
         'Soil gets its own row ($652, 14.5 cu yd); it was inside the bed line. Total unchanged.', 'Size and amount column (8 beds 4 × 8 ft, 186 ft emitter line, 104 ft + 4 ft gate, 20 posts), from the takeoff and Build 04b.',
         'Excellent fence spec list under the fence row (posts, footing, CT 42 in, cloth, pergola, gate, sheet numbers).', 'Both questions sit together at the top (per the Dec 6 call); on the phone the summary comes before the ledger.'],
        ['The Dec 7 batten and mid-rail raise the takeoff to about $9,092. Screens keep $8,796 until M11, so the batten is left out of the spec list here.'], H=1400)
    return out
