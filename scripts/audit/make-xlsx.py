"""Editable price sheet from docs/cost-audit-sample.csv. Run: python3 scripts/audit/make-xlsx.py <out.xlsx>"""
import csv, sys
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter as L
rows = list(csv.DictReader(open('docs/cost-audit-sample.csv')))
wb = Workbook(); ws = wb.active; ws.title = 'Sample prices'
ws['A1'] = 'Hortara sample garden: type the Home Depot price in the yellow column (price for ONE unit, as the store sells it, before tax). Total recalculates.'
ws['A1'].font = Font(bold=True)
ws['A2'] = 'Store / date checked:'; ws['B2'].fill = PatternFill('solid', fgColor='FFF2CC')
H = ['Scope','Item','Unit','Qty','App price each','App total','HD price each (type here)','HD item / SKU / length (note)','Total at HD price','Total used','Change','Status now','How the quantity is worked out']
for i,h in enumerate(H,1):
    c = ws.cell(row=4,column=i,value=h); c.font = Font(bold=True,color='FFFFFF'); c.fill = PatternFill('solid',fgColor='2F4F3A'); c.alignment = Alignment(wrap_text=True,vertical='top')
r0 = 5
for k,r in enumerate(rows):
    n = r0+k
    ws.cell(n,1,r['scope']); ws.cell(n,2,r['item']); ws.cell(n,3,r['unit']); ws.cell(n,4,float(r['qty']))
    ws.cell(n,5,float(r['unit price'])); ws.cell(n,6,f'=D{n}*E{n}')
    ws.cell(n,7).fill = PatternFill('solid',fgColor='FFF2CC'); ws.cell(n,8).fill = PatternFill('solid',fgColor='FFF2CC')
    ws.cell(n,9,f'=IF(G{n}="","",D{n}*G{n})'); ws.cell(n,10,f'=IF(G{n}="",F{n},I{n})'); ws.cell(n,11,f'=J{n}-F{n}')
    ws.cell(n,12,r['status']); ws.cell(n,13,r['quantity rule'])
    for c in (5,7): ws.cell(n,c).number_format = '$#,##0.00'
    for c in (6,9,10,11): ws.cell(n,c).number_format = '$#,##0.00'
last = r0+len(rows)-1; t = last+2
ws.cell(t,2,'Total').font = Font(bold=True)
for c in (6,10,11): ws.cell(t,c,f'=SUM({L(c)}{r0}:{L(c)}{last})').number_format = '$#,##0.00'; ws.cell(t,c).font = Font(bold=True)
ws.cell(t+1,2,'Lines with an HD price entered'); ws.cell(t+1,10,f'=COUNT(G{r0}:G{last})&" of {len(rows)}"')
for col,w in zip('ABCDEFGHIJKLM',[8,48,22,7,12,12,16,34,14,14,12,30,50]): ws.column_dimensions[col].width = w
ws.freeze_panes = 'C5'; ws.row_dimensions[4].height = 45
wb.save(sys.argv[1])
