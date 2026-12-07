"""Hortara project set: the numbers behind sheets drawn to one person's garden.

This file does NO math of its own (M2, 2026-12-01). Every count, length, cut pattern, soil volume and post spec
comes from the TypeScript model in src/model/ through two generated files:

  src/model/generated/rules.json   the rule book    (npm run model:rules)
  tools/sheets/out/takeoff.json    one garden's takeoff, plus the other levels for bid alternates (npm run model:takeoff)

It only reshapes them into the dictionaries sheets_p.py and bid.py already draw from. Inches unless a name ends in _ft.
"""
import datetime, json, os, re
from collections import Counter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
RULES_PATH = os.environ.get('HORTARA_RULES', os.path.join(ROOT, 'src', 'model', 'generated', 'rules.json'))
TAKEOFF_PATH = os.environ.get('HORTARA_TAKEOFF', os.path.join(HERE, 'out', 'takeoff.json'))

R = json.load(open(RULES_PATH))

KERF = R['cut']['kerf']['value']
POST = R['footing']['post']
NOMINAL = {k: v['label'] for k, v in R['lumber'].items()} | {'panel': R['panel']['label']}
BED_TIERS = {k: dict(name=v['name'], courses=v['courses'], cap=v['cap'], liner=v['liner'], sheet=v['sheet']) for k, v in R['bedTiers'].items()}
FENCE_TIERS = {k: dict(name=v['name'], bay=v['maxBayOC'], sheet=v['sheet'], keeps=v['keeps'].lower(), above=v['heightAboveGrade'])
               for k, v in R['fenceTiers'].items()}
GENERAL_NOTES = R['generalNotes']
FOOTING = R['footing']

# Text only (no numbers): where to send a soil test, and what each fence part tag means on F-201.
SOIL_TEST = ('UConn Soil Nutrient Analysis Laboratory, 6 Sherman Place Unit 5102, Storrs CT 06269, '
             '(860) 486-4274, soiltest.uconn.edu. The standard test gives pH and nutrients and scans for lead.')
PART_NAMES = {
    'K': ('2×8 cedar kickboard', 'Between posts, bottom 1" below grade'),
    'R': ('2×4 cedar frame rail', 'Top and bottom of the panel frame'),
    'V': ('2×4 cedar frame cleat', 'Each end of the panel frame, on the post'),
    'RM': ('2×4 cedar frame mid-rail', 'Between cleats, behind the cloth top edge'),
    'CP': ('Cattle panel 50" tall', 'Cut at a vertical wire, stapled to the frame'),
    'BT': ('1×2 cedar cloth batten', 'Over the cloth top edge, into the mid-rail'),
    'B': ('2×8 cedar beam piece', 'Joints centred on posts, staggered face to face'),
    'T': ('2×4 cedar rafter tail', 'On edge across the beam at 16" O.C.'),
    'PS': ('4×4 cedar post', '9\'-0" above grade'),
    'G1': ('2×4 gate stile', 'Half-lap corners, see F-501'),
    'G2': ('2×4 gate rail', 'Top, mid and bottom'),
    'G3': ('2×4 gate brace', 'Cut to fit, hinge bottom to latch top'),
    'H': ('2×8 gate header', 'One each face, top at 7\'-6"'),
    'SL': ('2×6 PT sill, ground contact', 'Top flush with grade'),
    'GP': ('Cattle panel, gate infill', 'Inside the gate frame'),
}

_D = None   # the loaded takeoff.json


def _takeoff():
    if _D is None:
        raise RuntimeError('call load() first')
    return _D


def load(path, takeoff_path=None):
    """Garden header (project, address, date, rev, drip) from the project-set json; geometry from the takeoff."""
    global _D
    g = json.load(open(path))
    _D = json.load(open(takeoff_path or TAKEOFF_PATH))
    t, f = _D['takeoff'], _D['file']
    if _D['takeoff']['rulesVersion'] != R['rulesVersion']:
        raise RuntimeError(f"takeoff.json was made with rules {t['rulesVersion']}, rules.json is {R['rulesVersion']}: run npm run sheets")
    g['outline'] = [(p['x'], p['y']) for p in f['outline']]
    geo = {b['n']: b for b in t['beds']}
    g['beds'] = [dict(n=b['n'], x=b['at']['x'], y=b['at']['y'], w=geo[b['n']]['outside']['w'], l=geo[b['n']]['outside']['l']) for b in f['beds']]
    g['state'] = f['region']['state']; g['frost_in'] = f['frost']['depthIn']; g['frost_basis'] = f['frost']['basis']
    # Audit 5.1: the rev block is filled at export: Rev 0, issued on the export date (HORTARA_ISSUED=YYYY-MM-DD to pin it).
    d = datetime.date.fromisoformat(os.environ.get('HORTARA_ISSUED') or datetime.date.today().isoformat())
    g['issued_date'] = f'{d.month}/{d.day}/{d.year}'; g['rev_no'] = g.get('rev_no', 0)
    g['findings'] = _D['findings']; g['input_hash'] = t['inputHash']; g['rules_version'] = t['rulesVersion']
    return g


# ---------------------------------------------------------------- reshaping helpers

def _relabel(boards):
    """Tag each distinct length within a tag group: K1 = longest K, K2 = next. One length keeps the bare tag. Labels only."""
    lens = {}
    for bd in boards:
        for p in bd['pieces']:
            lens.setdefault(p['tag'], set()).add(round(p['lengthIn'], 3))
    def lab(p):
        ls = sorted(lens[p['tag']], reverse=True)
        return p['tag'] if len(ls) == 1 else f"{p['tag']}{ls.index(round(p['lengthIn'], 3)) + 1}"
    return [dict(stockFt=bd['stockFt'], pieces=[(lab(p), p['lengthIn']) for p in bd['pieces']]) for bd in boards]


def _pack(pk, relabel=False):
    boards = _relabel(pk['boards']) if relabel else [dict(stockFt=b['stockFt'], pieces=[(p['tag'], p['lengthIn']) for p in b['pieces']]) for b in pk['boards']]
    pats = Counter((b['stockFt'], tuple(b['pieces'])) for b in boards)
    by_len = {int(k): v for k, v in sorted(pk['byLength'].items(), key=lambda kv: float(kv[0]))}
    return dict(member=pk['member'], by_len=by_len, boards=len(boards), feet=pk['totalFt'], stock_ft=max(by_len),
                patterns=sorted(pats.items(), key=lambda kv: (-kv[0][0], -kv[1])), waste_in=pk['wasteIn'], _boards=boards)


def _packs(group, relabel=False):
    return {pk['member']: _pack(pk, relabel) for pk in _takeoff()['takeoff']['packs'] if pk['key'].split(':')[0] == group}


def _other(scopes):
    return [(c['item'], c['qty'], c['unit'], c['from']) for c in _takeoff()['takeoff']['counts'] if c['scope'] in scopes]


def _split(desc):
    desc = re.sub(r' \(Bed \d+\)$', '', desc)
    head, _, tail = desc.partition(', ')
    return head, (tail[:1].upper() + tail[1:]) if tail else ''


# ---------------------------------------------------------------- soil

def _soil_dict(s):
    m = R['soilMixes'][s['mix']]; yd = s['netCuFt'] / 27
    b = m['basis']
    src = b.get('cite') or (f"Decided by Jason {b['on']} ({b.get('ref', '')})" if b['kind'] == 'owner' else b.get('note', ''))
    parts = [dict(key=p['key'], desc=p['label'], frac=p['fraction'], net_yd=round(p['netCuFt'] / 27, 1), net_cuft=round(p['netCuFt']),
                  order_yd=p['orderCuYd'], order_bags=p.get('orderBags')) for p in s['parts']]
    return dict(name=m['name'], kind=s['mix'], cuft=s['netCuFt'], yd=round(yd, 1), parts=parts, src=src)


def fill_depth(tier):
    return _takeoff()['alternates']['beds'][tier]['fillDepthIn']


def bed_soil(g, tier=None):
    tier = tier or g['bed']['tier']
    soil = _takeoff()['alternates']['beds'][tier]['soil']
    return _soil_dict(soil[0])


def bed_cuft(n):
    """Fill volume of one bed (inside dimensions, D11), from the takeoff."""
    return next(b['fillCuFt'] for b in _takeoff()['takeoff']['beds'] if b['n'] == n)


# ---------------------------------------------------------------- beds

def bed_takeoff(g):
    t = _takeoff()['takeoff']
    wood = [b for b in t['beds'] if b['kind'] in ('wood', 'lowSun')]
    first = wood[0]['n'] if wood else None
    # bed pieces are listed per bed; the sample beds are all one size, so the first bed's list is "per bed"
    n = len(wood)
    per_bed = [p for p in t['pieces'] if p['scope'] == 'bed'][: len([p for p in t['pieces'] if p['scope'] == 'bed']) // max(n, 1)]
    parts = [(p['tag'], p['member'], *_split(p['desc'])[:1], p['lengthIn'], p['qty'], _split(p['desc'])[1]) for p in per_bed]
    soil = bed_soil(g)
    return dict(parts=parts, h=wood[0]['heightIn'] if wood else 0, n=n, packs=_packs('bed'), other=_other(('bed',)),
                soil_cuft=soil['cuft'], soil=soil, first=first)


# ---------------------------------------------------------------- fence

def fence_layout(g):
    t = _takeoff()['takeoff']; L = t['fence']
    xy = lambda p: (p['x'], p['y'])
    posts = [dict(s=p['s'], kind=p['kind'], xy=xy(p['at']), tag=p['tag'], side=p['side']) for p in L['posts']]
    beams = {b['side']: b for b in t['beams']}
    sides = []
    for s in L['sides']:
        runs = [dict(s0=r['fromIn'], s1=r['toIn'], bays=r['bays'], oc=r['ocIn'], gate=r['gate']) for r in s['runs']]
        gr = next((r for r in runs if r['gate']), None)
        sp = [p for p in posts if p['side'] == s['index']]
        sd = dict(i=s['index'], a=xy(s['a']), b=xy(s['b']), L=s['lengthIn'], u=xy(s['u']), runs=runs, posts=sp,
                  gate=(gr['s0'], gr['s1']) if gr else None, name=s['label'])
        bm = beams.get(s['index'])
        if bm:
            sd['beam'] = (bm['a0'], bm['a1'], [tuple(x) for x in bm['faces']['outside']], [tuple(x) for x in bm['faces']['inside']], bm['runThrough'], bm['tails'])
            sd['beamrun'] = bm   # M5: tailsAt, bolts, hangers as the takeoff counted them
        sides.append(sd)
    n = len(sides)
    for sd in sides:  # each side also ends on the next side's first (corner) post
        sd['posts'] = sd['posts'] + [sides[(sd['i'] + 1) % n]['posts'][0]]
    return dict(sides=sides, posts=posts, perim=L['perimeterIn'], max_bay=L['maxBayOC'])


def fence_takeoff(g):
    t = _takeoff()['takeoff']; ps = t['postSpec']; tier = R['fenceTiers'][_takeoff()['file']['fence']['tier']]
    lay = fence_layout(g)
    packs = _packs('fence', relabel=True)
    pieces = {m: [p for bd in pk['_boards'] for p in bd['pieces']] for m, pk in packs.items()}
    beams = [dict(side=lay['sides'][b['side']]['name'], face=face, x0=x0, x1=x1)
             for b in t['beams'] for face in ('outside', 'inside') for x0, x1 in b['faces'][face]]
    return dict(lay=lay, pieces=pieces, packs=packs, beams=beams,
                embed=ps['linePostLenIn'] - tier['heightAboveGrade'],   # below grade: frost rule + 2 in into the gravel (D2)
                post_len=ps['linePostLenIn'], frost=ps['embedIn'], other=_other(('fence', 'gate')),
                bags_per_post=ps['bagsPerConcretePost'], fence_lf=t['fence']['fenceLengthIn'])


def chosen_alternates():
    """A6: the alternates the owner put on the bid, in bid order, each with the sheets it brings. [] = base bid only."""
    return _takeoff().get('chosenAlternates', [])


def count(sku):
    """Total quantity of one takeoff line (0 if the plan doesn't have it)."""
    return sum(c['qty'] for c in _takeoff()['takeoff']['counts'] if c['sku'] == sku)


def gate():
    return _takeoff()['takeoff']['gate']


def alt_fence_qty(g, tier):
    a = _takeoff()['alternates']['fence'][tier]
    return dict(posts=a['posts'], lf=a['perimeterIn'] / 12, fence_lf=a['fenceLengthIn'] / 12)
