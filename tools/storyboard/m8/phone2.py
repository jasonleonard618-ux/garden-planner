# Gate 2: Grow and Build phone frames brought up to the approved R1 desktop (photos, pick pills, 5-level order, live counts, picture anchor)
from kit import *
import grow2 as G, build as B, build2 as B2

def mentry(i, c, role=None):
    name, latin, fit, fact, need, hrs, bedl, chip, img, spread, plants, spacing = c
    placed = plants != 'Not placed yet'
    top = (f'<div style="display: flex; gap: 14px; align-items: flex-start">{G.photo(name, 112, 84, i, name + " growing in a garden")}'
           f'<div style="flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px">'
           + (f'<span style="{mono(10, T["ink2"], "0.08em", 500, True)}">{role}</span>' if role else '')
           + f'<h3 style="margin: 0; {cas(21, T["ink"], 1.12, "0")}">{name}</h3><div>{G.pick(i, "s")}</div></div></div>')
    cnt = G.counts(plants, spacing) if placed else f'<span style="{mono(12.5, T["ink2"])}">Not placed yet</span>'
    return (f'<article style="display: flex; flex-direction: column; gap: 10px; padding: 18px 0; border-top: 1px solid {T["rule"]}">{top}'
            f'{G.fitline("sun and season")}{sunbar(need, hrs, bedl if role else bedl + " hrs")}{cnt}{G.quiet(latin, chip, fact) if not role else "<p style=" + chr(34) + "margin: 0; " + fr(12.5, T["ink3"], 400, 1.4) + chr(34) + "><em>" + latin + "</em> · " + chip + "</p>"}</article>')

def grow_phone():
    g = ''.join(mentry(i, c) for i, c in enumerate(G.GREAT))
    r = ''.join(mentry(8 + k, d, role) for k, (d, role, _, _) in enumerate(G.ROWS))
    a = mentry(12, G.ARTI, 'Crop · perennial')
    sec = lambda t, n: (f'<div style="display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding-top: 8px"><h2 style="margin: 0; {cas(22, T["ink"], 1.15, "-0.01em")}">{t}</h2>'
                        f'<span style="{mono(10.5, T["ink2"], "0.08em", 500, True)}">{n}</span></div>')
    strip = (f'<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-top: 1px solid {T["rule"]}; border-bottom: 1px solid {T["rule"]}">'
             + ''.join(f'<div style="display: flex; flex-direction: column; gap: 3px; padding: 10px 0 10px {0 if j == 0 else 10}px; {"" if j == 0 else "border-left: 1px solid " + T["rule"]}"><span style="{fr(11.5, T["ink2"], 500, 1.2)}">{k}</span><span style="{mono(14, T["ink"])}">{v}</span></div>'
                       for j, (k, v) in enumerate([('Season', 'Apr 20–Oct 15'), ('Zone', '6b'), ('Bed sun', '9.6–10.4')])) + '</div>')
    beds = (f'<div style="border-top: 1px solid {T["rule"]}; border-bottom: 1px solid {T["rule"]}"><button type="button" aria-expanded="false" style="display: flex; align-items: center; justify-content: space-between; width: 100%; min-height: 48px; padding: 0; border: 0; background: transparent; cursor: pointer; {fr(14, T["ink"], 600, 1.2)}">'
            f'<span>Your 8 beds <span style="{mono(11, T["ink2"], "0.04em")}">· 6 full · 2 with room</span></span><span style="{mono(16, T["forest"], "0")}">+</span></button></div>')
    body = (f'<div style="width: 390px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}">{mobheader(4, "Plants")}'
            f'<div style="display: flex; flex-direction: column; gap: 16px; padding: 24px 20px 0">'
            f'<h1 style="margin: 0; {cas(30, T["ink"], 1.1, "-0.01em")}"><em style="font-style: italic; color: {T["terraink"]}">{{{{ headWord }}}}</em> that fit your sun and frost dates.</h1>'
            f'<p style="margin: 0; {fr(15, T["ink2"])}">{{{{ lede }}}}</p>{strip}'
            f'<section aria-label="Great fit">{sec("Great fit", "{{ great }} of 8 picked")}<div style="border-bottom: 1px solid {T["rule"]}">{g}</div></section>'
            f'<section aria-label="Cool-season crop and helpers" style="display: flex; flex-direction: column; gap: 6px">{sec("Crop and helpers", "1 crop · 4 helpers")}'
            f'<p style="margin: 0; {fr(13.5, T["ink2"], 400, 1.45)}">{G.HELP_TXT}</p><div style="border-bottom: 1px solid {T["rule"]}">{r}</div></section>'
            f'<section aria-label="Could also grow">{sec("Could also grow", "1 suggestion")}<div style="border-bottom: 1px solid {T["rule"]}">{a}</div></section>'
            f'<p style="margin: 0; {fr(14.5, T["ink"], 400, 1.5)}">{{{{ railLine }}}}</p><div>{btn_secondary("Add a crop", PLUS)}</div>'
            f'<div>{beds}{G.why(True)}</div>'
            f'<span style="{mono(10, T["ink3"], "0.06em")}">PHOTOS · WIKIMEDIA COMMONS, NPS, SAATPILOT, STARR</span></div>'
            f'<div style="position: sticky; bottom: 0; margin-top: 24px; padding: 12px 20px 20px; background: {T["paper"]}; border-top: 1px solid {T["rule"]}">{btn_primary("Lay out my beds", full=True)}</div></div>')
    return doc('M8 G2: Grow crop picks, phone (R1)', 390, 4060, body, script=G.script())

def build_phone():
    s = B.summary(True)
    i = s.index('<span style="'); j = s.index('</span>', i) + len('</span>')
    summ = s[:j] + B2.anchor() + s[j:]
    m = B.build_mobile()
    old = B.summary(True)
    assert old in m
    m = m.replace(old, summ).replace(B.SCRIPT, B2.SCRIPT)
    m = m.replace('M8 pilot 3: Build summary and takeoff, phone', 'M8 G2: Build summary, phone (R1)')
    return m.replace("'height': 2780", "'height': 2974").replace('"height": 2780', '"height": 2974')

if __name__ == '__main__':
    open('/home/user/m8/out/project/G2-Grow-phone.dc.html', 'w').write(grow_phone())
    open('/home/user/m8/out/project/G2-Build-phone.dc.html', 'w').write(build_phone())
