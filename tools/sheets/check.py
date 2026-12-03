"""Checks that the numbers printed on the sheets and bid are the takeoff's (M2 acceptance).
Reads the generated .dc.html text and looks for each value as the takeoff states it."""
import html, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import model as M


def text(path):
    s = re.sub(r'<style.*?</style>', '', open(path).read(), flags=re.S)
    return ' '.join(html.unescape(x).strip() for x in re.findall(r'>([^<>]+)<', s) if x.strip())


def run(garden, out):
    g = M.load(garden); t = M._takeoff()['takeoff']
    T = {k: text(os.path.join(out, k + '.dc.html')) for k in ('CD-A-101', 'CD-B-201', 'CD-F-100', 'CD-F-201', 'BID-01', 'BID-02')}
    soil = t['soil'][0]; net_yd = soil['netCuFt'] / 27; order = sum(p['orderCuYd'] for p in soil['parts'])
    ps = t['postSpec']; posts = len(t['fence']['posts']); lf = t['fence']['fenceLengthIn'] / 12
    expect = [
        ('CD-B-201', f'{net_yd:.1f}', 'soil net cu yd'),
        ('CD-B-201', f'{order:g}', 'soil order cu yd'),
        ('BID-02', f'{soil["parts"][0]["orderCuYd"]:g}', 'topsoil order on the bid'),
        ('CD-F-100', f'P{posts}', 'last post tag = post count'),
        ('BID-02', f' {lf:.0f} lin ft $', 'fence length on the bid base bid'),
        ('CD-F-201', f'{round(lf)} lin ft + gate', 'fence length on F-201'),
        ('CD-F-201', f'Concrete: {ps["bagsPerConcretePost"]} bags per post', 'bags per post'),
        ('CD-F-201', f'{M.count("concrete-50")} bags', 'concrete bags'),
    ]
    if M.count('hw-cloth-2x50'):
        expect += [('CD-F-201', f'{M.count("hw-cloth-2x50")} rolls', 'hardware cloth rolls (A2)'),
                   ('BID-02', f'({M.count("hw-cloth-2x50")} rolls)', 'hardware cloth on the bid (A2)')]
    concrete = set(M.R['concretePostSheets'])
    for n in M.GENERAL_NOTES:
        for k in ('CD-A-101', 'CD-B-201', 'CD-F-100', 'CD-F-201', 'BID-01'):
            if n['appliesTo'] == 'every-sheet' or k == 'BID-01' or k[3:] in concrete:
                expect.append((k, n['text'].removeprefix(n['title'] + '. ')[:60], f'general note {n["id"]} (A3/A7)'))
    brand = M.R['brand']['name']
    for k in T: expect.append((k, brand, 'brand name from src/brand.ts (5.9)'))
    bad = [f'{k}: {why}: "{v}" not found' for k, v, why in expect if v not in T[k]]
    # A7: the footing note stays off sheets that set no posts in concrete (beds, tanks, drip)
    import sheets_p as S
    for no in S.issued_sheets(g):
        if no in concrete: continue
        txt = text(os.path.join(out, f'CD-{no}.dc.html'))
        for n in M.GENERAL_NOTES:
            if n['appliesTo'] != 'every-sheet' and n['text'].removeprefix(n['title'] + '. ')[:60] in txt:
                bad.append(f'CD-{no}: general note {n["id"]} printed on a sheet with no concrete posts (A7)')
    bad += [f'{k}: old name or placeholder "{x}" still printed' for k in T for x in ('Light & Loam', "Jason's notes", "[OWNER'S ADDRESS]") if x in T[k]]
    return bad + s_index(g, out)


SHEET_NO = re.compile(r'\b([ABDEFGHL]-\d{3})\b')


def s_index(g, out):
    """S-INDEX (audit 5.17): every sheet's index lists exactly the issued sheets, the bid lists the same, and
    no sheet or bid page points to a sheet that isn't issued."""
    import sheets_p as S
    issued = S.issued_sheets(g); bad = []
    for k in ['CD-' + n for n in S.issued_sheets(g)] + ['BID-01', 'BID-02', 'BID-03']:
        raw = open(os.path.join(out, k + '.dc.html')).read()
        if k.startswith('CD-'):
            idx = re.search(r'SHEET INDEX</div>(.*?)</div>\s*<div style="padding', raw, re.S)
            listed = SHEET_NO.findall(idx.group(1)) if idx else []
            if listed != issued: bad.append(f'S-INDEX {k}: index lists {listed}, issued set is {issued}')
        for ref in sorted(set(SHEET_NO.findall(text(os.path.join(out, k + '.dc.html'))))):
            if ref not in issued: bad.append(f'S-INDEX {k}: refers to {ref}, which is not in the issued set')
    sheets_row = re.search(r'Sheets (.*?) Scope', text(os.path.join(out, 'BID-01.dc.html')))
    if not sheets_row or SHEET_NO.findall(sheets_row.group(1)) != issued: bad.append('S-INDEX BID-01: sheet list differs from the issued set')
    return bad


if __name__ == '__main__':
    bad = run(sys.argv[1], sys.argv[2]); print('\n'.join(bad) or 'ok'); sys.exit(1 if bad else 0)
