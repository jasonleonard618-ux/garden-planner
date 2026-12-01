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
    for n in M.GENERAL_NOTES:
        for k in ('CD-A-101', 'CD-B-201', 'CD-F-100', 'CD-F-201', 'BID-01'):
            expect.append((k, n['text'].removeprefix(n['title'] + '. ')[:60], f'general note {n["id"]} (A3)'))
    return [f'{k}: {why}: "{v}" not found' for k, v, why in expect if v not in T[k]]


if __name__ == '__main__':
    bad = run(sys.argv[1], sys.argv[2]); print('\n'.join(bad) or 'ok'); sys.exit(1 if bad else 0)
