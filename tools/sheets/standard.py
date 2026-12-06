"""Standard per-level sheets (B-10x, F-10x, F-501, B-104, D-101) issued with one garden's set.
Moved from the project folder in M4. Each gets the garden's title block (brand, project, rev, issued index) and the
general notes from rules.json. G-001 (cover) stays generic and is not part of a garden's set; A-101 is its site plan."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import sheets


def writers():
    import beds, fences, gate
    w = {v['no']: (lambda k=k: beds.bed_sheet(k)) for k, v in beds.TIERS.items()}
    w.update({v['no']: (lambda k=k: fences.fence_sheet(k)) for k, v in fences.T.items()})
    w['F-501'] = gate.gate_sheet
    import fence_excellent; w['F-104'] = fence_excellent.sheet   # M5: A2 framing details + 12/2 redlines
    try:
        import stocktank; w['B-104'] = stocktank.sheet
    except ImportError:
        pass
    try:
        import drip; w['D-101'] = drip.sheet
    except ImportError:
        pass
    return w


def build(g, out):
    import sheets_p as S
    sheets.CONTEXT.update(project=g['project'], address=g['address'], issued=g['issued_date'],
                          rev=f'{g["rev_no"]} · Issued {g["issued_date"]}', index=S.sheet_index(g), frost=g['frost_in'])
    w = writers(); done = []
    import exploded, beds, fences
    iss = S.issued_sheets(g)
    def levels(order, tiers, pick):   # the owner's pick first, then the alternates whose sheets are issued
        return [pick] + [k for k in order if k != pick and tiers[k]['no'] in iss]
    w['B-901'] = lambda: exploded.bed_sheet(g, levels(exploded.BED_ORDER, beds.TIERS, g['bed']['tier']), iss)
    w['F-901'] = lambda: exploded.fence_sheet(g, levels(exploded.FENCE_ORDER, fences.T, g['fence']['tier']), iss)
    for no in iss:
        if no in S.DRAWN_HERE: continue
        if no not in w: raise RuntimeError(f'{no} is in the issued set but no generator draws it')
        html = w[no]().replace('url(#cd-panel)', 'url(#panel)')
        open(os.path.join(out, f'CD-{no}.dc.html'), 'w').write(html); done.append(no)
    return done
