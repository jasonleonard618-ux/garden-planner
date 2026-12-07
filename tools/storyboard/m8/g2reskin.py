# Gate 2: the complex M7 frames carried onto the approved tokens with their markup, data and scripts unchanged.
import re, sys
import reskin
from kit import T
TERRA, SUN, CREAM, P = T['terra'], T['sun'], T['cream'], T['paper']

def cal(s):  # harvest is a season, not an action: golden-hour sun, so terracotta stays the one button
    s = re.sub(r'rx="10" fill="%s"' % TERRA, f'rx="10" fill="{SUN}"', s)
    s = s.replace(f'width: 30px; height: 14px; border-radius: 7px; background: {TERRA}', f'width: 30px; height: 14px; border-radius: 7px; background: {SUN}')
    return s
def steps(s):  # four weekends read as ruled columns, not a card grid
    return s.replace(f'background: {CREAM}', 'background: transparent')

def week(s):  # category = small dot + mono word (badge rule), never a filled pill
    dots = {'#FFB347': SUN, '#F5D76E': T['sundeep'], '#9FC7FF': T['cedar']}
    for a, b in dots.items(): s = s.replace(a, b)
    def tag(m):
        col = re.search(r'background: (#[0-9A-Fa-f]{6})', m.group(0)).group(1)
        return (f'<span style="display: inline-flex; align-items: center; gap: 5px; font-family: \'IBM Plex Mono\', ui-monospace, Menlo, monospace; '
                f'font-size: 10.5px; letter-spacing: 0.08em; text-transform: uppercase; color: {T["ink2"]}"><span style="width: 7px; height: 7px; border-radius: 4px; background: {col}"></span>{m.group(1)}</span>')
    s = re.sub(r'<span style="padding: 2px 8px; border-radius: 999px; background: #[0-9A-Fa-f]{6}; color: #17251F; font-size: 10.5px; font-weight: 600; letter-spacing: 0.02em">(\w+)</span>', tag, s)
    return s
def layout(s):  # sun badges on the plan: paper type on forest, terracotta only when a bed falls short
    return s.replace("bg: warn[i] ? '#B04A2A' : 'rgba(11,53,48,0.88)', fg: warn[i] ? '#2A0E05' : '#17251F'",
                     f"bg: warn[i] ? '{TERRA}' : 'rgba(31,74,54,0.92)', fg: '{P}'")
def viewer(s):  # bed numbers sit on forest discs: paper type
    return re.sub(r'(<circle [^>]*fill="%s"/><text [^>]*?)fill="%s"' % (T['forest'], T['ink']), lambda m: m.group(1) + f'fill="{P}"', s)

JOBS = [
 ('R5-Beds',          'M8 G2 · Site 04 · Beds',                  'Site',  3, 'Step 3 of 7 · Beds', None),
 ('R5-Layout',        'M8 G2 · Grow 03 · Bed layout',            'Grow',  5, 'Step 5 of 7 · Layout', layout),
 ('BUILD-STEPS',      'M8 G2 · Build 03 · Steps',                'Build', 6, 'Step 6 of 7 · Build preview', steps),
 ('BUILD-SHOP',       'M8 G2 · Build 04 · Shopping list',        'Build', 6, 'Step 6 of 7 · Build preview', None),
 ('R5-Export',        'M8 G2 · Build 05 · The sheets',           'Build', 6, 'Step 6 of 7 · Build preview', None),
 ('R10-Plan-desktop', 'M8 G2 · Build 05a · Sheets on a computer', None,   None, None, viewer),
 ('GROW-07-This-week','M8 G2 · This week',                       'My gardens', None, None, week),
 ('R5-Calendar',      'M8 G2 · Grow 04 · Planting calendar',     'Grow',  None, None, cal),
]
want = sys.argv[1:]
for n, t, c, st, l, fx in JOBS:
    if want and n not in want: continue
    open(f'/home/user/m8/out/project/G2-{n}.dc.html', 'w').write(reskin.frame(n, t, c, st, l, fix=fx))
    print('wrote G2-' + n)
