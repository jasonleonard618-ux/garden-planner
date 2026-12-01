import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from draft import *
FONTS='''<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600&amp;family=Instrument+Serif&amp;display=swap">'''
W,Hh=1800,1200

def page(title, body):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{esc(title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
{FONTS}
<style>
body{{margin:0}}
a{{color:#1F6B5E}}a:hover{{color:#0B3530}}
</style>
</helmet>
{body}
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview": {{"width": {W}, "height": {Hh}}}}}'>
class Component extends DCLogic {{
renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''

def titleblock(sheet_no, sheet_title, tier_line, sheets_list, project, address, issued, rev, brand):
    """brand: rules.json "brand" (src/brand.ts), the one brand setting (audit 5.9). rev/issued: filled at export (5.1)."""
    rows=''.join(f'<div style="display: flex; justify-content: space-between; gap: 6px"><span>{esc(a)}</span><span style="color: {GREY}">{esc(b)}</span></div>' for a,b in sheets_list)
    B=lambda k: esc(brand[k])
    return f'''<aside style="position: absolute; left: 1556px; top: 16px; width: 228px; bottom: 16px; border-left: 2px solid {INK}; display: grid; grid-template-rows: auto auto auto 1fr auto auto auto; font-family: {SANS}; color: {INK}; font-size: 10.5px; line-height: 1.4">
<div style="padding: 14px 14px 12px; border-bottom: 1px solid {INK}"><div style="font-family: {SERIF}; font-size: 30px; line-height: 1">{B('name')}</div><div style="font-size: 9.5px; letter-spacing: 0.08em; color: {GREY}; margin-top: 4px">{B('product').upper()} · {B('setLabel').upper()}</div></div>
<div style="padding: 10px 14px; border-bottom: 1px solid {INK}"><div style="font-size: 9px; letter-spacing: 0.08em; color: {GREY}">PROJECT</div><div style="font-size: 13px; font-weight: 600">{esc(project)}</div><div>{esc(address)}</div></div>
<div style="padding: 10px 14px; border-bottom: 1px solid {INK}"><div style="font-size: 9px; letter-spacing: 0.08em; color: {GREY}">LEVEL</div><div style="font-size: 13px; font-weight: 600">{esc(tier_line)}</div></div>
<div style="padding: 10px 14px; border-bottom: 1px solid {INK}; display: flex; flex-direction: column; gap: 2px"><div style="font-size: 9px; letter-spacing: 0.08em; color: {GREY}; margin-bottom: 2px">SHEET INDEX</div>{rows}</div>
<div style="padding: 10px 14px; border-bottom: 1px solid {INK}; display: grid; grid-template-columns: 1fr 1fr; gap: 4px 8px"><div style="grid-column: 1 / -1"><div style="font-size: 9px; letter-spacing: 0.08em; color: {GREY}">REV</div>{esc(rev)}</div><div><div style="font-size: 9px; letter-spacing: 0.08em; color: {GREY}">PRINT</div>24 × 36 (ARCH D)</div><div><div style="font-size: 9px; letter-spacing: 0.08em; color: {GREY}">DRAWN</div>{B('name')}</div></div>
<div style="padding: 10px 14px; border-bottom: 1px solid {INK}; font-size: 9.5px; color: {RED}; font-weight: 600; letter-spacing: 0.04em">PLANNING DRAWING · NOT FOR PERMIT. VERIFY LOCAL CODE, HOA RULES AND UTILITIES (CALL 811) BEFORE BUILDING.</div>
<div style="padding: 10px 14px 14px"><div style="font-size: 9px; letter-spacing: 0.08em; color: {GREY}">SHEET</div><div style="font-size: 13px; font-weight: 600; letter-spacing: 0.04em">{esc(sheet_title.upper())}</div><div style="font-size: 54px; font-weight: 600; line-height: 1.05; margin-top: 6px; letter-spacing: -0.01em">{esc(sheet_no)}</div></div>
</aside>'''

def notes_col(x,y,w,blocks):
    """blocks: list of (heading, html) rendered as an HTML column."""
    inner=''.join(f'<section style="display: flex; flex-direction: column; gap: 4px"><h3 style="margin: 0; font-size: 11.5px; font-weight: 600; letter-spacing: 0.08em; border-bottom: 1.4px solid {INK}; padding-bottom: 3px">{esc(h.upper())}</h3>{b}</section>' for h,b in blocks)
    return f'<div style="position: absolute; left: {x}px; top: {y}px; width: {w}px; display: flex; flex-direction: column; gap: 14px; font-family: {SANS}; font-size: 10.5px; line-height: 1.42; color: {INK}">{inner}</div>'

def keynotes(items):
    return '<ol style="margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 3px">'+''.join(f'<li style="display: grid; grid-template-columns: 22px 1fr; gap: 6px"><span style="display: inline-grid; place-items: center; width: 16px; height: 16px; border: 0.9px solid {INK}; font-size: 9.5px; font-weight: 600">{n}</span><span>{t}</span></li>' for n,t in items)+'</ol>'

def numbered(items):
    return '<ol style="margin: 0; padding-left: 16px; display: flex; flex-direction: column; gap: 2px">'+''.join(f'<li>{t}</li>' for t in items)+'</ol>'

def table(head, rows, widths):
    th=''.join(f'<th style="text-align: left; font-weight: 600; padding: 2px 4px; border-bottom: 1px solid {INK}; width: {w}">{esc(h)}</th>' for h,w in zip(head,widths))
    tr=''.join('<tr>'+''.join(f'<td style="padding: 2px 4px; border-bottom: 0.5px solid #C9D0CE; vertical-align: top">{c}</td>' for c in r)+'</tr>' for r in rows)
    return f'<table style="border-collapse: collapse; width: 100%; font-size: 10px">{"<thead><tr>"+th+"</tr></thead>"}<tbody>{tr}</tbody></table>'

def src(t): return f'<span style="color: {GREY}">Source: {t}</span>'
def pc(): return f'<span style="color: {GREY}">(practical choice)</span>'

def sheet_frame(svg_inner, html_inner, tb):
    return f'''<div style="position: relative; width: {W}px; height: {Hh}px; background: #FFFFFF; overflow: hidden">
<svg width="{W}" height="{Hh}" viewBox="0 0 {W} {Hh}" style="position: absolute; left: 0; top: 0" role="img" aria-label="Construction drawing">{defs()}<rect x="16" y="16" width="{W-32}" height="{Hh-32}" fill="none" stroke="{INK}" stroke-width="2"/>{svg_inner}</svg>
{html_inner}{tb}</div>'''
