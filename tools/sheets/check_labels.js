// S-LABELS: no two pieces of text overlap, nothing runs off the sheet or into the title block.
// node check_labels.js DIR NAME...   -> prints problems as JSON lines, exit 1 if any.
const {chromium} = require('playwright');
(async () => {
  const [dir, ...names] = process.argv.slice(2);
  const px = process.env.HTTPS_PROXY; const b = await chromium.launch(px ? {proxy: {server: px}} : {});
  const p = await b.newPage({viewport: {width: 1800, height: 1200}});
  let bad = 0;
  for (const n of names) {
    await p.goto('file://' + dir + '/' + n + '.dc.html'); await p.waitForTimeout(700);
    const probs = await p.evaluate(() => {
      const FRAME = {l: 16, t: 16, r: 1784, b: 1184}, TB = 1556, TOL = 1.0;
      const items = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let k = 0;
      while (w.nextNode()) {
        const t = w.currentNode; const s = t.textContent.trim(); if (!s) continue;
        const r = document.createRange(); r.selectNodeContents(t);
        for (const q of r.getClientRects()) if (q.width > 0.5 && q.height > 0.5) items.push({id: k, s: s.slice(0, 40), l: q.left, t: q.top, r: q.right, b: q.bottom});
        k++;
      }
      const out = [];
      for (const a of items) {
        if (a.l < FRAME.l - TOL || a.t < FRAME.t - TOL || a.r > FRAME.r + TOL || a.b > FRAME.b + TOL) out.push(`"${a.s}" runs off the sheet`);
        else if (a.l < TB - TOL && a.r > TB + TOL) out.push(`"${a.s}" runs into the title block`);
      }
      for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
        const a = items[i], c = items[j]; if (a.id === c.id) continue;
        const ox = Math.min(a.r, c.r) - Math.max(a.l, c.l), oy = Math.min(a.b, c.b) - Math.max(a.t, c.t);
        if (ox > TOL && oy > Math.max(TOL, 0.25 * Math.min(a.b - a.t, c.b - c.t))) out.push(`"${a.s}" overlaps "${c.s}"`);
      }
      // S-LEADERS (Jason's redline 2026-12-03, typical on all sheets): no leader line crosses any text
      const hit = (x1, y1, x2, y2, r) => {
        let t0 = 0, t1 = 1; const dx = x2 - x1, dy = y2 - y1;
        for (const [p, q] of [[-dx, x1 - r.l], [dx, r.r - x1], [-dy, y1 - r.t], [dy, r.b - y1]]) {
          if (Math.abs(p) < 1e-9) { if (q < 0) return false; continue; }
          const t = q / p; if (p < 0) { if (t > t1) return false; if (t > t0) t0 = t; } else { if (t < t0) return false; if (t < t1) t1 = t; }
        }
        return t1 - t0 > 1e-6;
      };
      for (const pl of document.querySelectorAll('polyline.ldr')) {
        const pts = pl.getAttribute('points').trim().split(/\s+/).map(p => p.split(',').map(Number));
        for (let i = 0; i + 1 < pts.length; i++) {
          const [x1, y1] = pts[i], [x2, y2] = pts[i + 1];
          for (const a of items) {
            const r = {l: a.l + 1, t: a.t + 1.5, r: a.r - 1, b: a.b - 1.5};
            if (r.r > r.l && r.b > r.t && hit(x1, y1, x2, y2, r)) out.push(`S-LEADERS: a leader from (${x1.toFixed(0)}, ${y1.toFixed(0)}) crosses "${a.s}"`);
          }
        }
      }
      return [...new Set(out)];
    });
    for (const m of probs) { console.log(JSON.stringify({sheet: n, code: 'S-LABELS', message: m})); bad++; }
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
