"""Build the sheets drawn to one garden, and its bid form, from the model's takeoff.

    npm run sheets                         # sample garden -> tools/sheets/out/
    python3 tools/sheets/build.py [garden.json] [outdir] [--render]

Steps: rules.json and takeoff.json must be current (npm run sheets does both first), then
sheets_p.py (A-101, B-201, F-100, F-201) and bid.py (3 pages) write .dc.html frames, then check.py
confirms the printed numbers are the takeoff's. --render also writes PNGs and the PDFs (needs Playwright + pypdf).
"""
import os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)

args = [a for a in sys.argv[1:] if not a.startswith('--')]
garden = os.path.abspath(args[0] if args else os.path.join(ROOT, 'src', 'model', 'fixtures', 'sample-garden.json'))
out = os.path.abspath(args[1] if len(args) > 1 else os.path.join(HERE, 'out'))

import sheets_p, bid, check
sheets_p.build(garden, out)
bid.build(garden, out)
problems = check.run(garden, out)
for p in problems: print('CHECK FAILED:', p)
print(f'sheets and bid written to {out}' + ('' if problems else '; numbers match the takeoff'))
if '--render' in sys.argv:
    names = ['CD-A-101', 'CD-B-201', 'CD-F-100', 'CD-F-201']
    subprocess.run(['node', os.path.join(HERE, 'render.js'), out, *names], check=True)
    subprocess.run(['node', os.path.join(HERE, 'render_pdf.js'), out, os.path.join(out, 'hortara-sample-garden-sheets.pdf'), *names], check=True)
    subprocess.run(['node', os.path.join(HERE, 'render_bid.js'), out, os.path.join(out, 'hortara-sample-bid-form.pdf')], check=True)
sys.exit(1 if problems else 0)
