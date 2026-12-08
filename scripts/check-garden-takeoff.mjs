// Checks that the Build screen, bid form and printed plan read one takeoff (M11). Run: npm run test:takeoff
import assert from "node:assert/strict";
import { migrateGardenFile } from "../src/lib/gardenFile.ts";
import { gardenTakeoff, modelFileFor, modelFileFromProfile, priceOf, SCOPES } from "../src/lib/gardenTakeoff.ts";
import { inputHash, takeoff } from "../src/model/takeoff.ts";

// The sample garden: 30 × 24 ft at 48 Sample Lane, Meriden CT, beds 4 × 8 ft with 3 ft paths, 1½ ft from the edge.
// `beds`: 6 beds with a walkway column in the middle, so the gate path is wide enough (gate + 6 in).
// `tight`: all 8 beds with 3 ft paths everywhere, which fails the gate path rule.
const LAT = 41.5382, LON = -72.807;
const kx = 111320 * Math.cos((LAT * Math.PI) / 180) * 3.28084, ky = 110574 * 3.28084;
const ll = (x, y) => [LON + x / kx, LAT + y / ky];
const rect = (x0, y0, w, l) => [ll(x0, y0), ll(x0 + w, y0), ll(x0 + w, y0 + l), ll(x0, y0 + l)];
const outline = rect(-15, -12, 30, 24);
const beds = [], tight = [];
for (const [r, y0] of [[0, -10.5], [1, 0.5]]) for (let i = 0; i < 4; i++) {
  tight.push({ n: tight.length + 1, ring: rect(-13.5 + i * 7, y0, 4, 8) });
  if (i !== 2) beds.push({ n: beds.length + 1, ring: rect(-13.5 + i * 7, y0, 4, 8) });
}
const place = { label: "48 Sample Lane, Meriden, CT 06450", lat: LAT, lon: LON, zip: "06450", state: "CT" };
const choices = { bed: "better", fence: "excellent", drip: true };
const site = { id: "p-new", name: "Back yard kitchen garden", state: "CT", zip: "06450", bedWidthFt: 4, bedLengthFt: 8 };
const TODAY = "2026-12-08";

let n = 0;
const test = (name, fn) => { fn(); n++; console.log("ok", name); };
const near = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-6, `${msg}: ${a} vs ${b}`);

test("one total: screen, shopping list, bid and takeoff agree, rounded once", () => {
  const g = gardenTakeoff(site, outline, beds, choices, TODAY);
  assert.equal(g.total, Math.round(g.takeoff.cost.totalUsd));
  near(g.groups.reduce((s, x) => s + x.subtotal, 0), g.takeoff.cost.totalUsd, "shopping list subtotals add up to the takeoff");
  near(g.groups.flatMap((x) => x.lines).reduce((s, l) => s + l.ext, 0), g.takeoff.cost.totalUsd, "line items add up to the takeoff");
  near(g.bid.base, g.takeoff.cost.totalUsd, "base bid = takeoff total");
  assert.deepEqual(g.bid.alternates, [], "A6: no alternates chosen = base bid only");
  assert.equal(g.gate, "render", g.findings.filter((f) => f.severity === "error").map((f) => f.message).join("; "));
});

test("a saved v2 garden becomes the same model file the Build screen prices", () => {
  const v1 = { id: "p-new", name: "Back yard kitchen garden", savedAt: "2026-12-01T15:00:00.000Z", place, garden: outline, objects: [], imagery: "usgs",
    beds: { widthFt: 4, lengthFt: 8, pathFt: 3, walkways: [] }, picks: [], build: choices, road: "new", summary: { site: { state: "CT" } } };
  const saved = migrateGardenFile(structuredClone(v1));
  const fromSaved = { ...modelFileFromProfile(saved, beds), savedAt: "" };
  const fromScreen = modelFileFor(site, outline, beds, choices);
  assert.equal(inputHash(fromSaved), inputHash(fromScreen));
  assert.equal(takeoff(fromSaved).cost.totalUsd, takeoff(fromScreen).cost.totalUsd);
});

test("the sample garden reads the model: CT frost 42 in, fence posts drawn = posts counted, drip", () => {
  const g = gardenTakeoff(site, outline, beds, choices, TODAY);
  assert.equal(g.file.frost.depthIn, 42);
  assert.equal(g.fence.postCount, g.takeoff.fence.posts.length);
  assert.equal(g.fence.posts.length, g.fence.postCount);
  assert.equal(g.file.water, "drip");
  assert.deepEqual(g.groups.map((x) => x.key), ["beds", "soil", "paths", "fence", "water"]);
});

test("option prices on the screen are the same takeoff with one choice swapped", () => {
  const g = gardenTakeoff(site, outline, beds, choices, TODAY);
  const sub = (k) => g.groups.find((x) => x.key === k)?.subtotal ?? 0;
  near(priceOf(site, outline, beds, choices, SCOPES.fence), sub("fence"), "fence card");
  near(priceOf(site, outline, beds, choices, SCOPES.water), sub("water"), "drip card");
  near(priceOf(site, outline, beds, choices, SCOPES.beds), sub("beds") + sub("soil"), "bed material card");
  const best = gardenTakeoff(site, outline, beds, { ...choices, bed: "best" }, TODAY);
  near(priceOf(site, outline, beds, { ...choices, bed: "best" }, SCOPES.beds), best.groups.filter((x) => x.key === "beds" || x.key === "soil").reduce((s, x) => s + x.subtotal, 0), "Best bed level");
});

test("watering and the hive stand come from the same takeoff", () => {
  const hand = gardenTakeoff(site, outline, beds, { ...choices, drip: false, water: "hand" }, TODAY);
  assert.ok(!hand.groups.some((x) => x.key === "water"));
  const soaker = gardenTakeoff(site, outline, beds, { ...choices, drip: false, water: "soaker" }, TODAY);
  assert.equal(soaker.groups.find((x) => x.key === "water").lines[0].qty, 6);
  const hive = gardenTakeoff(site, outline, beds, { ...choices, hives: 1 }, TODAY);
  near(hive.takeoff.cost.totalUsd - gardenTakeoff(site, outline, beds, choices, TODAY).takeoff.cost.totalUsd, 98, "H-101 hive stand");
  assert.equal(hive.groups.at(-1).key, "hive");
});

test("stock tanks, pine and in-ground beds price through the model", () => {
  for (const mat of ["tank", "pine", "ground"]) {
    const g = gardenTakeoff(site, outline, beds, { ...choices, mat }, TODAY);
    assert.ok(g.total > 0, mat);
    assert.equal(g.file.beds[0].type.kind, mat === "tank" ? "stockTank" : mat === "ground" ? "inGround" : "wood");
  }
});

test("a validation error blocks the bid form and printed plan", () => {
  const off = [...beds.slice(0, 5), { n: 6, ring: rect(13, 0.5, 4, 8) }];   // bed 6 hangs off the east edge
  const g = gardenTakeoff(site, outline, off, choices, TODAY);
  assert.equal(g.gate, "blocked");
  assert.ok(g.findings.some((f) => f.severity === "error" && f.code === "G-INSIDE"));
});

test("gate: placed on the widest gap of the south side (D10 default); 3 ft paths alone fail the gate + 6 in rule", () => {
  const g = gardenTakeoff(site, outline, beds, choices, TODAY);
  assert.ok(Math.abs(g.file.fence.gate.centerIn - 17.5 * 12) < 1, `gate centre ${g.file.fence.gate.centerIn}`);   // middle of the walkway, from the SW corner
  const t = gardenTakeoff(site, outline, tight, choices, TODAY);
  assert.equal(t.gate, "blocked");
  assert.deepEqual(t.findings.filter((f) => f.severity === "error").map((f) => f.code), ["G-GATE-PATH", "G-GATE-SWING"]);
  assert.equal(gardenTakeoff(site, outline, tight, { ...choices, fence: "none" }, TODAY).gate, "render", "no fence, no gate rule");
});

console.log(`${n} of ${n} garden takeoff checks pass`);
