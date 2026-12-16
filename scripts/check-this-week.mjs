// Checks the This week engine (M14). Run: npm run test:week
import assert from "node:assert/strict";
import { thisWeek, weekOf, weekDigest } from "../src/lib/thisWeek.ts";
import { cropPlan } from "../src/lib/schedule.ts";

const frost = { lastSpring: "5/1", firstFall: "10/15" }; // Meriden CT sample
const picks = ["tomato", "pepper", "lettuce-leaf", "bush-bean", "strawberry", "kale"];
const at = (iso) => thisWeek({ picks, frost, state: "CT", today: new Date(iso + "T12:00:00") });

// Weeks run Monday to Sunday.
const wk = weekOf(new Date("2027-03-17T12:00:00"));
assert.equal(wk.start.getDay(), 1); assert.equal(wk.end.getDay(), 0);

// Every task falls inside the crop's own timeline span, so screen and Grow timeline agree.
for (const iso of ["2027-03-10", "2027-04-14", "2027-05-26", "2027-06-30"]) {
  const w = at(iso);
  for (const t of w.tasks) assert.ok(t.from <= w.end && t.to >= w.start, `${t.key} outside week ${iso}`);
}

// Tomato: the indoor window comes from cropPlan, and the task shows up in a week inside it.
const tom = cropPlan("tomato", frost.lastSpring, frost.firstFall, 2027);
const mid = new Date((tom.indoors.from.getTime() + tom.indoors.to.getTime()) / 2);
const iso = mid.toISOString().slice(0, 10);
const w = at(iso);
const seeds = w.tasks.find((t) => t.key === "tomato:seeds-inside");
assert.ok(seeds, "tomato seed starting is due in the middle of its window");
assert.ok(seeds.steps.length >= 3 && seeds.germF === 85);
assert.ok(seeds.sources.includes("rutgers"));

// Hardening off follows seeds, plant out follows hardening.
const h = tom.harden, out = tom.plantOut;
assert.ok(h.from < out);
assert.ok(at(h.from.toISOString().slice(0, 10)).tasks.some((t) => t.key === "tomato:harden-off"));
assert.ok(at(out.toISOString().slice(0, 10)).tasks.some((t) => t.key === "tomato:plant-out"));

// Nothing for a crop that isn't picked; no frost dates means nothing at all.
assert.ok(!at(iso).tasks.some((t) => t.cropId === "corn"));
assert.deepEqual(thisWeek({ picks, frost: null, today: new Date() }).tasks, []);

// Season jobs appear without crops (the "Wake up the beds" group runs 35 to 7 days before last frost).
const season = thisWeek({ picks: [], frost, state: "CT", today: new Date("2027-04-10T12:00:00") });
assert.ok(season.tasks.some((t) => t.kind === "season"));

// The digest is plain text and says what the screen says.
const d = weekDigest(w);
assert.ok(d.includes("Start tomato seeds inside"));
console.log("this week: all checks pass");
