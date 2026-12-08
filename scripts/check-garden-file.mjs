// Checks for the saved garden file v2 (M10). Run: npm run test:file
import assert from "node:assert/strict";
import { migrateGardenFile, migrateAll, openStepId, stoppedAt, STEP_NAMES, GardenFileError } from "../src/lib/gardenFile.ts";

const place = { label: "48 Sample Lane, Meriden, CT 06450", lat: 41.5382, lon: -72.807, zip: "06450", state: "CT" };
const garden = [[-72.8071, 41.5381], [-72.8069, 41.5381], [-72.8069, 41.5383], [-72.8071, 41.5383]];
// A plan exactly as the live site (v1) saves it: no version number, no progress.
const v1New = {
  id: "p-new", name: "Back yard kitchen garden", savedAt: "2026-12-01T15:00:00.000Z", place, garden, objects: [], imagery: "usgs",
  beds: { widthFt: 4, lengthFt: 8, pathFt: 3, walkways: [] }, picks: ["tomato", "pepper"],
  build: { bed: "better", fence: "excellent", drip: true }, goals: { people: 4, use: "fresh", beds: null, fill: false }, road: "new", summary: {},
};
const v1Have = {
  id: "p-have", name: "Existing beds", savedAt: "2026-11-20T15:00:00.000Z", place, garden: null, objects: [], imagery: "usgs", picks: ["pea"], road: "have",
  myBeds: [{ id: "b1", n: 1, ring: garden, center: [-72.807, 41.5382], kind: "raised", history: { 2026: ["tomato"] } }], summary: {},
};
const LABEL = { 0: "Address", 1: "Sun", 2: "Goals", 3: "Beds", 4: "Plants", 5: "Layout", 6: "Build", 7: "Grow", 8: "Save", 9: "Your beds", 10: "Last year" };
let n = 0;
const test = (name, fn) => { fn(); n++; console.log("ok", name); };

test("old plan opens as v2 and keeps every v1 field", () => {
  const f = migrateGardenFile(structuredClone(v1New));
  assert.equal(f.schemaVersion, 2);
  for (const [k, v] of Object.entries(v1New)) assert.deepEqual(f[k], v, k);
  assert.equal(f.createdAt, v1New.savedAt);
  assert.deepEqual(f.progress, { step: "sun", finished: true });
  assert.equal(openStepId(f), 1, "a finished old plan opens at Sun, as before");
  assert.equal(stoppedAt(f, LABEL), null);
});

test("old returning-gardener plan opens at Your beds, as before", () => {
  const f = migrateGardenFile(structuredClone(v1Have));
  assert.equal(openStepId(f), 9);
});

test("re-saving is stable: v2 read again is unchanged", () => {
  const f = migrateGardenFile(structuredClone(v1New));
  assert.deepEqual(migrateGardenFile(JSON.parse(JSON.stringify(f))), f);
});

test("steel bed kit reads as stock tank; missing fields get defaults", () => {
  const f = migrateGardenFile({ id: "x", name: "", savedAt: "2026-01-01T00:00:00Z", place, garden: null, build: { bed: "good", fence: "good", drip: false, mat: "steel" } });
  assert.equal(f.build.mat, "tank");
  assert.deepEqual(f.objects, []);
  assert.equal(f.imagery, "usgs");
  assert.deepEqual(f.summary, {});
  assert.equal(f.name, "48 Sample Lane");
  assert.deepEqual(f.progress, { step: "address", finished: false });
  assert.equal(openStepId(f), 0);
});

test("half-finished v2 plan reopens at the step it stopped on", () => {
  const f = migrateGardenFile({ ...v1New, schemaVersion: 2, createdAt: "2026-11-01T00:00:00Z", progress: { step: "layout", finished: false } });
  assert.equal(f.createdAt, "2026-11-01T00:00:00Z");
  assert.equal(openStepId(f), 5);
  assert.equal(stoppedAt(f, LABEL), "Layout");
});

test("a step it can't show yet falls back to the furthest one it can", () => {
  const noOutline = migrateGardenFile({ ...v1New, garden: null, schemaVersion: 2, createdAt: "x", progress: { step: "plants", finished: false } });
  assert.equal(openStepId(noOutline), 0);
  const noBeds = migrateGardenFile({ ...v1Have, myBeds: [], schemaVersion: 2, createdAt: "x", progress: { step: "lastyear", finished: false } });
  assert.equal(openStepId(noBeds), 9);
  const offRoad = migrateGardenFile({ ...v1Have, schemaVersion: 2, createdAt: "x", progress: { step: "build", finished: false } });
  assert.equal(openStepId(offRoad), 9, "Build is not on the returning road");
  const bogus = migrateGardenFile({ ...v1New, schemaVersion: 2, createdAt: "x", progress: { step: "save", finished: false } });
  assert.equal(bogus.progress.step, "sun", "Save is never where someone stopped");
});

test("every step name maps to a step id", () => {
  assert.equal(STEP_NAMES.length, Object.keys(LABEL).length);
});

test("a file from a newer planner, or not a garden, is refused with a readable sentence", () => {
  assert.throws(() => migrateGardenFile({ ...v1New, schemaVersion: 3 }), (e) => e instanceof GardenFileError && /newer version/.test(e.message));
  assert.throws(() => migrateGardenFile({ hello: 1 }), /isn't a saved garden/);
  assert.throws(() => migrateGardenFile(null), /isn't a saved garden/);
});

test("a list keeps the plans that open and skips the rest", () => {
  const all = migrateAll([v1New, { junk: true }, { ...v1Have, schemaVersion: 9 }, v1Have]);
  assert.deepEqual(all.map((f) => f.id), ["p-new", "p-have"]);
  assert.deepEqual(migrateAll("nope"), []);
});

test("M12: hand placements save with the garden; malformed ones are dropped", () => {
  const f = migrateGardenFile({ ...v1New, schemaVersion: 2, createdAt: "x", progress: { step: "plants", finished: false }, placements: { "3-north": "tomato", "1-south": null, "x": "kale", "2-east": "kale", "4-north": 7 } });
  assert.deepEqual(f.placements, { "3-north": "tomato", "1-south": null });
  assert.equal("placements" in migrateGardenFile({ ...v1New, placements: { bad: 1 } }), false);
  assert.equal("placements" in migrateGardenFile(v1New), false, "an older plan has none: everything automatic");
});

console.log(`${n} of ${n} garden file checks pass`);
