# Gate 2 reskin: carry an M7 frame's exact markup, data and logic onto the approved tokens.
# Dark teal ground -> paper; white type -> ink; glass panels -> ruled paper; coral -> terracotta; mint -> forest.
import re
from kit import T, FONTS
import gate2

INK, INK2, INK3, P, CREAM, LINEN, RULE, RULE2 = T['ink'], T['ink2'], T['ink3'], T['paper'], T['cream'], T['linen'], T['rule'], T['rule2']
FOREST, TERRA, TERRAINK, SUN = T['forest'], T['terra'], T['terraink'], T['sun']
RESKIN = True

def _rgba_white(a):
    a = float(a)
    return a

def reskin(src, current=None, step=None, label=None, header_extra=''):
    s = src
    # 1. selected pills: white fill + teal text -> forest fill + paper text (before the generic swaps)
    s = re.sub(r"background: ?#FFFFFF; ?color: ?#0B3530", f"background: {FOREST}; color: {P}", s, flags=re.I)
    s = re.sub(r"background: ?#FFFFFF; ?color: ?#0E2E2A", f"background: {FOREST}; color: {P}", s, flags=re.I)
    s = re.sub(r"(['\"])#FFFFFF\1 : (['\"])transparent\2", f"'{FOREST}' : 'transparent'", s)        # script bg toggles
    s = re.sub(r"(['\"])#0B3530\1 : (['\"])#FFFFFF\2", f"'{P}' : '{INK}'", s)                        # script fg toggles
    s = re.sub(r"\? '#FFFFFF' : 'rgba\(255,255,255,0\.06\)'", f"? '{FOREST}' : 'transparent'", s)
    # 1b. short white + svg fills
    s = re.sub(r'fill="#(0B3530|17504A)"', f'fill="{FOREST}"', s, flags=re.I)
    s = re.sub(r'(<text\b[^>]*?)fill="#(FFFFFF|fff)"', lambda m: m.group(1) + f'fill="{INK}"', s, flags=re.I)
    s = re.sub(r'fill="#(FFFFFF|fff)"', f'fill="{P}"', s, flags=re.I)
    s = re.sub(r"color: ?#fff(?![0-9a-f])", f"color: {INK}", s, flags=re.I)
    s = re.sub(r"background: ?#fff(?![0-9a-f])", f"background: {P}", s, flags=re.I)
    s = re.sub(r"#DDF0E6", INK2, s, flags=re.I)
    s = re.sub(r'fill="#EEF5F0"', f'fill="{CREAM}"', s, flags=re.I)
    s = re.sub(r"color: ?#2A0E05", f"color: {P}", s, flags=re.I)
    # 2. coral / accents
    s = re.sub(r"#FF6F47", TERRA, s, flags=re.I)
    s = re.sub(r"rgba\(255,111,71,", "rgba(176,74,42,", s)
    s = re.sub(r"#FFD2C2", TERRAINK, s, flags=re.I)
    s = re.sub(r"#FFE1D6", T['terrapale'], s, flags=re.I)
    s = re.sub(r"#8FD3B6|#A9C9BF|#BFE3D0", FOREST, s, flags=re.I)
    s = re.sub(r"rgba\(143,211,182,0\.\d+\)", T['sage'], s)
    s = re.sub(r"rgba\(191,227,208,0\.\d+\)", T['sage'], s)
    # 3. type colours on the dark ground
    s = re.sub(r"color: ?#FFFFFF", f"color: {INK}", s, flags=re.I)
    s = re.sub(r"color: ?#D6E5E0", f"color: {INK2}", s, flags=re.I)
    s = re.sub(r"color: ?rgba\(255,255,255,0\.[4-9]\d*\)", f"color: {INK3}", s)
    s = re.sub(r"color: ?#(0B3530|0E2E2A|10221F|1B1D1A|161813)", f"color: {INK}", s, flags=re.I)
    s = re.sub(r"color: ?#(3D5F59|4A5A55)", f"color: {INK2}", s, flags=re.I)
    # 4. grounds and panels
    s = re.sub(r"background: ?radial-gradient\([^;\"]*?#17504A[^;\"]*?\)", f"background: {P}", s)
    s = re.sub(r"background: ?radial-gradient\(ellipse[^;\"]*?rgba\((11,53,48|8,36,32)[^;\"]*?\)\)", "background: transparent", s)
    s = re.sub(r"background: ?#0B3530", f"background: {P}", s, flags=re.I)
    s = re.sub(r"background: ?#(0E2E2A|10221F)", f"background: {P}", s, flags=re.I)
    s = re.sub(r"background: ?rgba\((9,40,36|11,53,48),0\.\d+\)", f"background: {P}", s)
    s = re.sub(r"background: ?rgba\(255,255,255,0\.(0\d|1\d?)\)", f"background: {CREAM}", s)
    s = re.sub(r"background: ?rgba\(255,255,255,0\.(2\d?|3\d?)\)", f"background: {LINEN}", s)
    s = re.sub(r"background: ?#F4F1EA", f"background: {P}", s, flags=re.I)
    s = re.sub(r"background: ?#(E9E4D8|EEF5F0)", f"background: {CREAM}", s, flags=re.I)
    s = re.sub(r"background: ?#FFFFFF", f"background: {P}", s, flags=re.I)
    s = re.sub(r"backdrop-filter: ?[^;\"]+;? ?", "", s)
    s = re.sub(r"-webkit-backdrop-filter: ?[^;\"]+;? ?", "", s)
    s = re.sub(r"box-shadow: ?[^;\"]+;? ?", "", s)
    s = re.sub(r"text-shadow: ?[^;\"]+;? ?", "", s)
    # 5. rules and edges
    s = re.sub(r"rgba\(255,255,255,0\.(0\d|1\d?|2\d?|3\d?)\)", RULE, s)
    s = re.sub(r"rgba\(255,255,255,0\.(4\d?|5\d?)\)", RULE2, s)
    s = re.sub(r"rgba\(16,34,31,0\.\d+\)", RULE, s)
    s = re.sub(r"#(D9D4C8|DDD7CB|C9C3B5)", RULE, s, flags=re.I)
    s = re.sub(r"#(0B3530|0E2E2A|10221F|1B1D1A|161813)", INK, s, flags=re.I)
    s = re.sub(r"#(3D5F59|4A5A55)", INK2, s, flags=re.I)
    s = re.sub(r"#D6E5E0", INK2, s, flags=re.I)
    s = re.sub(r"border-radius: ?(2[0-9]|1[4-9])px", "border-radius: 8px", s)
    s = re.sub(r"#2F6B3F", FOREST, s, flags=re.I)
    # 6. remaining white strokes/fills in SVG drawings stay white only on photos; elsewhere ink
    s = re.sub(r'stroke="#FFFFFF"', f'stroke="{INK}"', s, flags=re.I)
    s = re.sub(r"#FFFFFF", INK, s, flags=re.I)
    # 7. the header -> the approved header
    if current:
        s = re.sub(r"<header\b.*?</header>", gate2.header(current, step, label, header_extra).replace('\\', '\\\\'), s, count=1, flags=re.S)
    return s

def frame(orig_name, title, current, step=None, label=None, extra='', fix=None):
    src = open(gate2.ORIG + orig_name + '.dc.html').read()
    out = reskin(src, current, step, label, extra)
    out = re.sub(r"<title>.*?</title>", f"<title>{title}</title>", out, count=1, flags=re.S)
    if fix: out = fix(out)
    return out
