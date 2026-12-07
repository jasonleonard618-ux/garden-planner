# Gate 1 refinement R1: Build summary with one quiet physical anchor (pictures of the picked bed and fence, beside the summary)
import json
from kit import *
import build as B
PH = json.load(open('/home/user/m8/gen/photo_ids.json'))
BED_IMG = [PH['bed_good'], PH['bed_better'], PH['bed_best'], PH['tank'], PH['kale']]
FEN_IMG = [PH['fence_good'], PH['fence_better'], PH['fence_best'], PH['fence_exc']]

def anchor():
    fig = lambda src, alt, cap: (f'<figure style="margin: 0; display: flex; flex-direction: column; gap: 6px; min-width: 0">'
                                 f'<div style="aspect-ratio: 4 / 3; border-radius: 4px; overflow: hidden; background: {T["linen"]}"><img src="{src}" alt="{alt}" style="width: 100%; height: 100%; object-fit: cover; display: block"></div>'
                                 f'<figcaption style="{mono(10.5, T["ink2"], "0.06em", 500, True)}">{cap}</figcaption></figure>')
    return (f'<div style="display: flex; flex-direction: column; gap: 8px; padding-bottom: 20px; border-bottom: 1px solid {T["rule"]}">'
            f'<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px">'
            f'{fig("{{ bedImg }}", "{{ bedAlt }}", "{{ bedCap }}")}{fig("{{ fenImg }}", "{{ fenAlt }}", "{{ fenCap }}")}</div>'
            f'<span style="{fr(11.5, T["ink3"], 400, 1.4)}">Illustrations of your picks, not your yard.</span></div>')

def summary():
    s = B.summary()
    i = s.index('<span style="'); j = s.index('</span>', i) + len('</span>')   # after the Build summary eyebrow
    return s[:j] + anchor() + s[j:]

SCRIPT = B.SCRIPT.replace('  return {\n', '  const BI = ' + json.dumps(['/_blob/' + x for x in BED_IMG]) + ', FI = ' + json.dumps(['/_blob/' + x for x in FEN_IMG]) + ';\n'
    '  const BC = ["Beds · Good", "Beds · Better", "Beds · Best", "Stock tanks", "In the ground"], FC = ["Fence · Good", "Fence · Better", "Fence · Best", "Fence · Excellent"];\n  return {\n'
    '    bedImg: BI[s.bed], fenImg: FI[s.fence], bedCap: BC[s.bed], fenCap: FC[s.fence], bedAlt: b.value + ", illustration", fenAlt: f.value + " fence, illustration",\n', 1)

def build_refined():
    main = (f'<div style="display: flex; flex-direction: column; gap: 24px; min-width: 0"><div style="display: flex; flex-direction: column; gap: 12px">{B.TITLE(42)}<p style="margin: 0; {fr(16, T["ink2"])}">{B.LEDE}</p></div>'
            f'{B.questions()}{B.ledger()}</div>')
    body = (f'<div style="width: 1440px; background: {T["paper"]}; font-family: {FR}; color: {T["ink"]}">{appheader("Build", 6, "Build preview")}{B.seqnav()}'
            f'<div style="display: grid; grid-template-columns: minmax(0, 8fr) minmax(0, 4fr); gap: 48px; padding: 40px 56px 64px; align-items: start">{main}{summary()}</div></div>')
    return doc('M8 Gate 1 R1: Build summary, desktop (refined)', 1440, 1330, body, script=SCRIPT)

if __name__ == '__main__':
    open('/home/user/m8/out/project/M8-P3r-Build-desktop.dc.html', 'w').write(build_refined())
