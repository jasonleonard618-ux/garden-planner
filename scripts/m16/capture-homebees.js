/* eslint-disable @typescript-eslint/no-require-imports */
// Usage: node capture-homebees.js <baseUrl> <outDir> [tag]   (mocked data, no network)
const { chromium } = require('playwright');
const fs = require('fs'); const path = require('path');
const [base, out, tag = 'a'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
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
  for (const [label, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, timezoneId: 'America/New_York', locale: 'en-US' });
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
    await page.goto(base + '/?intro=0', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(out, `${tag}-${label}-home-1.png`) });
    for (const [i, y] of [[2, 0.9], [3, 1.9], [4, 3.2]]) { await page.evaluate((f) => window.scrollTo(0, innerHeight * f), y); await page.waitForTimeout(900); await page.screenshot({ path: path.join(out, `${tag}-${label}-home-${i}.png`) }); }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight)); await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(out, `${tag}-${label}-home-5.png`) });
    // intro
    await page.evaluate(() => sessionStorage.clear()); await page.goto(base + '/', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1900);
    await page.screenshot({ path: path.join(out, `${tag}-${label}-intro.png`) });
    // bees
    await page.goto(base + '/plan', { waitUntil: 'domcontentloaded' }); await page.waitForTimeout(1500);
    await page.evaluate(() => (document.querySelector('.bees-btn') && getComputedStyle(document.querySelector('.bees-btn')).display !== 'none' ? document.querySelector('.bees-btn') : [...document.querySelectorAll('.tabbar button')].pop()).click()).catch((e) => errors.push(String(e)));
    await page.waitForTimeout(800);
    for (const t of ['Flowers', 'Wild bees', 'Hive spot', 'Rules', 'Hive kit']) {
      await page.click(`.panel >> text=${t}`, { timeout: 3000 }).catch(() => {}); await page.waitForTimeout(500);
      await page.screenshot({ path: path.join(out, `${tag}-${label}-bees-${t.replace(' ', '')}.png`) });
    }
    console.log(label, errors.length ? errors : 'ok'); await ctx.close();
  }
  await browser.close();
})();
