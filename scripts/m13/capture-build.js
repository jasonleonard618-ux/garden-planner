/* eslint-disable @typescript-eslint/no-require-imports */
// Usage: node capture.js <baseUrl> <outDir>
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [base, out, only] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });

const LAT = 41.5382, LON = -72.8070;
const mx = 1 / (111320 * Math.cos(LAT * Math.PI / 180)), my = 1 / 110574;
const rect = (cx, cy, wm, hm) => { const x = wm / 2 * mx, y = hm / 2 * my; return [[cx - x, cy - y], [cx + x, cy - y], [cx + x, cy + y], [cx - x, cy + y]]; };
const garden = rect(LON, LAT, 9.144, 7.315);
const place = { label: '48 Sample Lane, Meriden, CT 06450', lat: LAT, lon: LON, zip: '06450', state: 'CT' };
const objects = [
  { id: 't1', type: 'tree', at: [LON - 4 * mx, LAT - 9 * my], heightFt: 40, widthFt: 25, leaves: 'deciduous' },
  { id: 's1', type: 'structure', ring: rect(LON + 9 * mx, LAT + 1 * my, 3, 3), heightFt: 9, label: 'Shed' },
];
const bed = (n, dx, dy, kind, history) => { const c = [LON + dx * mx, LAT + dy * my]; return { id: 'b' + n, n, ring: rect(c[0], c[1], 1.22, 2.44), center: c, kind, history }; };
const site = {
  zip: '06450', state: 'CT', county: 'New Haven',
  zone: { zone: '6b', tempRangeF: '-5 to 0' },
  soil: { mapUnit: 'Cheshire fine sandy loam, 3 to 8 percent slopes', components: [{ name: 'Cheshire', percent: 85, drainage: 'Well drained', hydrologicGroup: 'B', texture: 'fine sandy loam', ph: 5.6, organicMatter: 3 }] },
  frost: { lastSpring: '04/28', firstFall: '10/12', frostFreeDays: 166, station: 'USC00064767', stationName: 'Meriden', distanceMiles: 2.1, source: 'NOAA 1991-2020 normals' },
  wind: { station: 'KMMK', stationName: 'Meriden Markham', distanceMiles: 3.4, period: 'Apr-Oct 2015-2024', calmPercent: 18,
    sectors: ['N','NE','E','SE','S','SW','W','NW'].map((d, i) => ({ dir: d, percent: [8,5,4,9,14,22,20,18][i], strongPercent: [1,0.5,0.4,1,2,4,5,4][i] })), prevailing: 'southwest', strongest: 'west' },
};
const profiles = [
  { id: 'p-new', name: 'Back yard kitchen garden', savedAt: '2026-12-01T15:00:00.000Z', place, garden, objects, imagery: 'usgs',
    beds: { widthFt: 4, lengthFt: 8, pathFt: 3, walkways: [] }, picks: ['tomato', 'pepper', 'lettuce-leaf', 'bush-bean', 'kale', 'cucumber'],
    build: { bed: 'better', fence: 'excellent', drip: true }, goals: { people: 4, use: 'fresh', beds: null, fill: false }, road: 'new', summary: {} },
  { id: 'p-have', name: 'Existing beds', savedAt: '2026-11-20T15:00:00.000Z', place, garden: null, objects, imagery: 'usgs',
    picks: ['tomato', 'spinach', 'pea', 'chard'], road: 'have',
    myBeds: [bed(1, -3, 0, 'raised', { '2026': ['tomato'] }), bed(2, 0, 0, 'raised', { '2025': ['pea'] }), bed(3, 3, 0, 'perennial', {}), bed(4, 6, 0, 'inground', {})],
    summary: {} },
];

function terrainFor(url) {
  const u = new URL(url);
  const bbox = u.searchParams.get('bbox').split(',').map(Number);
  const size = Math.min(200, Math.max(16, Number(u.searchParams.get('size')) || 64));
  const elevation = [];
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) elevation.push(30 + (size - r) * 0.04 + c * 0.01);
  return { cols: size, rows: size, bounds: bbox, elevation };
}

(async () => {
  const browser = await chromium.launch();
  const shots = [];
  async function run(viewport, label, fn) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, timezoneId: 'America/New_York', locale: 'en-US' });
    await ctx.addInitScript((p) => { localStorage.setItem('garden-planner.sites.v1', JSON.stringify(p)); Math.random = (() => { let s = 42; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; })(); }, profiles);
    await ctx.route('**/*', (route) => {
      const url = route.request().url();
      if (!url.startsWith(base)) return route.abort();
      if (url.includes('/api/site')) return route.fulfill({ json: site });
      if (url.includes('/api/surface')) return route.fulfill({ json: { available: false } });
      if (url.includes('/api/terrain')) return route.fulfill({ json: terrainFor(url) });
      if (url.includes('/api/geocode')) return route.fulfill({ json: { places: [place] } });
      if (url.includes('/api/')) return route.fulfill({ json: { places: [] } });
      return route.continue();
    });
    const page = await ctx.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errors.push(m.text()); });
    const snap = async (name) => {
      await page.mouse.move(1, 1);
      await page.waitForTimeout(400);
      await page.waitForFunction(() => !document.querySelector('.busy'), null, { timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(2600); // let flyTo settle
      const file = `${label}-${name}`;
      await page.screenshot({ path: path.join(out, file + '.png') });
      const html = await page.evaluate(() => {
        const c = document.querySelector('.app').cloneNode(true);
        c.querySelectorAll('.map').forEach((m) => { m.innerHTML = ''; });
        return c.outerHTML;
      });
      fs.writeFileSync(path.join(out, file + '.html'), html.replace(/></g, '>\n<'));
      // also the whole panel, unscrolled, as its own picture
      const panel = await page.$('aside.panel');
      if (panel) {
        await page.evaluate(() => { const a = document.querySelector('aside.panel'); a.dataset.h = a.style.cssText; a.style.maxHeight = 'none'; a.style.height = 'auto'; a.style.overflow = 'visible'; a.style.bottom = 'auto'; });
        await panel.screenshot({ path: path.join(out, file + '-panel.png') }).catch(() => {});
        await page.evaluate(() => { const a = document.querySelector('aside.panel'); a.style.cssText = a.dataset.h; delete a.dataset.h; });
      }
      shots.push(file);
    };
    await page.goto(base + '/plan', { waitUntil: 'load' });
    await fn(page, snap);
    if (errors.length) fs.writeFileSync(path.join(out, label + '-errors.txt'), errors.join('\n'));
    await ctx.close();
  }
  const next = (page) => page.click('.stepnav .btn.primary');
  async function toBuild(page) {
    await page.click('text=Back yard kitchen garden');
    await page.click('text=Fix what the data missed').catch(() => {});
    for (let i = 0; i < 5; i++) { await next(page); await page.waitForTimeout(300); }
  }
  await run({ width: 1440, height: 900 }, 'desk', async (page, snap) => { await toBuild(page); await snap('build'); });
  await run({ width: 1440, height: 900 }, 'variants', async (page, snap) => {
    await toBuild(page);
    await page.click('[role=radiogroup][aria-label="What matters most to you?"] >> text=Lowest cost');
    await page.click('[role=radiogroup][aria-label="Critters, up to"] >> text=Rabbits');
    await snap('lowest-rabbits');
    await page.click('[role=radiogroup][aria-label="Or not sure"] >> text=None seen yet');
    await snap('none');
    await page.click('[role=radiogroup][aria-label="Beds this spring"] >> text=Start with 4');
    await snap('four');
  });
  await run({ width: 1440, height: 1500 }, 'drawers', async (page, snap) => {
    await toBuild(page);
    for (const [name, line] of [['beds', 'Beds and soil'], ['fence', 'Fence and gate'], ['water', 'Water'], ['paths', 'Paths']]) {
      await page.locator('.m8-line', { hasText: line }).first().getByText('Change').click();
      await page.waitForTimeout(800);
      await snap('drawer-' + name);
      await page.click('.m8-drawer >> text=Close');
    }
    await page.locator('.m8-who-row').getByText('Change').click();
    await page.locator('[role=radiogroup][aria-label="Fence and gate"] >> text=Hire it out').click();
    await snap('drawer-who');
    await page.click('.m8-drawer >> text=Close');
    await snap('hired-project');
  });
  await run({ width: 1440, height: 1700 }, 'ready', async (page, snap) => {
    await toBuild(page);
    await page.click('.m8-act >> text=Go to Get ready');
    await snap('ready-sample');
    await page.locator('[role=radiogroup][aria-label="Crew size"] >> text=1').click();
    await snap('ready-one');
    await page.locator('[role=radiogroup][aria-label="Crew size"] >> text=2').click();
    await page.click('.m8-tabs >> text=Your project');
    await page.locator('.m8-who-row').getByText('Change').click();
    await page.locator('[role=radiogroup][aria-label="Fence and gate"] >> text=Hire it out').click();
    await page.click('.m8-drawer >> text=Close');
    await page.click('.m8-act >> text=Go to Get ready');
    await snap('ready-hired');
  });
  await run({ width: 1440, height: 1800 }, 'buildit', async (page, snap) => {
    await toBuild(page);
    await page.click('.m8-act >> text=Go to Get ready');
    await page.click('.m8-act >> text=Go to Build it').catch(() => {});
    await page.waitForTimeout(500);
    await snap('buildit-w1');
    await page.locator('.m8-wk li button').nth(1).click();
    await snap('buildit-w2');
    await page.locator('.m8-wk li button').last().click();
    await snap('buildit-last');
  });
  await run({ width: 1440, height: 1500 }, 'finish', async (page, snap) => {
    await toBuild(page);
    await page.click('.m8-tabs >> text=Finish and plant');
    await page.waitForTimeout(400);
    await snap('finish-start');
    const boxes = page.locator('.m8-finish [role=checkbox]');
    const n = await boxes.count();
    for (let i = 0; i < n; i++) if (i !== 5 && i !== 8) await boxes.nth(i).click();
    await snap('finish-open');
    await boxes.nth(5).click(); await boxes.nth(8).click();
    await snap('finish-done');
  });
  await run({ width: 1440, height: 1500 }, 'grow', async (page, snap) => {
    await toBuild(page);
    await page.click('[role=radiogroup][aria-label="Beds this spring"] >> text=Start with 4');
    await page.click('.m8-tabs >> text=Finish and plant');
    await page.click('.m8-act >> text=Plant, keep the list').catch(async () => { await page.click('.m8-act >> text=Open Grow'); });
    await page.waitForTimeout(800);
    await snap('grow-four');
  });
  await run({ width: 390, height: 844 }, 'phone2', async (page, snap) => {
    await toBuild(page);
    await page.click('.m8-act >> text=Go to Get ready'); await snap('ready');
    await page.click('.m8-act >> text=Go to Build it'); await page.waitForTimeout(400); await snap('buildit');
    await page.click('.m8-tabs >> text=Finish and plant').catch(() => {}); await page.waitForTimeout(400); await snap('finish');
  });
  await run({ width: 390, height: 844 }, 'phone', async (page, snap) => { await toBuild(page); await snap('build'); });
  await browser.close();
  console.log(shots.join('\n'));
})();
