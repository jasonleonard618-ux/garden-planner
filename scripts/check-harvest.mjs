// Checks the harvest log, notes and ripe guide (M15). Run: npm run test:harvest
import assert from "node:assert/strict";
import { addPick, removePick, cleanHarvest, emptyHarvest, hasHarvest, pickProblem, setBedNote, setGardenNote, totals, logAsText } from "../src/lib/harvest.ts";
import { startChecking } from "../src/lib/ripeDates.ts";
import { RIPE } from "../src/data/ripe.ts";
import { CROPS } from "../src/data/crops.ts";
import { migrateGardenFile } from "../src/lib/gardenFile.ts";
import { existsSync } from "node:fs";

// Log: add, total, remove.
let h = emptyHarvest();
assert.equal(hasHarvest(h), false);
h = addPick(h, { id: "a", date: "2027-07-20", crop: "tomato", count: 6, size: "M", bed: 2 });
h = addPick(h, { id: "b", date: "2027-07-22", crop: "tomato", lb: 2.5 });
h = addPick(h, { id: "c", date: "2027-07-22", crop: "tomato", count: 4, size: "L" });
h = addPick(h, { id: "d", date: "2026-08-01", crop: "bush-bean", count: 30 });
const t27 = totals(h, 2027);
assert.equal(t27.length, 1);
assert.deepEqual([t27[0].count, t27[0].lb, t27[0].picks, t27[0].bySize.M, t27[0].bySize.L], [10, 2.5, 3, 6, 4]);
assert.equal(totals(h).length, 2);
assert.equal(removePick(h, "a").log.length, 3);
assert.ok(logAsText(h, (c) => c).split("\n")[0].startsWith("2027-07-22"));

// Entries must have a crop, a real day and an amount.
assert.ok(pickProblem({ date: "2027-07-20", crop: "", count: 1 }));
assert.ok(pickProblem({ date: "nope", crop: "tomato", count: 1 }));
assert.ok(pickProblem({ date: "2027-07-20", crop: "tomato", count: 0 }));
assert.equal(pickProblem({ date: "2027-07-20", crop: "tomato", lb: 1 }), null);

// Notes: set and clear a bed note.
h = setBedNote(setGardenNote(h, "Wet June"), 3, "Slugs");
assert.equal(h.notes.beds["3"], "Slugs");
assert.equal(setBedNote(h, 3, "  ").notes.beds["3"], undefined);

// Reading a saved record keeps good entries and drops bad ones without throwing.
const dirty = cleanHarvest({ log: [{ id: "x", date: "2027-07-01", crop: "corn", count: 3 }, { id: "y", date: "bad", crop: "corn", count: 3 }, { id: "z", date: "2027-07-01", crop: "corn" }, 7], notes: { garden: "hi", beds: { "1": "ok", x: "no", "2": 5 } } });
assert.equal(dirty.log.length, 1); assert.deepEqual(dirty.notes.beds, { "1": "ok" });
assert.deepEqual(cleanHarvest("junk"), emptyHarvest());

// The garden file carries it through migration, and drops an empty record.
const base = { schemaVersion: 2, id: "g", name: "G", savedAt: "2027-01-01T00:00:00Z", createdAt: "2027-01-01T00:00:00Z", progress: { step: "grow", finished: true }, place: { label: "Meriden, CT", lon: -72.8, lat: 41.5 }, garden: null, objects: [], imagery: "usgs", summary: {} };
const withH = migrateGardenFile({ ...base, harvest: h });
assert.equal(withH.harvest.log.length, 4);
assert.equal(migrateGardenFile({ ...base, harvest: emptyHarvest() }).harvest, undefined);
assert.equal(migrateGardenFile({ ...base }).harvest, undefined);

// Ripe guide: every entry names a real crop, and its picture file exists.
for (const [id, r] of Object.entries(RIPE)) {
  assert.ok(CROPS.some((c) => c.id === id), `${id} is a catalog crop`);
  assert.ok(r.ready.length > 5 && r.days, `${id} has a ready line and days`);
  if (r.photo) assert.ok(existsSync(new URL(`../public/ripe/${r.photo}.jpg`, import.meta.url)), `${id} picture exists`);
}

// Start-checking date = plant-out or sowing date + the low end of the days, and it falls in the season.
const frost = { lastSpring: "5/1", firstFall: "10/15" };
const tom = startChecking("tomato", frost, 2027);
assert.ok(tom && tom.getMonth() >= 6 && tom.getMonth() <= 7, "tomato checks start in July or August");
const rad = startChecking("radish", frost, 2027);
assert.ok(rad && rad < tom, "radish is checked before tomato");
assert.equal(startChecking("kale", frost, 2027), null, "no days on file, no date");
console.log("harvest checks passed");
