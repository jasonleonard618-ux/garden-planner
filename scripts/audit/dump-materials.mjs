// Cost audit (2026-12-17): prints every priced line of the sample garden for chosen options. Run: node --experimental-strip-types --no-warnings scripts/audit/dump-materials.mjs
import { gardenTakeoff } from "../../src/lib/gardenTakeoff.ts";
import { fitBeds, DEFAULT_BEDS } from "../../src/lib/beds.ts";
const LAT = 41.5382, LON = -72.807;
const kx = 111320 * Math.cos((LAT * Math.PI) / 180) * 3.28084, ky = 110574 * 3.28084;
const ll = (x, y) => [LON + x / kx, LAT + y / ky];
const outline = [ll(-15, -12), ll(15, -12), ll(15, 12), ll(-15, 12)];
const site = { id: "p-new", name: "Back yard kitchen garden", state: "CT", zip: "06450", bedWidthFt: 4, bedLengthFt: 8 };
const beds = fitBeds(outline, { ...DEFAULT_BEDS, gateGapFt: 54 / 12 - 3 }).beds;
const base = { bed: "better", fence: "excellent", drip: true };
const runs = JSON.parse(process.argv[2] ?? '[{"name":"sample"}]');
const out = [];
for (const r of runs) {
  const g = gardenTakeoff(site, outline, beds, { ...base, ...(r.c ?? {}) }, "2026-12-08");
  out.push({ name: r.name, beds: beds.length, total: g.takeoff.cost.totalUsd, byScope: g.takeoff.cost.byScope,
    lines: g.takeoff.cost.lines.map((l) => ({ sku: l.sku, item: l.item, qty: l.qty, unit: l.unit, unitUsd: l.unitUsd, extUsd: l.extUsd, scope: l.scope, ph: !!l.price?.placeholder, ch: l.price?.channel, src: l.price?.source, asOf: l.price?.asOf })),
    counts: g.takeoff.counts.map((c) => ({ sku: c.sku, item: c.item, qty: c.qty, from: c.from })),
    packs: g.takeoff.packs.map((k) => ({ key: k.key, member: k.member, species: k.species, boards: k.boards?.length, byLength: k.byLength, pieces: k.boards?.reduce((s, b) => s + b.pieces.length, 0) })) });
}
console.log(JSON.stringify(out, null, 1));
