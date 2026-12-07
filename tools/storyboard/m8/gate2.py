# M8 Gate 2 (Jason approved Gate 1 + R1, 2026-12-07 02:57Z): the approved look on the remaining boards.
# New frames only (G2-*), beside the M7 originals; data and copy come from the originals.
import re, colorsys, json
from kit import *
YARD = 'bf95079adcaed7c1a6f644d4ad9df356'
ORIG = '/home/user/m8/orig/project/'
P = T['paper']

def tag(t, c=None):  # quiet mono label
    return f'<span style="{mono(10.5, c or T["ink2"], "0.08em", 500, True)}">{t}</span>'

def header(current, step=None, label=None, extra=''):
    navs = ''
    for n in ['Site', 'Grow', 'Build', 'My gardens']:
        on = n == current
        navs += (f'<a href="#" {"aria-current=\"page\" " if on else ""}style="display: flex; align-items: center; height: 64px; box-sizing: border-box; border-bottom: 2px solid {T["forest"] if on else "transparent"}; '
                 f'text-decoration: none; {fr(14, T["ink"] if on else T["ink2"], 600 if on else 500, 1)}">{n}</a>')
    right = ''
    if step:
        segs = ''.join(f'<span style="width: 20px; height: 3px; border-radius: 2px; background: {T["forest"] if i < step-1 else (T["terra"] if i == step-1 else T["rule"])}"></span>' for i in range(7))
        right = (f'<div style="display: flex; flex-direction: column; align-items: flex-end; gap: 7px"><span style="{mono(11, T["ink2"], "0.08em", 500, True)}">{label}</span>'
                 f'<span aria-hidden="true" style="display: flex; gap: 4px">{segs}</span></div>')
    return (f'<header style="position: relative; z-index: 5; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; height: 64px; padding: 0 56px; border-bottom: 1px solid {T["rule"]}; background: {P}">'
            f'<div>{wordmark()}</div><nav aria-label="Main" style="display: flex; gap: 32px">{navs}</nav><div style="display: flex; justify-content: flex-end; align-items: center; gap: 20px">{extra}{right}</div></header>')

def savechip(text='Saved · just now'):
    return (f'<span style="display: inline-flex; align-items: center; gap: 6px; {fr(12.5, T["forest"], 500, 1)}"><span aria-hidden="true" style="display: flex">{CHECK.replace("14", "12")}</span>{text}</span>'
            f'<button type="button" style="min-height: 32px; padding: 0 12px; border-radius: 999px; border: 1px solid {T["ink3"]}; background: transparent; {fr(12.5, T["ink"], 500, 1)}; cursor: pointer">Finish later</button>')

def drawer(label, body, open_=False):
    sign = '−' if open_ else '+'
    inner = f'<p style="margin: 0 0 14px; {fr(13, T["ink2"], 400, 1.55)}">{body}</p>' if open_ else ''
    return (f'<div style="border-top: 1px solid {T["rule"]}; border-bottom: 1px solid {T["rule"]}"><div style="display: flex; justify-content: space-between; align-items: center; min-height: 44px; {fr(13.5, T["forest"], 600, 1.2)}">'
            f'<span>{label}</span><span style="{mono(15, T["forest"], "0")}">{sign}</span></div>{inner}</div>')

def segs(options, on=0, small=False):
    h = 34 if small else 40
    return (f'<div role="group" style="align-self: flex-start; display: inline-flex; border: 1px solid {T["ink3"]}; border-radius: 999px; padding: 3px">'
            + ''.join(f'<span aria-pressed="{"true" if i == on else "false"}" style="display: inline-flex; align-items: center; min-height: {h}px; padding: 0 {12 if small else 15}px; border-radius: 999px; '
                      f'background: {T["forest"] if i == on else "transparent"}; color: {P if i == on else T["ink"]}; {fr(13, weight=500, lh=1)}; white-space: nowrap">{o}</span>' for i, o in enumerate(options)) + '</div>')

def stat(k, v, unit='', e=False, size=26):
    return (f'<div style="display: flex; flex-direction: column; gap: 4px"><span style="{fr(12.5, T["ink2"], 500, 1.2)}">{k}</span>'
            f'<span style="display: flex; align-items: baseline; gap: 6px"><span style="{mono(size, T["ink"], "-0.01em")}">{v}</span><span style="{mono(11, T["ink2"], "0.06em", 500, True)}">{unit}</span>{est() if e else ""}</span></div>')

def storynote(title, body, w=300):
    return (f'<aside style="width: {w}px; box-sizing: border-box; padding: 16px 18px; background: {T["sunpale"]}; border-left: 3px solid {T["sun"]}; display: flex; flex-direction: column; gap: 8px">'
            f'{tag("Storyboard note · " + title if title else "Storyboard note", T["sundeep"])}<div style="{fr(12.5, T["ink"], 400, 1.5)}">{body}</div></aside>')

def maptag(text, x, y, strong=False):
    return (f'<div style="position: absolute; left: {x}px; top: {y}px; display: inline-flex; align-items: baseline; gap: 6px; padding: 5px 10px; border-radius: 4px; '
            f'background: {T["ink"] if strong else "rgba(250,247,240,0.94)"}; color: {P if strong else T["ink"]}; {fr(12.5, weight=500, lh=1.2)}; white-space: nowrap">{text}</div>')

def mapbg(extra_svg='', dim=0.0):
    return (f'<div style="position: absolute; inset: 0; background-image: url(/_blob/{YARD}); background-size: cover; background-position: center"></div>'
            + (f'<div style="position: absolute; inset: 0; background: rgba(16,36,29,{dim})"></div>' if dim else '') + extra_svg)

def spotbox(x=905, y=195, w=140, h=90, color='#FAF7F0'):
    return (f'<svg width="1440" height="900" viewBox="0 0 1440 900" style="position: absolute; left: 0; top: 0" aria-hidden="true">'
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="3" fill="none" stroke="{color}" stroke-width="2" stroke-dasharray="7 5"></rect></svg>')

def mapframe(title, header_html, panel, overlays='', panel_w=460, h=900, script=None, below=''):
    body = (f'<div style="position: relative; width: 1440px; height: {h}px; overflow: hidden; background: {T["night"]}; font-family: {FR}; color: {T["ink"]}">'
            f'<div style="position: absolute; left: 0; right: 0; top: 0; height: 900px">{overlays}</div>'
            f'<div style="position: absolute; left: 0; right: 0; top: 0">{header_html}</div>'
            f'<section style="position: absolute; left: 0; top: 64px; bottom: 0; width: {panel_w}px; box-sizing: border-box; padding: 32px 36px 28px 56px; background: {P}; border-right: 1px solid {T["rule"]}; '
            f'display: flex; flex-direction: column; gap: 18px; overflow: hidden">{panel}</section>{below}</div>')
    return doc(title, 1440, h, body, script=script)

# ---------- heat map, recoloured from the M7 render (same pixels, sun ramp) ----------
RAMP = [(0, (0x1F, 0x3A, 0x45)), (0.35, (0x4E, 0x7A, 0x6E)), (0.62, (0xB8, 0xB0, 0x5A)), (0.8, (0xE2, 0xA2, 0x3B)), (1, (0xF6, 0xD3, 0x8A))]
def ramp(t):
    t = max(0, min(1, t))
    for (a, ca), (b, cb) in zip(RAMP, RAMP[1:]):
        if t <= b:
            u = (t - a) / (b - a); return '#%02x%02x%02x' % tuple(round(ca[k] + (cb[k] - ca[k]) * u) for k in range(3))
def old_t(hexc):
    r, g, b = (int(hexc[i:i+2], 16) / 255 for i in (1, 3, 5))
    h, l, s = colorsys.rgb_to_hls(r, g, b); h *= 360
    if h > 300: h -= 360
    return (235 - h) / 220   # blue 235 (low) → orange 15 (high)
def heatmap(opacity=0.58):
    s = open(ORIG + 'R5-Sun-hours.dc.html').read()
    i = s.find('<svg'); j = s.find('</svg>', i) + 6
    svg = s[i:j]
    svg = re.sub(r'fill="(#[0-9a-fA-F]{6})"', lambda m: f'fill="{ramp(old_t(m.group(1)))}"', svg)
    return svg.replace('opacity: 0.62', f'opacity: {opacity}; mix-blend-mode: normal')

def legend():
    stops = ', '.join(f'{ramp(t)} {t*100:.0f}%' for t in (0, 0.2, 0.4, 0.6, 0.8, 1))
    return (f'<div style="display: flex; flex-direction: column; gap: 6px"><div aria-hidden="true" style="height: 8px; border-radius: 4px; background: linear-gradient(90deg, {stops})"></div>'
            f'<div style="display: flex; justify-content: space-between; {mono(10.5, T["ink2"], "0.02em")}">' + ''.join(f'<span>{v}</span>' for v in ['0', '3', '6', '9', '12', '15 hrs']) + '</div></div>')

# ---------- Site 06 · Hours of sun ----------
SUN_WHY = ('The whole day is added up for every square foot at plant height, averaged from last frost to first frost; Spring, Summer and Fall show the shorter windows. '
           'Dark bands are the shade on the north side of each house. Spot A sits clear of yours, so in June it gets sun from just after sunrise until evening, about 14.4 of the 15.3 daylight hours. '
           'Shadows come from roof and tree heights measured by USGS lidar.')
def site06():
    panel = (f'{tag("Step 2 of 7 · Sun · Hours of sun")}{segs(["Hours", "Play the day"], 0, True)}'
             f'<h1 style="margin: 0; {cas(34, T["ink"], 1.08, "-0.015em")}">Hours of direct sun on each square foot, <em style="color: {T["terraink"]}">growing season</em>.</h1>'
             f'<p style="margin: 0; {fr(15, T["ink2"])}">Every square foot, from last frost to first frost.</p>'
             f'{segs(["Growing season", "Spring", "Summer", "Fall"], 0)}{legend()}'
             f'<div style="display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: 14px; padding-top: 16px; border-top: 1px solid {T["rule"]}">'
             f'{stat("Spot A, season", "11.4", "hrs", size=30)}{stat("Spring", "9.9", "hrs", size=20)}{stat("Summer", "14.4", "hrs", size=20)}</div>'
             f'<div style="display: flex; gap: 6px; align-items: center; {fr(12, T["ink3"], 400, 1.3)}">{est()} Estimates from lidar and the sun\'s path, not a measurement.</div>'
             f'{drawer("How we figure the hours", SUN_WHY, True)}'
             f'<div style="margin-top: auto">{btn_primary("Compare spots A, B and C")}</div>')
    over = mapbg() + heatmap() + spotbox() + maptag(f'<span style="{mono(15, T["ink"], "-0.01em")}">11.4</span> hrs · spot A', 1059, 222)
    over += (f'<div style="position: absolute; right: 28px; bottom: 24px; display: flex; gap: 8px; align-items: center; padding: 6px 10px; background: rgba(250,247,240,0.94); border-radius: 4px; {mono(10.5, T["ink2"], "0.06em")}">N ↑ · 0—20 FT</div>')
    return mapframe('M8 G2 · Site 06 · Hours of sun', header('Site', 2, 'Step 2 of 7 · Sun'), panel, over)

def site06b():
    glow = ('<svg width="1440" height="900" viewBox="0 0 1440 900" style="position: absolute; left: 0; top: 0" aria-hidden="true"><defs><filter id="g2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"></feGaussianBlur></filter></defs>'
            '<rect width="1440" height="900" fill="rgba(16,36,29,0.30)"></rect><ellipse cx="975" cy="240" rx="190" ry="130" fill="rgba(240,182,80,0.58)" filter="url(#g2)"></ellipse>'
            '<ellipse cx="940" cy="510" rx="120" ry="90" fill="rgba(240,190,110,0.42)" filter="url(#g2)"></ellipse><ellipse cx="872" cy="365" rx="40" ry="80" fill="rgba(31,58,69,0.45)" filter="url(#g2)"></ellipse></svg>')
    over = mapbg(glow) + spotbox() + maptag('Back yard · <b style="font-family: ' + MONO + '; font-weight: 500">11.4 hrs</b>', 935, 160, True) + maptag('Front lawn · 11.5 hrs', 985, 500) + maptag('Side strip · 3.6 hrs', 700, 360)
    over += (f'<div style="position: absolute; right: 28px; bottom: 24px; display: flex; gap: 10px; align-items: center">{segs(["Photo", "Sun hours", "Slope", "Lot lines"], 1, True).replace("align-self: flex-start;", "background: rgba(250,247,240,0.94);")}'
             f'<span style="padding: 8px 10px; background: rgba(250,247,240,0.94); border-radius: 4px; {mono(10.5, T["ink2"], "0.06em")}">N ↑ · 0—20 FT</span></div>')
    panel = (f'{tag("Step 2 of 7 · Sun · Save (free)")}'
             f'<h1 style="margin: 0; {cas(32, T["ink"], 1.1, "-0.015em")}">Your back yard gets <em style="color: {T["terraink"]}">11.4 hours</em> of sun a day across the growing season, enough for tomatoes and peppers.</h1>'
             f'<div style="display: flex; flex-direction: column; gap: 8px; padding: 16px 0; border-top: 1px solid {T["rule"]}; border-bottom: 1px solid {T["rule"]}">{tag("Best spot")}'
             f'<span style="{cas(20, T["ink"], 1.2, "0")}">Back yard, 11.4 hours a day</span>'
             f'<p style="margin: 0; {fr(13.5, T["ink2"], 400, 1.5)}">Room for eight 4×8 beds, and tomatoes, peppers and squash all get the 6+ hours they need. The front lawn gets a little more sun (11.5), but it\'s on show and 90 ft from water.</p></div>'
             f'<div style="margin-top: auto; display: flex; flex-direction: column; gap: 10px">{btn_primary("Fit beds here", full=True)}{btn_secondary("Save my yard, free").replace("display: inline-flex", "display: flex; width: 100%")}'
             f'<p style="margin: 0; {fr(12, T["ink3"], 400, 1.45)}">Saving emails your one-page sun report. Email link or Google, no card. Your sun card is in the share menu after you save.</p></div>')
    return mapframe('M8 G2 · Site 06b · After the sun map', header('Site', 2, 'Step 2 of 7 · Sun'), panel, over)

# ---------- Saved progress ----------
def save01():
    rows = [('Address', '48 Sample Lane, Meriden, CT', False), ('Best spot', 'Back yard, 48 × 32 ft lawn', False), ('Sun map', '11.4 hrs a day, growing season', True), ('Where you stopped', 'Step 2 of 7, Sun', False)]
    lst = ''.join(f'<div style="display: grid; grid-template-columns: 20px 150px 1fr; gap: 10px; align-items: center; padding: 9px 0; border-top: 1px solid {T["rule"]}">'
                  f'<span style="color: {T["forest"]}; display: flex">{CHECK}</span><span style="{fr(13, T["ink2"], 400, 1.3)}">{k}</span><span style="display: flex; gap: 8px; align-items: center; {fr(13.5, T["ink"], 500, 1.3)}">{v}{est() if e else ""}</span></div>' for k, v, e in rows)
    dialog = (f'<div role="dialog" aria-label="Save my yard" style="position: absolute; left: 470px; top: 88px; width: 520px; box-sizing: border-box; padding: 24px 32px; background: {P}; border-radius: 8px; display: flex; flex-direction: column; gap: 12px">'
              f'{tag("Step 2 of 7 · Sun · Save (free)")}<h1 style="margin: 0; {cas(27, T["ink"], 1.12, "-0.01em")}">Save your yard now and <em style="color: {T["terraink"]}">come back for the beds</em> another night.</h1>'
              f'<p style="margin: 0; {fr(14, T["ink2"])}">Free, and no card. Your one-page sun report comes by email.</p>'
              f'<div>{tag("What we save today")}<div style="margin-top: 6px; border-bottom: 1px solid {T["rule"]}">{lst}</div>'
              f'<p style="margin: 8px 0 0; {fr(12.5, T["ink3"], 400, 1.45)}">Still ahead: Beds, Plants, Layout and Build preview. Step 7 only confirms the plan, because it\'s already saved.</p></div>'
              f'<button type="button" style="display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 46px; border-radius: 999px; border: 1px solid {T["ink3"]}; background: {P}; {fr(14, T["ink"], 500, 1)}">'
              f'<span style="{fr(15, T["ink"], 700, 1)}">G</span>Continue with Google</button>'
              f'<div style="display: flex; flex-direction: column; gap: 6px"><span style="{fr(12.5, T["ink2"], 500, 1.2)}">Or use your email</span><div style="display: flex; gap: 8px">'
              f'<span style="flex: 1; display: flex; align-items: center; min-height: 46px; padding: 0 16px; border: 1px solid {T["ink3"]}; border-radius: 999px; {fr(14, T["ink3"], 400, 1)}">you@example.com</span>{btn_primary("Send me a link")}</div></div>'
              f'<p style="margin: 0; {fr(12.5, T["ink2"], 400, 1.45)}">After this, every change saves as you go. Next time you sign in, the planner opens at the step you stopped on.</p>{drawer("What we keep, and who sees it", "")}</div>')
    note = f'<div style="position: absolute; right: 40px; top: 120px">{storynote("", "Opened by <b>Save my yard, free</b> on Site 06b, or by <b>Finish later</b> in the header at steps 1 and 2.<br><br>Until this point the plan lives only in this browser (Flow 02). Saving moves it to the account, so it opens on any computer or phone.<br><br>Same sign-in as step 7: Google or an email link (Supabase). No password.")}</div>'
    body = (f'<div style="position: relative; width: 1440px; height: 900px; overflow: hidden; font-family: {FR}; color: {T["ink"]}">{mapbg(dim=0.55)}'
            f'<div style="position: absolute; left: 0; right: 0; top: 0">{header("Site", 2, "Step 2 of 7 · Sun", savechip("Not saved yet").replace(CHECK.replace("14", "12"), "○"))}</div>{dialog}{note}</div>')
    return doc('M8 G2 · Saved progress 01 · Save my yard', 1440, 900, body)

def save02():
    crops = [('Tomato', 'bed 1 gets 10.1 hrs'), ('Pepper', 'bed 5 gets 9.8 hrs'), ('Basil', 'bed 5 gets 9.8 hrs'), ('Strawberry', 'bed 8 gets 9.7 hrs'), ('Cucumber', 'bed 3 gets 10.4 hrs')]
    lst = ''.join(f'<div style="display: flex; justify-content: space-between; align-items: center; padding: 12px 0; border-top: 1px solid {T["rule"]}"><span style="{cas(19, T["ink"], 1.2, "0")}">{n}</span>{works(f)}</div>' for n, f in crops)
    main = (f'<div style="display: flex; flex-direction: column; gap: 14px; width: 620px">{tag("Step 4 of 7 · Plants")}'
            f'<h1 style="margin: 0; {cas(40, T["ink"], 1.08, "-0.015em")}"><em style="color: {T["terraink"]}">Nine crops</em> that fit your sun and frost dates.</h1>'
            f'<p style="margin: 0; {fr(14, T["ink3"])}">Same screen as Grow 02, shown here for the save chip.</p><div style="border-bottom: 1px solid {T["rule"]}">{lst}</div>'
            f'<span style="{fr(13.5, T["forest"], 600, 1.3)}">+ 4 more crops</span><div style="margin-top: 12px">{btn_primary("Lay out my beds")}</div></div>')
    pop = (f'<div role="dialog" aria-label="Finish later" style="position: absolute; right: 56px; top: 76px; width: 380px; box-sizing: border-box; padding: 22px 24px; background: {P}; border: 1px solid {T["rule2"]}; border-radius: 8px; display: flex; flex-direction: column; gap: 12px">'
           f'{tag("Finish later")}<span style="{cas(22, T["ink"], 1.2, "0")}">Saved at step 4, Plants.</span>'
           f'<p style="margin: 0; {fr(13.5, T["ink2"], 400, 1.5)}">Close the tab whenever you like. Next time you sign in, the planner opens right here with your nine crops picked.</p>'
           f'<div style="display: flex; gap: 8px; flex-wrap: wrap">{btn_primary("Keep going", arrow=False)}{btn_secondary("Email me a link to this step")}</div></div>')
    states = [('Saved · just now', 'Shows a few seconds after each change. Every answer, tick and bed move is kept.', CHECK.replace("14", "12")), ('Saving…', 'While a change is on its way. Nothing to press.', '○'),
              ('Offline · kept on this device', 'No connection. Changes wait in this browser and go up when you\'re back online.', '◌')]
    st = ''.join(f'<div style="display: flex; flex-direction: column; gap: 4px; padding: 10px 0; border-top: 1px solid rgba(138,90,16,0.25)"><span style="display: inline-flex; gap: 6px; align-items: center; {fr(12.5, T["forest"], 600, 1)}">{i}{n}</span><span>{d}</span></div>' for n, d, i in states)
    note = f'<div style="position: absolute; right: 56px; bottom: 40px">{storynote("The save chip, three states", st + "<p style=\"margin: 8px 0 0\">Before the first save (steps 1 and 2), the chip reads \"Not saved yet\" and Finish later opens Save my yard (Saved progress 01).</p>", 380)}</div>'
    body = (f'<div style="position: relative; width: 1440px; height: 900px; overflow: hidden; background: {P}; font-family: {FR}; color: {T["ink"]}">{header("Grow", 4, "Step 4 of 7 · Plants", savechip())}'
            f'<div style="padding: 40px 56px">{main}</div>{pop}{note}</div>')
    return doc('M8 G2 · Saved progress 02 · Saves as you go', 1440, 900, body)

def save03():
    steps = [('1', 'Address', '48 Sample Lane, Meriden, CT', 'done', False), ('2', 'Sun', 'Back yard, 11.4 hrs a day', 'done', True), ('3', 'Beds', '8 beds, 4 × 8 ft, 3 ft paths', 'done', False),
             ('4', 'Plants', '9 crops, each one Works in its bed', 'done', False), ('5', 'Layout', 'Started, not confirmed yet · you stopped here', 'here', False), ('6', 'Build preview', 'Not started', 'todo', False), ('7', 'Save', 'Already saved', 'done', False)]
    def r(n, k, v, s, e):
        mark_ = {'done': f'<span style="color: {T["forest"]}; display: flex">{CHECK}</span>', 'here': f'<span style="display: inline-flex; width: 14px; height: 14px; border-radius: 7px; background: {T["terra"]}"></span>', 'todo': f'<span style="display: inline-flex; width: 12px; height: 12px; border-radius: 6px; border: 1.5px solid {T["ink3"]}"></span>'}[s]
        bg = f'background: {T["sunpale"]};' if s == 'here' else ''
        link = f'<a href="#" style="{fr(13, T["forest"], 600, 1)}">Open</a>' if s == 'done' and n != '7' else ''
        return (f'<div style="display: grid; grid-template-columns: 28px 30px 140px 1fr auto; align-items: center; gap: 8px; min-height: 48px; padding: 0 12px; border-top: 1px solid {T["rule"]}; {bg}">'
                f'{mark_}<span style="{mono(12.5, T["ink2"])}">{n}</span><span style="{fr(14, T["ink"], 600 if s == "here" else 500, 1.2)}">{k}</span><span style="display: flex; gap: 8px; align-items: center; {fr(13.5, T["ink2"], 400, 1.3)}">{v}{est() if e else ""}</span>{link}</div>')
    lst = ''.join(r(*x) for x in steps)
    main = (f'<div style="display: flex; flex-direction: column; gap: 18px">{tag("Site profile · Welcome back · Saved Dec 6, 9:40 PM")}'
            f'<h1 style="margin: 0; {cas(40, T["ink"], 1.08, "-0.015em")}">You stopped at step 5, <em style="color: {T["terraink"]}">Layout</em>. Your yard, sun map, beds and nine crops are all here.</h1>'
            f'<div style="border-bottom: 1px solid {T["rule"]}">{lst}</div>'
            f'<div style="display: flex; align-items: center; gap: 20px">{btn_primary("Pick up where you left off: 5 · Layout")}<a href="#" style="{fr(13.5, T["forest"], 600, 1.3)}">Something changed in the yard? Redo the sun map</a></div></div>')
    beds = ''.join(f'<rect x="{1040 + (i % 4) * 34}" y="{560 + (i // 4) * 104}" width="18" height="40" fill="rgba(250,247,240,0.2)" stroke="#FAF7F0" stroke-width="1.5"></rect>' for i in range(8))
    side = (f'<div style="display: flex; flex-direction: column; gap: 0; border: 1px solid {T["rule"]}; border-radius: 8px; overflow: hidden">'
            f'<div style="position: relative; height: 300px; background-image: url(/_blob/{YARD}); background-size: 1440px 900px; background-position: -830px -150px">'
            f'<div style="position: absolute; left: 75px; top: 45px; width: 140px; height: 90px; box-sizing: border-box; border: 2px dashed #FAF7F0; border-radius: 3px"></div>'
            f'<span style="position: absolute; left: 14px; top: 14px; padding: 4px 8px; background: rgba(250,247,240,0.94); border-radius: 4px; {fr(12, T["ink"], 500, 1)}">Spot A · 30 × 24 ft garden</span></div>'
            f'<div style="display: flex; flex-direction: column; gap: 10px; padding: 18px 20px; background: {T["cream"]}">{tag("Back yard kitchen garden")}'
            f'<div style="display: flex; flex-direction: column; {mono(12.5, T["ink"], "0.01em")}; line-height: 1.8"><span>48 × 32 ft lawn · 30 × 24 ft garden</span><span>8 beds, 4 × 8 ft · 11.4 hrs/day {est()}</span><span>Slope 1.8%, faces SW {est()}</span></div>'
            f'<a href="#" style="{fr(13, T["forest"], 600, 1)}">Download PDF sheet</a></div></div>')
    note = storynote('', 'Signing in with one unfinished garden opens this screen. With two or more, My gardens (Saved progress 04) opens first.<br><br>"Open" on a done step goes back to it; later steps keep their answers unless the change breaks them (fewer beds, for example), and the planner says which ones need a second look.', 380)
    body = (f'<div style="width: 1440px; height: 900px; overflow: hidden; background: {P}; font-family: {FR}; color: {T["ink"]}">{header("Site", 5, "Stopped at 5 of 7 · Layout")}'
            f'<div style="display: grid; grid-template-columns: minmax(0, 1fr) 380px; gap: 56px; padding: 40px 56px">{main}<div style="display: flex; flex-direction: column; gap: 20px">{side}{note}</div></div></div>')
    return doc('M8 G2 · Saved progress 03 · Pick up where you left off', 1440, 900, body)

def save04():
    def thumb(pos, label):
        return (f'<div style="position: relative; width: 220px; height: 140px; flex: none; border-radius: 4px; overflow: hidden; background-image: url(/_blob/{YARD}); background-size: 1100px 690px; background-position: {pos}">'
                f'<span style="position: absolute; left: 8px; bottom: 8px; padding: 3px 7px; background: rgba(250,247,240,0.94); border-radius: 3px; {fr(11.5, T["ink"], 500, 1)}">{label}</span></div>')
    prog = lambda n: (f'<span aria-hidden="true" style="display: flex; gap: 3px">' + ''.join(f'<span style="width: 22px; height: 3px; border-radius: 2px; background: {T["forest"] if i < n-1 else (T["terra"] if i == n-1 else T["rule"])}"></span>' for i in range(7)) + '</span>')
    def row(th, kicker, name, lines, action, extra=''):
        return (f'<article style="display: grid; grid-template-columns: 220px minmax(0, 1fr) auto; gap: 28px; align-items: center; padding: 22px 0; border-top: 1px solid {T["rule"]}">{th}'
                f'<div style="display: flex; flex-direction: column; gap: 8px">{kicker}<span style="{cas(24, T["ink"], 1.15, "0")}">{name}</span>{lines}</div>'
                f'<div style="display: flex; flex-direction: column; align-items: flex-end; gap: 10px">{action}<span style="{fr(12.5, T["ink3"], 400, 1)}">Rename · Delete</span>{extra}</div></article>')
    a_mid = row(thumb('-450px -60px', 'Spot A · back yard'), f'<div style="display: flex; gap: 10px; align-items: center">{tag("In progress · Step 5 of 7", T["terraink"])}{prog(5)}</div>', 'Back yard kitchen garden',
                f'<span style="{fr(13.5, T["ink2"], 400, 1.4)}">Next: <b style="color: {T["ink"]}">5 · Layout</b>. Saved Dec 6, 9:40 PM.</span><span style="display: flex; gap: 14px; align-items: center; {mono(12, T["ink"])}">Sun 11.4 hrs {est()}<span>8 beds</span><span>9 crops</span></span>',
                btn_primary('Pick up at Layout'))
    a_done = row(thumb('-450px -60px', 'Spot A · back yard'), tag('Build plan ready', T['forest']), 'Back yard kitchen garden',
                 f'<span style="{fr(13.5, T["ink2"], 400, 1.4)}">Eight cedar beds, Excellent fence, drip. 9 sheets, about 4 weekends.</span><span style="display: flex; gap: 8px; align-items: center; {mono(13, T["ink"])}">Estimated total $8,796 {est()}</span>'
                 f'<span style="{fr(13, T["forest"], 600, 1.3)}">This week · Planting calendar · Shopping list</span>', btn_primary('Open the build plan'))
    b = row(thumb('-500px -380px', 'Spot B · front lawn'), f'<div style="display: flex; gap: 10px; align-items: center">{tag("In progress · Step 2 of 7", T["terraink"])}{prog(2)}</div>', 'Front lawn pots',
            f'<span style="{fr(13.5, T["ink2"], 400, 1.4)}">Next: <b style="color: {T["ink"]}">3 · Beds</b>. Saved Dec 2, 8:15 PM, after the sun map.</span><span style="display: flex; gap: 8px; align-items: center; {mono(12, T["ink"])}">Sun 11.5 hrs {est()}</span>',
            btn_secondary('Pick up at Beds'))
    add = (f'<div style="display: flex; align-items: center; gap: 16px; padding: 20px 0; border-top: 1px solid {T["rule"]}; border-bottom: 1px solid {T["rule"]}">{btn_secondary("Plan another garden", PLUS)}'
           f'<span style="{fr(13.5, T["ink2"], 400, 1.4)}">Starts at step 1, with a new address or another spot on this lot.</span></div>')
    toggle = (f'<div style="display: flex; align-items: center; gap: 10px"><span style="white-space: nowrap">{tag("Storyboard · back yard is")}</span><div role="group" style="display: inline-flex; border: 1px solid {T["ink3"]}; border-radius: 999px; padding: 3px">'
              f'<button type="button" onClick="{{{{ setMid }}}}" aria-pressed="{{{{ midP }}}}" style="min-height: 34px; padding: 0 14px; border: 0; border-radius: 999px; background: {{{{ midBg }}}}; color: {{{{ midFg }}}}; {fr(13, weight=500, lh=1)}; cursor: pointer; white-space: nowrap">Mid-plan</button>'
              f'<button type="button" onClick="{{{{ setDone }}}}" aria-pressed="{{{{ doneP }}}}" style="min-height: 34px; padding: 0 14px; border: 0; border-radius: 999px; background: {{{{ doneBg }}}}; color: {{{{ doneFg }}}}; {fr(13, weight=500, lh=1)}; cursor: pointer">Finished</button></div></div>')
    main = (f'<div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 24px"><div style="display: flex; flex-direction: column; gap: 12px">{tag("My gardens · 2 gardens")}'
            f'<h1 style="margin: 0; {cas(40, T["ink"], 1.08, "-0.015em")}">{{{{ headA }}}}<em style="color: {T["terraink"]}">{{{{ headB }}}}</em>.</h1>'
            f'<p style="margin: 0; {fr(15, T["ink2"])}">Unfinished gardens keep every answer and open at the step you stopped on. Finished ones open on the build plan.</p></div>{toggle}</div>'
            f'<div style="margin-top: 28px"><sc-if value="{{{{ mid }}}}" hint-placeholder-val="{{{{ true }}}}">{a_mid}</sc-if><sc-if value="{{{{ done }}}}" hint-placeholder-val="{{{{ false }}}}">{a_done}</sc-if>{b}{add}</div>'
            f'<div style="display: flex; gap: 32px; margin-top: 16px; {fr(13, T["forest"], 600, 1.3)}"><span>+ How long we keep an unfinished plan</span><span>+ What Delete removes</span></div>')
    script = '''class Component extends DCLogic {
state = { finished: false };
renderVals() {
  const f = this.state.finished;
  return { mid: !f, done: f, midP: f ? 'false' : 'true', doneP: f ? 'true' : 'false',
    midBg: f ? 'transparent' : '#1F4A36', midFg: f ? '#17251F' : '#FAF7F0', doneBg: f ? '#1F4A36' : 'transparent', doneFg: f ? '#FAF7F0' : '#17251F',
    headA: f ? 'The back yard plan is ' : 'Two gardens saved, and the back yard is ', headB: f ? 'ready to build' : 'halfway planned',
    setMid: () => this.setState({ finished: false }), setDone: () => this.setState({ finished: true }) };
}
}'''
    body = (f'<div style="width: 1440px; height: 900px; overflow: hidden; background: {P}; font-family: {FR}; color: {T["ink"]}">{header("My gardens")}'
            f'<div style="padding: 40px 56px; max-width: 1100px">{main}</div></div>')
    return doc('M8 G2 · Saved progress 04 · My gardens', 1440, 900, body, script=script)

FRAMES = {'G2-Site-06-Sun-hours': site06, 'G2-Site-06b-After-the-sun': site06b, 'G2-SAVE-01-Save-my-yard': save01, 'G2-SAVE-02-Saves-as-you-go': save02,
          'G2-SAVE-03-Pick-up': save03, 'G2-SAVE-04-My-gardens': save04}

if __name__ == '__main__':
    import sys
    for k, f in FRAMES.items():
        if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
        open(f'/home/user/m8/out/project/{k}.dc.html', 'w').write(f())
        print(k)
