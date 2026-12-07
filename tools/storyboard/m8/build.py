from kit import *
SEQ = ['Summary', 'Exploded view', 'Steps', 'Shopping list', 'Sheets']
def seqnav(mob=False):
    items = ''
    for i, s in enumerate(SEQ):
        on = i == 0
        items += (f'<li style="flex: none"><a href="#" {"aria-current=\"step\" " if on else ""}style="display: flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 {14 if mob else 20}px 0 0; margin-right: {6 if mob else 16}px; text-decoration: none; '
                  f'border-bottom: 2px solid {T["forest"] if on else "transparent"}; {fr(14, T["ink"] if on else T["ink2"], 600 if on else 500, 1)}">'
                  f'<span style="{mono(11.5, T["forest"] if on else T["ink3"], "0")}">{i+1:02d}</span>{s}</a></li>')
    return (f'<nav aria-label="Build steps" style="border-bottom: 1px solid {T["rule"]}; padding: 0 {20 if mob else 56}px; {"overflow-x: auto; scrollbar-width: none" if mob else ""}">'
            f'<ol style="display: flex; margin: 0; padding: 0; list-style: none">{items}</ol></nav>')

def seg(var, n, mob=False):
    return (f'<div role="group" style="align-self: flex-start; display: inline-flex; flex-wrap: wrap; gap: 0; border: 1px solid {T["ink3"]}; border-radius: 999px; padding: 3px">'
            f'<sc-for list="{{{{ {var} }}}}" as="o" hint-placeholder-count="{n}"><button type="button" onClick="{{{{ o.pick }}}}" aria-pressed="{{{{ o.pressed }}}}" '
            f'style="min-height: 40px; padding: 0 {14 if mob else 16}px; border: 0; border-radius: 999px; background: {{{{ o.bg }}}}; color: {{{{ o.fg }}}}; {fr(13.5, weight=500, lh=1)}; cursor: pointer">{{{{ o.label }}}}</button></sc-for></div>')

def questions(mob=False):
    q = lambda label, var, n, notevar: (f'<div style="display: flex; flex-direction: column; gap: 10px; padding: 16px 0; border-top: 1px solid {T["rule"]}">'
                                        f'<span style="{fr(14.5, T["ink"], 600, 1.3)}">{label}</span>{seg(var, n, mob)}<span style="{fr(13, T["ink2"], 400, 1.45)}">{{{{ {notevar} }}}}</span></div>')
    return (f'<div style="display: {"flex" if mob else "grid"}; flex-direction: column; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); column-gap: 32px; border-bottom: 1px solid {T["rule"]}">'
            f'{q("What matters most to you?", "pri", 3, "priNote")}{q("What gets into gardens near you?", "crit", 4, "critNote")}</div>')

SPECS = [('Posts', '20 cedar 4×4 × 14 ft; gate posts in concrete', ''), ('Footing', '12 in hole, belled, 6 in gravel; 7 bags per post', ''),
         ('Frost depth', '42 in', 'CT code, Table R301.2'), ('Bays', 'Cattle panel in cedar frames, kickboard', ''),
         ('Critters', '24 in of ½ in hardware cloth all round, buried apron; deer wires to 8 ft', ''), ('Pergola', 'Doubled 2×8 beam, 2×4 rafter tails', ''),
         ('Gate', '4 ft, opens a full 90°; path at the gate 4 ft 6 in', ''), ('Sheets', 'F-100 · F-104 · F-201 · F-501 · F-901', '')]
def spec_block(mob=False):
    rows = ''.join(f'<div style="display: grid; grid-template-columns: {"96px" if mob else "96px"} minmax(0,1fr); gap: 12px; padding: 7px 0; border-top: 1px dotted {T["rule2"]}">'
                   f'<span style="{mono(10.5, T["ink2"], "0.08em", 500, True)}; padding-top: 2px">{k}</span><span style="{mono(12, T["ink"], "0")}; line-height: 1.5">{v}'
                   + (f' <span style="{fr(12, T["ink2"], 400, 1.4)}; font-style: italic">· {c}</span>' if c else '') + '</span></div>' for k, v, c in SPECS)
    return (f'<sc-if value="{{{{ excellent }}}}" hint-placeholder-val="{{{{ true }}}}"><div style="margin-top: {10 if mob else -4}px">'
            f'<span style="display: block; padding-bottom: 6px; {fr(12.5, T["ink2"], 600, 1.3)}">Excellent fence, as drawn on the sheets</span>'
            f'<div style="display: grid; grid-template-columns: {"minmax(0,1fr)" if mob else "repeat(2, minmax(0, 1fr))"}; column-gap: 28px; border-bottom: 1px dotted {T["rule2"]}">{rows}</div></div></sc-if>')

def ledger():
    th = lambda t, al='left', w='': f'<th scope="col" style="padding: 0 12px 8px 0; text-align: {al}; {mono(10.5, T["ink2"], "0.08em", 500, True)}{"; width: " + w if w else ""}">{t}</th>'
    row = (f'<sc-for list="{{{{ lines }}}}" as="L" hint-placeholder-count="5"><tr style="vertical-align: top">'
           f'<td style="padding: 14px 12px 14px 0; border-top: 1px solid {T["rule"]}; {mono(11, T["ink2"], "0.08em", 500, True)}">{{{{ L.part }}}}</td>'
           f'<td style="padding: 12px 12px 14px 0; border-top: 1px solid {T["rule"]}"><div style="display: flex; flex-direction: column; gap: 3px"><span style="{cas(18, T["ink"], 1.2, "0")}">{{{{ L.value }}}}</span>'
           f'<span style="{fr(13, T["ink2"], 400, 1.45)}">{{{{ L.desc }}}}</span></div></td>'
           f'<td style="padding: 14px 12px 14px 0; border-top: 1px solid {T["rule"]}; {mono(12.5, T["ink"], "0")}; line-height: 1.5">{{{{ L.qty }}}}</td>'
           f'<td style="padding: 13px 12px 14px 0; border-top: 1px solid {T["rule"]}; text-align: right; white-space: nowrap"><span style="{mono(14, T["ink"], "0")}">{{{{ L.price }}}}</span> {est()}</td>'
           f'<td style="padding: 6px 0 14px; border-top: 1px solid {T["rule"]}; text-align: right"><sc-if value="{{{{ L.change }}}}" hint-placeholder-val="{{{{ true }}}}"><button type="button" onClick="{{{{ L.next }}}}" style="min-height: 44px; padding: 0 4px; border: 0; background: transparent; {fr(13.5, T["forest"], 600, 1)}; text-decoration: underline; text-underline-offset: 3px; cursor: pointer">Change</button></sc-if></td></tr></sc-for>')
    specrow = (f'<sc-if value="{{{{ excellent }}}}" hint-placeholder-val="{{{{ true }}}}"><tr><td></td><td colspan="4" style="padding: 0 0 16px">{spec_block()}</td></tr></sc-if>')
    total = (f'<tr><td colspan="3" style="padding: 14px 12px 0 0; border-top: 2px solid {T["ink"]}; {fr(14, T["ink"], 600, 1.3)}">Estimated total, this spring</td>'
             f'<td style="padding: 12px 12px 0 0; border-top: 2px solid {T["ink"]}; text-align: right; white-space: nowrap"><span style="{mono(18, T["ink"], "0", 500)}">{{{{ total }}}}</span> {est()}</td><td style="border-top: 2px solid {T["ink"]}"></td></tr>')
    return (f'<section aria-label="Your build" style="display: flex; flex-direction: column; gap: 12px"><h2 style="margin: 0; {fr(15, T["ink"], 600, 1.3)}">Your build</h2>'
            f'<table style="width: 100%; border-collapse: collapse"><thead><tr>{th("Part", w="84px")}{th("Your pick")}{th("Size and amount", w="190px")}{th("Price", "right", "128px")}{th("", "right", "70px")}</tr></thead>'
            f'<tbody>{row}{specrow}{total}</tbody></table>{legend()}</section>')

def legend():
    return (f'<div style="display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; padding-top: 14px; {fr(12.5, T["ink2"], 400, 1.4)}">'
            f'<span style="display: inline-flex; align-items: center; gap: 8px">{est()} our estimate, typical 2026 CT prices</span>'
            f'<span style="display: inline-flex; align-items: center; gap: 8px">{verified()} a number you replaced: store price, soil test, taped size</span>'
            f'<span>Code values carry no tag; the code is named beside them.</span></div>')

def summary(mob=False):
    stat = lambda k, v, sub, e=False: (f'<div style="display: flex; flex-direction: column; gap: 4px"><span style="{fr(12.5, T["ink2"], 500, 1.2)}">{k}</span>'
                                       f'<span style="display: flex; align-items: center; gap: 8px"><span style="{cas(26, T["ink"], 1.1, "0") if not e else mono(18 if mob else 22, T["ink"], "-0.01em")}; white-space: nowrap">{v}</span>{est() if e else ""}</span><span style="{fr(12.5, T["ink2"], 400, 1.4)}">{sub}</span></div>')
    return (f'<aside style="display: flex; flex-direction: column; gap: 20px; padding: {24 if mob else 32}px; background: {T["cream"]}; border-radius: 8px">'
            f'<span style="{eyebrow()}">Build summary</span>'
            f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px">{stat("Difficulty", "Hard", "Beds easy; fence and pergola hard")}{stat("Time", "53–74 hrs", "About 4 weekends for two people", True)}</div>'
            f'<div style="display: flex; flex-direction: column; gap: 4px; padding-top: 16px; border-top: 1px solid {T["rule"]}"><span style="{fr(12.5, T["ink2"], 500, 1.2)}">Tools</span>'
            f'<span style="{fr(13.5, T["ink"], 400, 1.5)}">Drill/driver, circular and miter saws, post-hole digger or 12 in auger, wheelbarrow and hoe, levels, ladders, staple gun, wire tensioner</span></div>'
            f'<div style="display: flex; flex-direction: column; gap: 6px; padding-top: 16px; border-top: 1px solid {T["rule"]}"><span style="{fr(12.5, T["ink2"], 500, 1.2)}">Estimated total, this spring</span>'
            f'<span style="display: flex; align-items: center; gap: 10px"><span style="{mono(44 if not mob else 38, T["ink"], "-0.02em")}; line-height: 1">{{{{ total }}}}</span>{est()}</span>'
            f'<span style="{fr(12.5, T["ink2"], 400, 1.45)}">Typical 2026 CT prices. Your store prices replace these as you shop.</span></div>'
            f'<div style="display: flex; flex-direction: column; gap: 8px"><span style="{fr(14, T["ink"], 600, 1.3)}">This spring</span>{seg("spring", 2, mob)}</div>'
            f'<div style="border-top: 1px solid {T["rule"]}; border-bottom: 1px solid {T["rule"]}"><button type="button" onClick="{{{{ toggleYear }}}}" aria-expanded="{{{{ yearOpen }}}}" style="display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 44px; padding: 0; border: 0; background: transparent; cursor: pointer; {fr(13.5, T["forest"], 600, 1.2)}">'
            f'<span>Each year after · <span style="{mono(13, T["forest"], "0")}">$265</span></span><span style="{mono(16, T["forest"], "0")}">{{{{ yearSign }}}}</span></button>'
            f'<sc-if value="{{{{ yearShown }}}}" hint-placeholder-val="{{{{ false }}}}"><p style="margin: 0 0 12px; {fr(13, T["ink2"], 400, 1.5)}">Compost top-up $90, seeds and plants $50, water for drip $40, mulch for paths $60, repairs $25. Total about $265 a year.</p></sc-if></div>'
            + ('' if mob else f'<div>{btn_primary("See it built: exploded view")}</div>') + '</aside>')

SCRIPT = '''class Component extends DCLogic {
state = { bed: 1, path: 0, water: 0, fence: 3, crit: 2, pri: 1, spring: 0, year: false };
renderVals() {
  const s = this.state;
  const BEDS = [
    { value: 'Wood bed · Good', desc: 'One course, 9 1/4 in tall, bare cedar.', qty: '8 beds · 4 × 8 ft', p: 1168 },
    { value: 'Wood bed · Better', desc: 'Two courses, 18 1/2 in tall, lined.', qty: '8 beds · 4 × 8 ft · 18 1/2 in', p: 2348 },
    { value: 'Wood bed · Best', desc: 'Two courses with a seat cap, lined, stained outside.', qty: '8 beds · 4 × 8 ft', p: 3168 },
    { value: 'Stock tank', desc: 'Galvanized 2 × 8 ft tanks, 24 in deep; no carpentry (B-104).', qty: '8 tanks · 2 × 8 ft', p: 2336 },
    { value: 'In the ground', desc: 'Rows in amended soil; no frames to build.', qty: '8 rows', p: 0 }];
  const SOIL = [{ value: 'Topsoil + compost', desc: 'About half the Better amount.', qty: 'about 7 cu yd', p: 652 },
    { value: 'Topsoil + compost', desc: '2/3 topsoil, 1/3 compost, delivered.', qty: '14.5 cu yd', p: 652 },
    { value: 'Topsoil + compost', desc: '2/3 topsoil, 1/3 compost, delivered.', qty: '14.5 cu yd', p: 652 },
    { value: 'Tank mix', desc: 'Half soilless mix, half compost.', qty: '14.5 cu yd', p: 652 },
    { value: '—', desc: 'Amend the rows in place.', qty: '—', p: 0 }];
  const PATHS = [
    { value: 'Wood chips', desc: 'Free from tree services; top up yearly.', p: 0, show: '$0–105' },
    { value: 'Pea gravel', desc: 'Stays put and drains; 3 in deep over fabric.', p: 380 },
    { value: 'Cardboard + chips', desc: 'Smothers the grass first, then chips on top.', p: 0 },
    { value: 'Keep the grass', desc: 'Mow between the beds.', p: 0 }];
  const WATER = [
    { value: 'Drip + timer', desc: 'Emitter lines under the mulch, on a hose timer.', qty: '8 beds · 186 ft emitter line', p: 278 },
    { value: 'Soaker hoses', desc: 'One hose per bed, on the same timer or by hand.', qty: '8 hoses', p: 60 },
    { value: 'By hand', desc: 'Watering can or hose, about 1 in a week.', qty: '—', p: 0 }];
  const FENCE = [
    { value: 'Good · rabbits', desc: '2 ft hardware cloth with a buried apron, on T-posts.', p: 383 },
    { value: 'Better · + raccoons', desc: '4 ft mesh with a floppy top and a 24 in apron.', p: 774 },
    { value: 'Best · + deer', desc: '8 ft deer fence on wood posts, apron and cloth at the base.', p: 1361 },
    { value: 'Excellent · with pergola', desc: 'Cedar-framed panels, buried apron, deer wires to 8 ft.', p: 5518 }];
  const money = (n) => '$' + n.toLocaleString('en-US');
  const b = BEDS[s.bed], so = SOIL[s.bed], pa = PATHS[s.path], w = WATER[s.water], f = FENCE[s.fence];
  const step = (k, n) => () => this.setState({ [k]: (s[k] + 1) % n });
  const CRIT = [['Rabbits', 0], ['+ raccoons', 1], ['+ deer', 2], ['Not sure', 0]];
  const LEVEL = ['Good', 'Better', 'Best'];
  const pickLevel = CRIT[s.crit][1];
  const critNote = s.fence === 3 ? (LEVEL[pickLevel] + ' fits that answer (' + money(FENCE[pickLevel].p) + '). You took the upgrade: Excellent, cedar frames with a pergola beam.')
    : (s.fence === pickLevel ? LEVEL[pickLevel] + ' fits that answer.' : 'Your answer points to ' + LEVEL[pickLevel] + '; you picked ' + LEVEL[s.fence] + '.');
  const PRI = [['Lowest cost', 0, 0, 2], ['Balanced', 1, 0, 0], ['Built to last', 2, 1, 0]];
  const P = PRI[s.pri];
  const same = s.bed === P[1] && s.path === P[2] && s.water === P[3];
  const sets = BEDS[P[1]].value.replace('Wood bed · ', '') + ' beds, ' + PATHS[P[2]].value.toLowerCase() + ' and ' + ['drip', 'soaker hoses', 'hand watering'][P[3]];
  const priNote = same ? P[0] + ' fills in ' + sets + '. Your critter answer sets the fence.' : 'You changed a line. ' + P[0] + ' would fill in ' + sets + '.';
  const opt = (sel) => (label, i, fn) => ({ label: label, pressed: sel === i ? 'true' : 'false', bg: sel === i ? '#1F4A36' : 'transparent', fg: sel === i ? '#FAF7F0' : '#17251F', pick: fn });
  return {
    pri: PRI.map((p, i) => opt(s.pri)(p[0], i, () => this.setState({ pri: i, bed: p[1], path: p[2], water: p[3] }))),
    crit: CRIT.map((c, i) => opt(s.crit)(c[0], i, () => this.setState({ crit: i, fence: c[1] }))),
    spring: ['All 8 beds', 'Start with 4'].map((l, i) => opt(s.spring)(l, i, () => this.setState({ spring: i }))),
    priNote: priNote, critNote: critNote,
    lines: [
      { part: 'Beds', value: b.value, desc: b.desc, qty: b.qty, price: money(b.p), fence: false, change: true, next: step('bed', BEDS.length) },
      { part: 'Soil', value: so.value, desc: so.desc, qty: so.qty, price: money(so.p), fence: false, change: false, next: null },
      { part: 'Paths', value: pa.value, desc: pa.desc, qty: '3 ft wide, set on Site 04', price: pa.show || money(pa.p), fence: false, change: true, next: step('path', PATHS.length) },
      { part: 'Water', value: w.value, desc: w.desc, qty: w.qty, price: money(w.p), fence: false, change: true, next: step('water', WATER.length) },
      { part: 'Fence', value: f.value, desc: f.desc, qty: '104 ft + 4 ft gate · 20 posts', price: money(f.p), fence: true, change: true, next: step('fence', FENCE.length) }],
    excellent: s.fence === 3,
    total: money(b.p + so.p + pa.p + w.p + f.p),
    yearOpen: s.year ? 'true' : 'false', yearShown: s.year, yearSign: s.year ? '−' : '+', toggleYear: () => this.setState({ year: !s.year })
  };
}
}'''

TITLE = lambda size: f'<h1 style="margin: 0; {cas(size, T["ink"], 1.08, "-0.015em")}">Eight cedar beds behind a <em style="font-style: italic; color: {T["terraink"]}">deer-proof fence</em>, watered by drip.</h1>'
LEDE = 'Your two answers fill in every line. Change swaps any one of them, with pictures and prices.'

def build_desktop():
    main = (f'<div style="display: flex; flex-direction: column; gap: 24px; min-width: 0"><div style="display: flex; flex-direction: column; gap: 12px">{TITLE(42)}<p style="margin: 0; {fr(16, T["ink2"])}">{LEDE}</p></div>'
            f'{questions()}{ledger()}</div>')
    body = (f'<div style="width: 1440px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}">{appheader("Build", 6, "Build preview")}{seqnav()}'
            f'<div style="display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: 48px; padding: 40px 56px 64px; align-items: start">{main}{summary()}</div></div>')
    return doc('M8 pilot 3: Build summary and takeoff, desktop', 1440, 1330, body, script=SCRIPT)

def build_mobile():
    rows = (f'<sc-for list="{{{{ lines }}}}" as="L" hint-placeholder-count="5"><div style="display: flex; flex-direction: column; gap: 4px; padding: 14px 0; border-top: 1px solid {T["rule"]}">'
            f'<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 8px"><span style="{mono(10.5, T["ink2"], "0.08em", 500, True)}">{{{{ L.part }}}}</span>'
            f'<span style="white-space: nowrap"><span style="{mono(14, T["ink"], "0")}">{{{{ L.price }}}}</span> {est()}</span></div>'
            f'<span style="{cas(18, T["ink"], 1.2, "0")}">{{{{ L.value }}}}</span><span style="{fr(13, T["ink2"], 400, 1.45)}">{{{{ L.desc }}}}</span><span style="{mono(11.5, T["ink"], "0")}">{{{{ L.qty }}}}</span>'
            f'<sc-if value="{{{{ L.fence }}}}" hint-placeholder-val="{{{{ false }}}}">{spec_block(True)}</sc-if>'
            f'<sc-if value="{{{{ L.change }}}}" hint-placeholder-val="{{{{ true }}}}"><div><button type="button" onClick="{{{{ L.next }}}}" style="min-height: 44px; padding: 0; border: 0; background: transparent; {fr(13.5, T["forest"], 600, 1)}; text-decoration: underline; text-underline-offset: 3px; cursor: pointer">Change</button></div></sc-if></div></sc-for>')
    total = (f'<div style="display: flex; justify-content: space-between; align-items: baseline; padding-top: 12px; border-top: 2px solid {T["ink"]}"><span style="{fr(14, T["ink"], 600, 1.3)}">Estimated total</span>'
             f'<span style="white-space: nowrap"><span style="{mono(18, T["ink"], "0", 500)}">{{{{ total }}}}</span> {est()}</span></div>')
    body = (f'<div style="width: 390px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}">{mobheader(6, "Build preview")}{seqnav(True)}'
            f'<div style="display: flex; flex-direction: column; gap: 20px; padding: 24px 20px 0">{TITLE(28)}<p style="margin: 0; {fr(15, T["ink2"])}">{LEDE}</p>'
            f'{questions(True)}{summary(True)}<section aria-label="Your build"><h2 style="margin: 0 0 6px; {fr(15, T["ink"], 600, 1.3)}">Your build</h2>{rows}{total}{legend()}</section></div>'
            f'<div style="position: sticky; bottom: 0; margin-top: 24px; padding: 12px 20px 20px; background: {T["paper"]}; border-top: 1px solid {T["rule"]}">{btn_primary("See it built: exploded view", full=True)}</div></div>')
    return doc('M8 pilot 3: Build summary and takeoff, phone', 390, 2780, body, script=SCRIPT)
