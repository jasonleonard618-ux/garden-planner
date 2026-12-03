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
      return [...new Set(out)];
    });
    for (const m of probs) { console.log(JSON.stringify({sheet: n, code: 'S-LABELS', message: m})); bad++; }
  }
  await b.close(); process.exit(bad ? 1 : 0);
})();
