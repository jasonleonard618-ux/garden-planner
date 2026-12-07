# words and numbers unchanged between each Gate 2 frame and its Stage 2 version (order-free, since Shop's title moved)
import re, sys, collections
from html.parser import HTMLParser
O = '/home/user/m8/out/project/'
def words(f):
    s = open(f).read(); s = s[s.find('<x-dc'):]
    s = re.sub(r'<title>.*?</title>', '', s)
    out = []
    class P(HTMLParser):
        def handle_data(self, d): out.extend(w for w in d.split() if not re.fullmatch(r"'?#[0-9A-Fa-f]{6}'?,?", w))
    P().feed(s); return collections.Counter(out)
def script(f):
    s = open(f).read(); i = s.find('class Component'); x = s[i:] if i > 0 else ''
    return re.sub(r"#[0-9A-Fa-f]{6}|rgba?\([^)]*\)", 'C', x)
bad = 0
import s2
for k in s2.FRAMES:
    a, b = O + 'G2-' + k + '.dc.html', O + 'M8-S2-' + k + '.dc.html'
    wa, wb = words(a), words(b)
    d = (wa - wb) + (wb - wa)
    sd = script(a) != script(b)
    ok = not d and not sd
    bad += not ok
    print(('ok  ' if ok else 'DIFF'), k, dict(d) if d else '', 'script differs' if sd else '')
sys.exit(bad)
