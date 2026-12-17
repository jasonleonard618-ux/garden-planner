/* eslint-disable @typescript-eslint/no-require-imports */
// Usage: node capture-sunmap.js <baseUrl> <outDir>   (mocked address, site and height data; no network)
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const [base, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const place = { label: '48 Sample Lane, Meriden, CT 06450', lat: 41.5382, lon: -72.807, zip: '06450', state: 'CT' };
const site = { zip: '06450', state: 'CT', county: 'New Haven', zone: null, soil: null, frost: null, wind: null };
function terrainFor(url) {
  const u = new URL(url); const bbox = u.searchParams.get('bbox').split(',').map(Number);
  const size = Math.min(200, Math.max(16, Number(u.searchParams.get('size')) || 64)); const elevation = [];
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) elevation.push(30 + (size - r) * 0.04 + c * 0.01);
  return { cols: size, rows: size, bounds: bbox, elevation };
}
(async () => {
  const browser = await chromium.launch();
  for (const [label, viewport] of [['desktop', { width: 1366, height: 820 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport, timezoneId: 'America/New_York', locale: 'en-US', acceptDownloads: true });
    await ctx.route('**/*', (route) => {
      const url = route.request().url();
      if (!url.startsWith(base)) return route.abort();
      if (url.includes('/api/site')) return route.fulfill({ json: site });
      if (url.includes('/api/surface')) return route.fulfill({ json: { available: false } });
      if (url.includes('/api/terrain')) return route.fulfill({ json: terrainFor(url) });
      if (url.includes('/api/')) return route.fulfill({ json: { places: [place] } });
      return route.continue();
    });
    const page = await ctx.newPage(); const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(base + '/sun?s=test', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(out, `${label}-1-start.png`) });
    await page.fill('input', '48 Sample Lane Meriden');
    await page.waitForTimeout(800);
    await page.keyboard.press('Enter');
    await page.waitForSelector('text=Share your sun', { timeout: 90000 }).catch((e) => errors.push('no result: ' + e.message));
    await page.waitForTimeout(3000);
    await page.screenshot({ path: path.join(out, `${label}-2-result.png`) });
    const dl = page.waitForEvent('download', { timeout: 15000 }).catch(() => null);
    await page.click('text=Download card').catch((e) => errors.push(String(e)));
    const d = await dl; if (d) await d.saveAs(path.join(out, `${label}-card.png`)); else errors.push('no download');
    console.log(label, errors.length ? errors : 'ok');
    await ctx.close();
  }
  await browser.close();
})();
