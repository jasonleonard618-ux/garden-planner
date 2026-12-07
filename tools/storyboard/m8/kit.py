# Hortara M8 Gate 1 design tokens (single source for the generator)
T = dict(
  paper='#FAF7F0', cream='#F2ECDF', linen='#E7DFCD', rule='#D8CFBC', rule2='#B5A88E',
  ink='#17251F', ink2='#47534D', ink3='#5F6963',
  forest='#1F4A36', forest2='#2E6248', moss='#5B7A4A', sage='#E3EADB',
  sun='#E2A23B', sundeep='#8A5A10', sunpale='#F6E7C8',
  terra='#B04A2A', terraink='#9B3D20', terrapale='#F5E2D8',
  cedar='#9A6A42', night='#10241D', white='#FFFFFF',
  terraglow='#EFA582', mist='#C9D6CC', ruledark='rgba(250,247,240,0.18)')
CAS = "'Libre Caslon Text', Georgia, 'Times New Roman', serif"
FR = "'Libre Franklin', 'Helvetica Neue', Arial, sans-serif"
MONO = "'IBM Plex Mono', ui-monospace, Menlo, Consolas, monospace"
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" '
         'href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&amp;'
         'family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&amp;family=Libre+Franklin:ital,wght@0,300..700;1,400..600&amp;display=swap">')

def mono(size=12, color=None, ls='0.02em', weight=400, upper=False):
    s = f"font-family: {MONO}; font-size: {size}px; letter-spacing: {ls}; font-weight: {weight}; font-variant-numeric: tabular-nums"
    if color: s += f"; color: {color}"
    if upper: s += "; text-transform: uppercase"
    return s
def eyebrow(color=None):
    return mono(11, color or T['ink2'], '0.1em', 500, True) + "; line-height: 1.3"
def cas(size, color=None, lh=1.1, ls='-0.01em', italic=False):
    s = f"font-family: {CAS}; font-weight: 400; font-size: {size}px; line-height: {lh}; letter-spacing: {ls}"
    if color: s += f"; color: {color}"
    if italic: s += "; font-style: italic"
    return s
def fr(size=15, color=None, weight=400, lh=1.55):
    s = f"font-family: {FR}; font-size: {size}px; font-weight: {weight}; line-height: {lh}"
    if color: s += f"; color: {color}"
    return s

ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>'
CHECK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
CROSS = '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
PLUS = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'
MENU = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
LOCK = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'

LEAF = 'M50 43 C 37 35, 38 20, 50 13 C 62 20, 63 35, 50 43 Z M48.7 19.3 A1.3 1.3 0 0 1 51.3 19.3 V39.7 A1.3 1.3 0 0 1 48.7 39.7 Z'
def mark(size=28, square=None, leaf=None, dot=None):
    square = square or T['forest']; leaf = leaf or T['paper']; dot = dot or T['sun']
    leaves = ''.join(f'<path transform="rotate({r} 50 50)" d="{LEAF}" fill="{leaf}" fill-rule="evenodd"></path>' for r in (-45, 45, 135, 225))
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="22" fill="{square}"></rect>'
            f'<g transform="translate(50 50) scale(0.84) translate(-50 -50)"><rect x="9" y="9" width="82" height="82" rx="16" fill="none" stroke="{leaf}" stroke-width="6"></rect>{leaves}'
            f'<circle cx="50" cy="50" r="7" fill="{dot}"></circle></g></svg>')
def wordmark(color=None, size=21, msize=28, **kw):
    color = color or T['ink']
    return (f'<a href="#" aria-label="Hortara home" style="display: inline-flex; align-items: center; gap: 10px; text-decoration: none; color: {color}">'
            f'{mark(msize, **kw)}<span style="{cas(size, lh=1, ls="0")}">Hortara</span></a>')

def btn_primary(label, arrow=True, full=False):
    w = '; width: 100%' if full else ''
    return (f'<button type="button" style="display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px; padding: 0 24px; '
            f'border-radius: 999px; border: 0; background: {T["terra"]}; color: {T["white"]}; {fr(15, weight=600, lh=1)}; cursor: pointer{w}">{label}{ARROW if arrow else ""}</button>')
def btn_secondary(label, icon=''):
    return (f'<button type="button" style="display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 20px; '
            f'border-radius: 999px; border: 1px solid {T["ink3"]}; background: transparent; color: {T["ink"]}; {fr(14, weight=500, lh=1)}; cursor: pointer">{icon}{label}</button>')
def est(): 
    return f'<span title="Estimate" style="display: inline-flex; align-items: center; min-height: 18px; padding: 0 5px; border: 1px dotted {T["ink3"]}; border-radius: 3px; {mono(10.5, T["ink3"], "0.08em", 500, True)}">Est.</span>'
def verified():
    return f'<span style="display: inline-flex; align-items: center; gap: 3px; min-height: 18px; padding: 0 5px; border: 1px solid {T["forest"]}; border-radius: 3px; {mono(10.5, T["forest"], "0.08em", 500, True)}">{CHECK.replace("14","10")}Verified</span>'
def works(text):
    return (f'<span style="display: inline-flex; align-items: center; gap: 7px; {fr(13, T["forest"], 500, 1.3)}">'
            f'<span aria-hidden="true" style="flex: none; width: 8px; height: 8px; border-radius: 4px; background: {T["forest2"]}"></span>Works · {text}</span>')
def nofit(text):
    return (f'<span style="display: inline-flex; align-items: center; gap: 6px; {fr(13, T["terraink"], 500, 1.3)}">'
            f'<span style="display: flex">{CROSS}</span>Doesn\'t fit · {text}</span>')
def note(text):
    return f'<span style="display: inline-flex; align-items: center; min-height: 24px; padding: 0 8px; border: 1px solid {T["rule"]}; border-radius: 4px; {fr(12.5, T["ink2"], 400, 1.2)}">{text}</span>'
def sunbar(need, bed, label_bed, scale=12, w='100%'):
    lo = need / scale * 100; b = min(float(bed) / scale * 100, 100)
    return (f'<div style="display: flex; flex-direction: column; gap: 5px; width: {w}">'
            f'<div style="display: flex; justify-content: space-between; {mono(11, T["ink2"], "0.06em", 400, True)}"><span>Needs {need if need==6 else "3–4"}{"+" if need==6 else ""} hrs</span><span style="color: {T["ink"]}">{label_bed}</span></div>'
            f'<div role="img" aria-label="Needs {need} or more hours; gets {bed}" style="position: relative; height: 6px; border-radius: 3px; background: {T["linen"]}">'
            f'<span style="position: absolute; left: {lo:.1f}%; right: 0; top: 0; bottom: 0; border-radius: 3px; background: {T["sun"]}"></span>'
            f'<span style="position: absolute; left: calc({b:.1f}% - 1px); top: -4px; width: 2px; height: 14px; background: {T["ink"]}"></span></div></div>')

def appheader(current, step_n, step_label, width=1440, pad=56):
    navs = ''
    for n in ['Site', 'Grow', 'Build', 'My gardens']:
        on = n == current
        navs += (f'<a href="#" {"aria-current=\"page\" " if on else ""}style="display: flex; align-items: center; height: 64px; padding: 0 2px; box-sizing: border-box; '
                 f'border-bottom: 2px solid {T["forest"] if on else "transparent"}; text-decoration: none; {fr(14, T["ink"] if on else T["ink2"], 600 if on else 500, 1)}">{n}</a>')
    segs = ''.join(f'<span style="width: 20px; height: 3px; border-radius: 2px; background: {T["forest"] if i < step_n-1 else (T["terra"] if i == step_n-1 else T["rule"])}"></span>' for i in range(7))
    return (f'<header style="display: flex; align-items: center; justify-content: space-between; height: 64px; padding: 0 {pad}px; border-bottom: 1px solid {T["rule"]}; background: {T["paper"]}">'
            f'{wordmark()}<nav aria-label="Main" style="display: flex; gap: 32px">{navs}</nav>'
            f'<div style="display: flex; flex-direction: column; align-items: flex-end; gap: 7px"><span style="{mono(11, T["ink2"], "0.08em", 500, True)}">Step {step_n} of 7 · {step_label}</span>'
            f'<span aria-hidden="true" style="display: flex; gap: 4px">{segs}</span></div></header>')
def mobheader(step_n, step_label):
    segs = ''.join(f'<span style="flex: 1; height: 3px; border-radius: 2px; background: {T["forest"] if i < step_n-1 else (T["terra"] if i == step_n-1 else T["rule"])}"></span>' for i in range(7))
    return (f'<header style="background: {T["paper"]}; border-bottom: 1px solid {T["rule"]}">'
            f'<div style="display: flex; align-items: center; justify-content: space-between; height: 56px; padding: 0 12px 0 20px">{wordmark(size=19, msize=26)}'
            f'<button type="button" aria-label="Menu: Site, Grow, Build, My gardens" style="display: flex; align-items: center; justify-content: center; width: 44px; height: 44px; border: 0; background: transparent; color: {T["ink"]}; cursor: pointer">{MENU}</button></div>'
            f'<div style="display: flex; flex-direction: column; gap: 6px; padding: 0 20px 12px"><span style="{mono(11, T["ink2"], "0.08em", 500, True)}">Step {step_n} of 7 · {step_label}</span><span aria-hidden="true" style="display: flex; gap: 3px">{segs}</span></div></header>')

def doc(title, w, h, body, css='', script=None, props=None):
    p = props or {}
    p['$preview'] = {'width': w, 'height': h}
    import json
    pj = json.dumps(p).replace('&', '&amp;').replace("'", '&#39;')
    script = script or 'class Component extends DCLogic {\nrenderVals() { return {}; }\n}'
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONTS}
<style>
body{{margin:0}}
a{{color:{T['forest']}}}a:hover{{color:{T['ink']}}}
button:focus-visible,a:focus-visible,input:focus-visible,summary:focus-visible{{outline:2px solid {T['forest']};outline-offset:2px}}
.on-photo button:focus-visible,.on-photo a:focus-visible,.on-photo input:focus-visible{{outline-color:{T['paper']}}}
details>summary{{list-style:none;cursor:pointer}}details>summary::-webkit-details-marker{{display:none}}
{css}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{pj}'>
{script}
</script>
</body>
</html>
'''
