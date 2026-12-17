// Low-sun path checks (M16). Run: npm run test:lowsun
import assert from "node:assert/strict";
import { BANDS, bandFor, dli, lightVerdict, LIGHT_CROPS, FULL_SUN_HRS, electricalFacts, PPFD_STEPS, HOUR_STEPS } from "../src/data/lowsun.ts";
let n = 0; const test = (name, fn) => { fn(); n++; console.log("ok", name); };
const near = (a, b, e = 0.05) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test("DLI worked example: 200 µmol for 16 h = 11.5 mol/m²/day (Virginia Tech SPES-720)", () => { near(dli(200, 16), 11.52); near(dli(100, 12), 4.32); near(dli(250, 16), 14.4); });
test("the bands cover every hour count, and 6 hours is full sun", () => {
  assert.equal(FULL_SUN_HRS, 6);
  assert.deepEqual([0, 1.9, 2, 3.9, 4, 5.9, 6, 12].map((h) => BANDS[bandFor(h)].key), ["lt2", "lt2", "2to4", "2to4", "4to6", "4to6", "6plus", "6plus"]);
  assert.equal(BANDS[bandFor(null)].key, "2to4");
});
test("the verdict matches the storyboard: lights alone, a boost, or can't carry", () => {
  const crop = (nm) => LIGHT_CROPS.find((c) => c.name === nm);
  assert.equal(lightVerdict(dli(200, 16), crop("Lettuce")).tone, "mid");   // 11.5 vs 12 low end
  assert.equal(lightVerdict(dli(250, 16), crop("Lettuce")).tone, "ok");    // 14.4 >= 12
  assert.equal(lightVerdict(dli(250, 16), crop("Tomato")).tone, "mid");    // 14.4 is 72% of 20
  assert.equal(lightVerdict(dli(100, 12), crop("Tomato")).tone, "no");     // 4.3 is under 60% of 20
});
test("no setting reaches a fruiting crop on lights alone", () => {
  const max = Math.max(...PPFD_STEPS) * Math.max(...HOUR_STEPS) * 3600 / 1e6;
  assert.ok(max < LIGHT_CROPS.find((c) => c.name === "Tomato").lo);
});
test("electrician rules follow the state: CT, NY, MA, RI, then a pointer for any other", () => {
  assert.equal(electricalFacts("CT").name, "Connecticut");
  assert.match(electricalFacts("ny").lines[0], /municipality/);
  assert.match(electricalFacts("MA").lines[0], /Board of State Examiners/);
  assert.ok(electricalFacts("RI").lines.some((l) => /owner-occupied/.test(l)));
  assert.match(electricalFacts("TX").lines[0], /building office/);
  assert.match(electricalFacts(null).name, /state/);
});
console.log(`${n} of 5 low-sun checks pass`);
