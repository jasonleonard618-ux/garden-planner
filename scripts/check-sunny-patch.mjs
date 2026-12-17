// Sunny-patch search checks (M16, frame LS-02). Run: npm run test:patch
import assert from "node:assert/strict";
import { sunnyPatches, roomFor } from "../src/lib/sunnypatch.ts";
import { fromMerc } from "../src/lib/geo.ts";
let n = 0; const test = (name, fn) => { fn(); n++; console.log("ok", name); };

// A 60 × 60 m grid of 1 m cells around mercator (0, 0). Ground and roofs flat; hours default 2.
const cols = 60, rows = 60, cell = 1, bounds = [0, 0, 60, 60];
const mk = () => ({ cols, rows, bounds, cell, surface: new Array(cols * rows).fill(0), ground: new Array(cols * rows).fill(0), kind: new Array(cols * rows).fill(0) });
const at = (c, r) => r * cols + c;
const hours = new Float32Array(cols * rows).fill(2);
const paint = (h, c0, r0, c1, r1) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) hours[at(c, r)] = h; };
// Garden outline: 10 × 10 m at the west side (cells 10..19), shady.
const ringM = [[10, 20], [20, 20], [20, 30], [10, 30]];
const garden = ringM.map(([x, y]) => fromMerc([x, 60 - y]));
const [lon, lat] = fromMerc([15, 30]);

test("a 5 × 5 m open patch with 7 hours is found, with its size, direction and room for tanks", () => {
  hours.fill(2); paint(7, 40, 20, 44, 24);            // east of the garden
  const g = mk(); const out = sunnyPatches(g, [], lat, lon, hours, garden, { radiusM: 40 });
  assert.equal(out.length, 1);
  assert.equal(out[0].reaches6, true);
  assert.ok(Math.abs(out[0].hours - 7) < 0.01);
  assert.ok(out[0].areaSqFt > 250 && out[0].areaSqFt < 290, `area ${out[0].areaSqFt}`);   // 25 m² = 269 sq ft
  assert.equal(out[0].dir, "east");
  assert.deepEqual(roomFor(269), { tanks: 11, pots: 67 });
});
test("a patch under 6 hours is listed as short, one under 5 hours is not listed", () => {
  hours.fill(2); paint(5.3, 40, 20, 44, 24); paint(3, 40, 40, 44, 44);
  const out = sunnyPatches(mk(), [], lat, lon, hours, garden, { radiusM: 40 });
  assert.equal(out.length, 1); assert.equal(out[0].reaches6, false);
});
test("buildings and trees block cells, and a patch too small for one tank is dropped", () => {
  hours.fill(2); paint(7, 40, 20, 44, 24);
  const g = mk(); for (let r = 20; r <= 24; r++) for (let c = 40; c <= 44; c++) g.kind[at(c, r)] = 1;
  assert.equal(sunnyPatches(g, [], lat, lon, hours, garden).length, 0);
  hours.fill(2); paint(7, 40, 20, 41, 21);           // 2 × 2 m = 43 sq ft: room for one tank at 24 sq ft
  assert.equal(sunnyPatches(mk(), [], lat, lon, hours, garden).length, 1);
  hours.fill(2); paint(7, 40, 20, 40, 21);           // 2 m² = 21 sq ft
  assert.equal(sunnyPatches(mk(), [], lat, lon, hours, garden).length, 0);
});
test("the search stays within the radius and outside the garden's own outline", () => {
  hours.fill(2); paint(7, 10, 20, 19, 29);           // inside the outline (rows 20 to 29 = mercator y 30 to 40)
  paint(7, 52, 52, 56, 56);                           // far corner, about 45 m away
  assert.equal(sunnyPatches(mk(), [], lat, lon, hours, garden, { radiusM: 30 }).length, 0);
});
test("the sunniest patch comes first, and patches reaching 6 hours rank above shorter ones", () => {
  hours.fill(2); paint(5.4, 30, 20, 34, 24); paint(6.5, 40, 35, 44, 39); paint(8, 30, 45, 34, 49);
  const out = sunnyPatches(mk(), [], lat, lon, hours, garden, { radiusM: 40 });
  assert.deepEqual(out.map((p) => Math.round(p.hours * 10) / 10), [8, 6.5, 5.4]);
  assert.deepEqual(out.map((p) => p.id), ["A", "B", "C"]);
});
console.log(`${n} of 5 sunny-patch checks pass`);
