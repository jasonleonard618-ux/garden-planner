// Checks that the Build screen, bid form and printed plan read one takeoff (M11). Run: npm run test:takeoff
import assert from "node:assert/strict";
import { migrateGardenFile } from "../src/lib/gardenFile.ts";
import { gardenTakeoff, modelFileFor, modelFileFromProfile, priceOf, SCOPES } from "../src/lib/gardenTakeoff.ts";
import { inputHash, takeoff } from "../src/model/takeoff.ts";
import { bedCapacity, planBeds, plantingsOf } from "../src/lib/layout.ts";
import { pickFit } from "../src/model/plants.ts";
import { cropVerdict } from "../src/lib/sunfit.ts";
import { CROPS } from "../src/data/crops.ts";
import { fitBeds, DEFAULT_BEDS } from "../src/lib/beds.ts";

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
  assert.deepEqual(g.groups.map((x) => x.key), ["beds", "soil", "paths", "fence", "water", "covers"]);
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

test("lumberyard lumber is flagged for a quote (C-YARD) and stays out of the retail placeholder list", () => {
  const g = gardenTakeoff(site, outline, beds, choices, TODAY);
  const yard = g.findings.find((f) => f.code === "C-YARD");
  assert.ok(yard && yard.severity === "warning", "C-YARD warning on the sample");
  assert.ok(g.takeoff.cost.lines.some((l) => l.price?.channel === "lumberyard"));
  assert.ok(/Cedar 4×4/.test(yard.message), "the 14 ft cedar 4×4 is a yard line");
  assert.ok(!g.findings.some((f) => f.code === "C-DATED" && /Cedar 4×4/.test(f.message)), "yard lines are not double-listed as retail placeholders");
});

test("stock tanks: two per bed by default, one per bed on request, priced and counted from the model", () => {
  const two = gardenTakeoff(site, outline, beds, { ...choices, mat: "tank" }, TODAY);
  const one = gardenTakeoff(site, outline, beds, { ...choices, mat: "tank", tanks: 1 }, TODAY);
  assert.equal(two.file.beds[0].type.perBed, 2);
  assert.equal(one.file.beds[0].type.perBed, 1);
  const tanks = (g) => g.takeoff.cost.lines.filter((l) => l.sku.startsWith("tank-")).reduce((s, l) => s + l.qty, 0);
  assert.equal(tanks(two), 2 * beds.length);
  assert.equal(tanks(one), beds.length);
  assert.ok(one.total < two.total - 3000, `one ${one.total} vs two ${two.total}`);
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

// M13: a saved garden with no fence reads back as a model file without one, prices, validates and renders.
test("no fence: a saved garden migrates, takes off and validates with no errors", () => {
  const v1 = { id: "p-new", name: "Back yard kitchen garden", savedAt: "2026-12-01T15:00:00.000Z", place, garden: outline, objects: [], imagery: "usgs",
    beds: { widthFt: 4, lengthFt: 8, pathFt: 3, walkways: [] }, picks: [], build: { bed: "better", fence: "none", drip: true }, road: "new", summary: { site: { state: "CT" } } };
  const saved = migrateGardenFile(structuredClone(v1));
  const file = modelFileFromProfile(saved, tight);
  assert.equal(file.fence, null);
  const g = gardenTakeoff(site, outline, tight, { bed: "better", fence: "none", drip: true }, TODAY);
  assert.equal(g.gate, "render", g.findings.filter((f) => f.severity === "error").map((f) => f.message).join("; "));
  assert.equal(g.findings.some((f) => f.code === "S-INDEX"), false);
  assert.equal(g.takeoff.fence, null);
  assert.ok(g.takeoff.cost.totalUsd > 0 && g.groups.every((x) => x.key !== "fence"), "no fence group, still a total");
});

// M13 Q7: the layout leaves the path in from the gate (gate 48 in + 6 in = 54 in), so the sample keeps its 8 beds and the gate rule passes.
test("M13 gate path: the layout widens the middle aisle, keeps 8 beds, and the gate renders", () => {
  const plain = fitBeds(outline, DEFAULT_BEDS), wide = fitBeds(outline, { ...DEFAULT_BEDS, gateGapFt: 54 / 12 - 3 });
  assert.equal(plain.beds.length, 8);
  assert.equal(wide.beds.length, 8, "the 30 ft width has room for the extra 1 1/2 ft");
  const g = gardenTakeoff(site, outline, wide.beds, choices, TODAY);
  assert.equal(g.gate, "render", JSON.stringify(g.findings.filter((f) => f.severity === "error").map((f) => f.code)));
  assert.ok(g.takeoff.gate.pathWidthAtGateIn >= 54 - 0.01, `path ${g.takeoff.gate.pathWidthAtGateIn}`);
  const t = gardenTakeoff(site, outline, plain.beds, choices, TODAY);
  assert.equal(t.gate, "blocked");
});

// M12: the sample garden's 8 beds (9.6 to 10.4 hrs, Site 06) and the 9 crops on the Grow picks storyboard frame.
const SUN = [10.1, 10.3, 10.4, 10.2, 9.8, 9.9, 9.6, 9.7];
const bedRows = SUN.map((h, i) => ({ n: i + 1, sun: h }));
const PICKS = ["tomato", "pepper", "basil", "strawberry", "cucumber", "pole-bean", "carrot", "kale", "lettuce-leaf"];
const crop = (id) => CROPS.find((c) => c.id === id);
const plantsOn = (plan) => ({ picks: PICKS, bedSun: plan.beds.map((b) => ({ bed: b.n, hours: b.sun })), plantings: plantingsOf(plan) });

test("M12 sample: all 9 picks Work (sun and a 178-day season), counts per bed at Extension spacing", () => {
  const plan = planBeds(bedRows, PICKS);
  const fits = pickFit(PICKS, plantingsOf(plan), bedRows.map((b) => ({ bed: b.n, hours: b.sun })));
  assert.deepEqual(fits.map((f) => cropVerdict(crop(f.crop), f, 178).verdict), PICKS.map(() => "works"));
  assert.equal(cropVerdict(crop("tomato"), fits[0], 178).sunLine, "Needs 6+ hrs · bed 4 gets 10.2 hrs");
  assert.equal(cropVerdict(crop("kale"), fits[7], 178).sunLine, "Needs 3–4 hrs · bed 7 gets 9.6 hrs");
  const cap = bedCapacity(plan);
  assert.deepEqual([cap.full, cap.withRoom, cap.plants], [3, 5, 407]);
  assert.deepEqual(cap.beds.find((b) => b.n === 8).room.map((r) => [r.more, r.crop.id]), [[36, "lettuce-leaf"]]);   // room for 36 more lettuce
  assert.equal(plan.beds.find((b) => b.n === 4).south.crop.id, "basil", "basil goes with the tomatoes (trial-backed pairing)");
  // The Build screen's I-PICKS check reads the same plan: no sun warnings for the sample.
  const g = gardenTakeoff({ ...site, plants: plantsOn(plan) }, outline, tight, choices, TODAY);
  assert.deepEqual(g.findings.filter((f) => f.code === "I-PICKS"), []);
  assert.equal(g.total, gardenTakeoff(site, outline, tight, choices, TODAY).total, "picks never change the price");
});

test("M12 manual placement: the owner's half wins, the crop moves rather than copies, and a shady bed shows Doesn't fit", () => {
  const shady = bedRows.map((b) => (b.n === 6 ? { ...b, sun: 4.2 } : b));
  const plan = planBeds(shady, PICKS, { fixed: { "6-north": "tomato", "1-south": null } });
  const sq = plan.beds.find((b) => b.n === 6).north;
  assert.equal(sq.crop.id, "tomato");
  assert.ok(sq.manual && sq.lowSun);
  assert.equal(plan.beds.flatMap((b) => [b.north, b.south]).filter((s) => s.crop?.id === "tomato").length, 1, "one tomato half");
  assert.equal(plan.beds.find((b) => b.n === 1).south.crop, null, "a half kept open stays open");
  const fit = pickFit(PICKS, plantingsOf(plan), shady.map((b) => ({ bed: b.n, hours: b.sun })))[0];
  const v = cropVerdict(crop("tomato"), fit, 178);
  assert.deepEqual([v.verdict, v.label, v.reasons], ["doesnt-fit", "Doesn't fit", ["Bed 6 is too shady"]]);
  const g = gardenTakeoff({ ...site, plants: { ...plantsOn(plan), bedSun: shady.map((b) => ({ bed: b.n, hours: b.sun })) } }, outline, tight, { ...choices, fence: "none" }, TODAY);
  const w = g.findings.filter((f) => f.code === "I-PICKS");
  assert.equal(w.length, 1);
  assert.equal(w[0].severity, "warning");
  assert.match(w[0].message, /^Tomato doesn't fit bed 6: it gets 4.2 hrs of sun/);
  assert.equal(g.gate, "render", "a sun warning never blocks the plan");
  assert.ok(g.file.plants.plantings.find((p) => p.crop === "tomato").manual);
  // An un-picked crop's placement is ignored; a short season is a reason too (Q5).
  const unpicked = planBeds(bedRows, ["pepper"], { fixed: { "2-north": "tomato" } }).beds.flatMap((b) => [b.north, b.south]).filter((s) => s.crop).map((s) => s.crop.id);
  assert.deepEqual(unpicked, ["pepper"]);
  assert.deepEqual(cropVerdict(crop("watermelon"), { verdict: "works", judged: { bed: 1, hours: 10 } }, 90).reasons, ["Season too short"]);
  // Jason, 2026-12-08: broccoli needs 6+ hrs, radish 4–6 hrs.
  const fourHalf = pickFit(["broccoli", "radish"], [], [{ bed: 1, hours: 4.5 }]);
  assert.deepEqual(fourHalf.map((f) => cropVerdict(crop(f.crop), f, 178).verdict), ["doesnt-fit", "works"]);
  assert.deepEqual(fourHalf.map((f) => cropVerdict(crop(f.crop), f, 178).sunLine), ["Needs 6+ hrs · your sunniest bed gets 4.5 hrs", "Needs 4–6 hrs · your sunniest bed gets 4.5 hrs"]);
  assert.deepEqual(cropVerdict(crop("garlic"), { verdict: "works", judged: { bed: 1, hours: 10 } }, 178).notes, ["Plant in fall"]);
});

test("M13 planting windows: sample beds' first dates, fill order, and a late fill is flagged only past a crop's last day", async () => {
  const { bedWindows, bedOrderOf, lateBeds } = await import("../src/lib/plantingWindows.ts");
  const B = { 1: ["tomato", "basil", "marigold"], 2: ["tomato", "basil"], 3: ["cucumber", "lettuce-leaf"], 4: ["pole-bean", "carrot"], 5: ["pepper", "basil"], 6: ["lettuce-leaf", "alyssum"], 7: ["kale", "thyme", "arugula"], 8: ["strawberry"] };
  const pl = Object.entries(B).flatMap(([b, cs]) => cs.map((c) => ({ crop: c, bed: +b })));
  const w = bedWindows(pl, 8, "04/20", "10/12", 2027);
  assert.equal(w[3].first, "2027-03-30"); assert.equal(w[0].first, "2027-05-11");
  assert.deepEqual(bedOrderOf(w).slice(0, 2), [2, 3]);
  assert.deepEqual(lateBeds(w, { 5: "2027-05-15" }), [], "May 15 is the last day for lettuce, so it still makes it");
  assert.equal(lateBeds(w, { 5: "2027-05-16" }).length, 1, "a day later is flagged");
  const unknown = bedWindows([{ crop: "onion", bed: 1 }], 1, "04/20", "10/12", 2027);
  assert.deepEqual(lateBeds(unknown, { 0: "2027-12-01" }), [], "a crop with no known last day never warns");
});

console.log(`${n} of ${n} garden takeoff checks pass`);
