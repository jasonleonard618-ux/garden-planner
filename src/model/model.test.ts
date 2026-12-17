/**
 * Round-trip and rule tests for the garden model. Run: npm run test:model
 * The sample garden is project-set/sample-garden.json (30 × 24 ft, 8 Better cedar beds, Excellent fence, 48 in gate).
 * Its fence and bed board counts match construction-set/project-set/model.py exactly.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fromProjectSetJson, fromSiteProfileV1, withDefaults, type ProjectSetJson } from "./migrate.ts";
import { buildSummary } from "./summary.ts";
import { buildSteps, totalHours } from "./steps.ts";
import { alternates, bagsPerPost, inputHash, takeoff } from "./takeoff.ts";
import { renderGate, validate, validateSheet, type SheetPlan } from "./validate.ts";
import { toLocal, toLonLat } from "./geometry.ts";
import { pickFit, sunNeedLabel } from "./plants.ts";
import { BUILD_SUMMARY, CROP_SUN, SUN_NEED, CONCRETE_POST_SHEETS, FOOTING, GENERAL_NOTES, LUMBER, RABBIT_CLOTH, STATE_FROST, frostFor, type BuildType } from "./rules.ts";
import type { GardenFile, Planting } from "./types.ts";
import type { SiteProfile } from "../lib/types.ts";

const sampleJson = JSON.parse(readFileSync(new URL("./fixtures/sample-garden.json", import.meta.url), "utf8")) as ProjectSetJson;
const sample = () => fromProjectSetJson(sampleJson);
const TODAY = { today: "2026-12-01" };
const codes = (f: GardenFile) => validate(f, takeoff(f), TODAY).findings.filter((x) => x.severity === "error").map((x) => x.code);

test("sample garden: round trip matches the stored numbers", () => {
  const f = sample(), t = takeoff(f), v = validate(f, t, TODAY);
  assert.deepEqual(v.findings.filter((x) => x.severity === "error"), []);
  assert.equal(renderGate(t, v), "render");
  // fence (same as model.py)
  assert.equal(t.fence!.posts.length, 20);
  assert.equal(t.postSpec!.linePostLenIn, 152);              // 108 + 42 + 2
  assert.equal(t.postSpec!.bagsPerConcretePost, 5);          // D1 with Jason's 12 in hole (3× post) at 42 in, 80 lb Quikrete 1101 (0.60 cu ft a bag)
  const by = (k: string) => t.packs.find((p) => p.key === k)!.byLength;
  assert.deepEqual(by("fence:cedar-4x4"), { 14: 20 });       // D2: 14 ft stock
  assert.deepEqual(by("fence:cedar-2x8"), { 8: 1, 12: 9, 14: 5, 16: 10 });
  assert.deepEqual(by("fence:cedar-2x4"), { 16: 43 });         // incl. the 12/7 mid-rails behind the cloth batten
  assert.deepEqual(by("fence:steel-panel"), { 16: 7 });
  assert.deepEqual(by("bed:cedar-2x10"), { 12: 32 });
  assert.deepEqual(by("bed:cedar-4x4"), { 14: 4 });          // D7: optimizer, 32 corner posts
  const count = (sku: string) => t.counts.filter((c) => c.sku === sku).reduce((s, c) => s + c.qty, 0);
  assert.equal(count("concrete-80"), 100);
  assert.equal(count("bolt-8"), 68);
  assert.equal(count("screw-3in"), 6);                       // 384 screws (D9) in boxes of 75
  // gate (Jason's rule: full 90°, path = gate + 6 in)
  assert.equal(t.gate!.maxOpenDeg, 90);
  assert.equal(t.gate!.clearanceAt90In, 3);
  assert.equal(t.gate!.pathWidthAtGateIn, 54);
  // soil: inside dims (D11), 1 in rim gap, +10%, half-yard per part (D4)
  assert.equal(t.beds[0].fillDepthIn, 17.5);
  assert.equal(t.soil[0].netCuFt, (45 * 93 * 17.5 * 8) / 1728);
  assert.deepEqual(t.soil[0].parts.map((p) => p.orderCuYd), [9.5, 5]);
  // cost total is the sum of its lines
  assert.equal(Math.round(t.cost.totalUsd * 100), Math.round(t.cost.lines.reduce((s, l) => s + l.extUsd, 0) * 100));
});

test("D1/D2: concrete and post length follow the frost rule", () => {
  assert.equal(bagsPerPost(34), 4);                          // 12 in hole (3× the 3.5 in post), 4 bags of 80 lb before the bell
  assert.equal(bagsPerPost(42), 5);
  assert.equal(bagsPerPost(24), 4);                          // never shallower than 36 in
  const f = { ...sample(), frost: { depthIn: 36, basis: "town-confirmed" as const } };
  const t = takeoff(f);
  assert.equal(t.postSpec!.linePostLenIn, 146);              // 12 ft is too short; 14 ft stock
  assert.deepEqual(t.packs.find((p) => p.key === "fence:cedar-4x4")!.byLength, { 14: 20 });
});

test("D3: Best keeps 10 ft line posts; concrete only at corners and gates", () => {
  const f = sample(); f.fence!.tier = "best";
  const t = takeoff(f);
  const line = t.pieces.find((p) => p.tag === "PL")!, cg = t.pieces.find((p) => p.tag === "PC")!;
  assert.equal(line.lengthIn, 120);
  assert.equal(cg.qty, 6);                                   // 4 corners + 2 gate posts
  assert.equal(t.counts.find((c) => c.sku === "concrete-80")!.qty, 5 * 6);
  assert.deepEqual(codes(f), []);
});

test("gate posts are in concrete at every fence level (Jason, 12/1)", () => {
  for (const tier of ["good", "better"] as const) {
    const f = sample(); f.fence!.tier = tier;
    const t = takeoff(f);
    assert.equal(t.pieces.find((p) => p.tag === "PG")!.qty, 2);
    assert.equal(t.counts.find((c) => c.sku === "concrete-80")!.qty, 5 * 2);
    assert.equal(t.counts.find((c) => c.sku.startsWith("tpost"))!.qty, t.fence!.posts.length - 2);
    assert.deepEqual(codes(f), []);
  }
});

test("gate: a path too narrow or a bed in the swing is an error", () => {
  const f = sample();
  f.beds = f.beds.map((b) => (b.n === 7 ? { ...b, at: { x: b.at.x - 12, y: b.at.y } } : b));   // bed 7 crowds the gate path
  const c = codes(f);
  assert.ok(c.includes("G-GATE-PATH"));
  const g = sample();
  g.beds = g.beds.map((b) => (b.n === 6 ? { ...b, at: { x: b.at.x + 6, y: b.at.y } } : b));    // bed 6 into the leaf's swing
  const t = takeoff(g);
  assert.ok(t.gate!.maxOpenDeg < 90);
  assert.ok(codes(g).includes("G-GATE-SWING"));
});

test("beds: overlap, outside the outline and tight paths are caught", () => {
  const f = sample();
  f.beds[1] = { ...f.beds[1], at: { x: f.beds[0].at.x + 24, y: f.beds[0].at.y } };
  assert.ok(codes(f).includes("G-OVERLAP"));
  const g = sample();
  g.beds[0] = { ...g.beds[0], at: { x: -6, y: g.beds[0].at.y } };
  assert.ok(codes(g).includes("G-INSIDE"));
});

test("any outline, any bed angle: a five-sided garden with beds at 30°", () => {
  const outline = [{ x: 0, y: 0 }, { x: 420, y: 0 }, { x: 480, y: 240 }, { x: 240, y: 420 }, { x: 0, y: 300 }];
  const f: GardenFile = {
    ...sample(), outline,
    beds: [
      { n: 1, at: { x: 120, y: 60 }, bearingDeg: 30, type: { kind: "wood", tier: "good", species: "cedar", wFt: 4, lFt: 8 } },
      { n: 2, at: { x: 260, y: 60 }, bearingDeg: 30, type: { kind: "wood", tier: "good", species: "cedar", wFt: 4, lFt: 8 } },
    ],
    fence: { tier: "better", gate: { side: 0, centerIn: 60, clearIn: 48, swing: "in", hinge: "left" } },
  };
  const t = takeoff(f);
  assert.equal(t.fence!.sides.length, 5);
  assert.ok(t.fence!.sides.every((s) => s.runs.every((r) => r.gate || r.ocIn <= 96 + 1e-9)));
  assert.equal(Math.round(t.beds[0].footprint[1].x - t.beds[0].footprint[0].x), Math.round(48 * Math.cos(Math.PI / 6)));
  const v = validate(f, t, TODAY);
  assert.deepEqual(v.findings.filter((x) => x.severity === "error").map((x) => x.code), []);
});

test("stock tank and low-sun beds are their own types", () => {
  const f = sample();
  f.beds = f.beds.slice(0, 2);
  f.beds[0] = { ...f.beds[0], type: { kind: "stockTank", size: "2x8", perBed: 2 } };
  f.beds[1] = { ...f.beds[1], type: { kind: "lowSun", tier: "good", species: "cedar", wFt: 4, lFt: 8, lightFrame: true } };
  f.fence = null;
  const t = takeoff(f);
  assert.equal(t.beds[0].fillDepthIn, 21);                   // D6: 3 in rim gap
  const tank = t.soil.find((s) => s.mix === "tank")!;
  assert.deepEqual(tank.parts.map((p) => [p.key, p.fraction]), [["soilless", 0.5], ["compost", 0.5]]);   // D5
  assert.ok(tank.parts[0].orderBags! > 0);
  assert.ok(!t.pieces.some((p) => p.desc.endsWith("(Bed 1)")));                    // no wood for the tank bed
  assert.ok(t.pieces.some((p) => p.sheet === "E-101" && p.tag === "LP"));
  assert.equal(t.counts.find((c) => c.sku === "tank-2x8x2")!.qty, 2);
  assert.deepEqual(codes(f), []);
});

test("Best seat cap pieces drive the stock length (D8)", () => {
  const f = sample(); f.beds = f.beds.map((b) => ({ ...b, type: { kind: "wood", tier: "best", species: "cedar", wFt: 4, lFt: 8 } }));
  const t = takeoff(f);
  const cap = t.packs.find((p) => p.key === "bed:cedar-2x6")!;
  assert.ok(Object.keys(cap.byLength).every((ft) => Number(ft) >= 10));            // 8'-5" piece needs 10 ft or longer
});

test("drip and paths come from the same takeoff", () => {
  const t = takeoff(sample());
  assert.equal(t.drip!.feeds, 8);
  assert.equal(t.drip!.runs, 24);
  // M5: the mainline is the route D-101 draws: the main path plus each lateral (across, then into the bed end), plus the lead
  const d = t.drip!;
  assert.equal(d.laterals.length, 8);
  assert.equal(d.mainlineFt, Math.ceil((d.main!.depthIn + d.laterals.reduce((s, l) => s + l.lengthIn, 0)) / 12 + 10));
  for (const l of d.laterals) assert.ok(Math.abs(l.lengthIn - (Math.abs(l.acrossIn) + Math.abs(l.endIn - l.teeAtIn))) < 1e-9);
  assert.equal(t.path.areaSqFt, 30 * 24 - 8 * 32);
  assert.ok(t.counts.some((c) => c.sku === "drip-emitter-50" && c.qty === t.drip!.emitterRolls));
});

test("alternates: base bid is the owner's picks, others add or deduct", () => {
  const { offered } = alternates(sample());
  assert.ok(!offered.some((a) => a.id === "beds-better" || a.id === "fence-excellent"));
  assert.ok(offered.find((a) => a.id === "fence-good")!.deltaUsd < 0);
  assert.ok(offered.find((a) => a.id === "beds-best")!.deltaUsd > 0);
  assert.ok(offered.find((a) => a.id === "water-nodrip")!.deltaUsd < 0);
});

test("A6: only the alternates the owner chose go on the bid; none chosen = base bid only", () => {
  const f = sample();
  assert.deepEqual(f.bidAlternates, ["beds-best"]);                       // the sample's owner chose one
  assert.deepEqual(alternates(f).alts.map((a) => a.id), ["beds-best"]);
  assert.deepEqual(alternates(f).alts[0].sheets, ["B-103"]);
  const none = { ...f, bidAlternates: [] };
  assert.deepEqual(alternates(none).alts, []);
  assert.ok(alternates(none).offered.length > 0);                        // still offered on screen
  const p = JSON.parse(JSON.stringify(sampleJson)); delete p.bid_alternates;
  assert.deepEqual(fromProjectSetJson(p).bidAlternates, []);             // default: base bid only (Jason, 12/1)
  const legacy = { ...f } as Partial<GardenFile>; delete legacy.bidAlternates;
  assert.deepEqual(withDefaults(legacy as GardenFile).bidAlternates, []);
  // Excellent fence as an alternate brings its gate sheet too
  const exc = { ...f, fence: { ...f.fence!, tier: "best" as const }, bidAlternates: ["fence-excellent" as const] };
  assert.deepEqual(alternates(exc).alts[0].sheets, ["F-104", "F-501"]);
  // the owner's own pick, or a duplicate, can't be an alternate
  assert.ok(codes({ ...f, bidAlternates: ["beds-better"] }).includes("I-ALT"));
  assert.ok(codes({ ...f, bidAlternates: ["beds-best", "beds-best"] }).includes("I-ALT"));
  assert.ok(!codes(f).includes("I-ALT"));
});

test("M5: every build type has difficulty, estimated hours and tools", () => {
  const types: BuildType[] = ["bed-good", "bed-better", "bed-best", "tank", "fence-good", "fence-better", "fence-best", "fence-excellent", "gate-good", "gate-better", "gate-best", "gate-excellent"];
  assert.deepEqual(Object.keys(BUILD_SUMMARY).sort(), [...types].sort());
  for (const k of types) {
    const b = BUILD_SUMMARY[k];
    assert.ok(["easy", "moderate", "hard"].includes(b.difficulty), k);
    assert.ok(b.estimatedHours.low > 0 && b.estimatedHours.high >= b.estimatedHours.low, k);
    assert.ok(b.toolsRequired.length >= 3, k);
    assert.equal(b.basis.kind, "practical", `${k}: estimates are labelled practical choices`);
  }
  const rules = JSON.parse(readFileSync(new URL("./generated/rules.json", import.meta.url), "utf8"));
  assert.deepEqual(Object.keys(rules.buildSummary).sort(), [...types].sort());
  const s = buildSummary(sample(), takeoff(sample()));
  assert.deepEqual(s.items.map((i) => i.type), ["bed-better", "fence-excellent", "gate-excellent"]);
  assert.equal(s.items[0].units, 8);
  assert.equal(s.difficulty, "hard");
  assert.ok(s.hours.low > 0 && s.tools.includes("Bolt cutters (cattle panel)"));
});

test("a stale takeoff can't render", () => {
  const f = sample(), t = takeoff(f);
  const changed = { ...f, frost: { depthIn: 48, basis: "assumed" as const } };
  const v = validate(changed, t, TODAY);
  assert.ok(v.findings.some((x) => x.code === "S-HASH"));
  assert.equal(renderGate(t, v), "blocked");
  assert.notEqual(inputHash(f), inputHash(changed));
});

test("v1 saved profile migrates through the tangent-plane projection", () => {
  const anchor = { lon: -72.8, lat: 41.6 };
  const ll = (x: number, y: number) => toLonLat(anchor, { x, y });
  const back = toLocal(anchor, ...ll(360, 288));
  assert.ok(Math.abs(back.x - 360) < 1 / 16 && Math.abs(back.y - 288) < 1 / 16);
  const garden = [ll(0, 0), ll(360, 0), ll(360, 288), ll(0, 288)];
  const p = { id: "x", name: "Test", savedAt: "2026-11-30", place: { label: "", lat: 41.6, lon: -72.8, state: "CT" }, garden, objects: [], imagery: "esri",
    beds: { widthFt: 4, lengthFt: 8, pathFt: 3, walkways: [] }, build: { bed: "best", fence: "better", drip: true, mat: "steel" }, summary: {} } as unknown as SiteProfile;
  const f = fromSiteProfileV1(p, [{ n: 1, ring: [ll(60, 60), ll(108, 60), ll(108, 156), ll(60, 156)] }]);
  assert.equal(f.schemaVersion, 2);
  assert.equal(f.beds[0].type.kind, "stockTank");            // old "steel" saves are stock tanks
  assert.ok(Math.abs(f.beds[0].bearingDeg) < 0.01);
  assert.equal(f.fence!.gate.side, 0);                       // south-most side is only the starting spot (D10)
  assert.deepEqual(f.frost, { depthIn: 42, basis: "state-code" });   // A4: CT code, 42 in
});

test("A4: frost depth follows the state building code (CT 42 in)", () => {
  assert.deepEqual(frostFor("CT"), { depthIn: 42, basis: "state-code" });
  assert.equal(STATE_FROST.CT.basis.kind, "source");
  assert.deepEqual(frostFor("ZZ"), { depthIn: 42, basis: "assumed" });   // unlisted state: owner must confirm
  const f = sample();
  assert.deepEqual(f.frost, { depthIn: 42, basis: "state-code" });
  const v = validate(f, takeoff(f), TODAY).findings.filter((x) => x.code === "I-FROST");
  assert.deepEqual(v.map((x) => x.severity), ["info"]);
  assert.equal(takeoff(f).postSpec!.bagsPerConcretePost, 5);
  const json = JSON.parse(readFileSync(new URL("./generated/rules.json", import.meta.url), "utf8"));
  assert.equal(json.stateFrost.CT.value, 42);
});

test("sheet guardrails: level ground lines, no overlaps, tables continue", () => {
  const view = (id: string, x: number, groundY: number) => ({ id, title: id, kind: "detail" as const, scale: '1" = 1\'-0"', groundY,
    box: { x, y: 100, w: 200, h: 300 }, titleBox: { x, y: 420, w: 200, h: 20 } });
  const s: SheetPlan = { number: "B-201", size: "ARCH-D", width: 1800, height: 1200, titleBlock: { x: 1600, y: 0, w: 200, h: 1200 },
    rows: [{ groundY: 380, views: [view("1", 40, 380), view("2", 300, 380), view("3", 560, 384)] }],
    tables: [{ id: "cut", box: { x: 900, y: 100, w: 600, h: 200 }, rows: 30, rowHeight: 10, fontPt: 7 }],
    labels: [{ id: "k1", box: { x: 100, y: 150, w: 30, h: 20 } }] };
  const c = validateSheet(s).map((f) => f.code);
  assert.ok(c.includes("S-GROUND"));                          // view 3 sits 4 units low
  assert.ok(c.includes("S-TABLES"));                          // 300 > 200, no continuation
  assert.ok(c.includes("S-LABELS"));                          // label k1 sits on view 1
});

test("A2: Excellent fence gets 24 in hardware cloth around the whole perimeter, gate included", () => {
  const f = sample(), t = takeoff(f);
  const lines = (sku: string) => t.counts.filter((c) => c.sku === sku);
  const cloth = lines("hw-cloth-2x50");
  assert.equal(cloth.length, 1);
  // 30 × 24 ft = 108 ft perimeter (gate width included), 2 splices × 6 in laps = 109 ft → 3 rolls of 50 ft
  assert.equal(cloth[0].qty, 3);
  assert.match(cloth[0].from, /108\.0 ft perimeter incl\. 4\.0 ft gate/);
  assert.match(cloth[0].from, /Jason 2026-12-01 \(A2\)/);
  // 1296 in ÷ 6 in = 216 staples per edge × 2 edges = 432 → 2 boxes of 250
  assert.equal(lines("cloth-staples-250")[0].qty, 2);
  // the 12 in apron stays
  assert.equal(lines("hex-3x50").length, 1);
  assert.equal(RABBIT_CLOTH.heightIn.value, 24);
  // a bigger garden needs more rolls: 60 × 40 ft = 200 ft + 3 laps → 4.03 rolls → 5
  const big = { ...f, outline: f.outline.map((p) => ({ x: p.x * 2, y: p.y * 2 })), beds: [] };
  assert.equal(takeoff(big).counts.find((c) => c.sku === "hw-cloth-2x50")!.qty, 5);
  // other fence tiers don't get it
  for (const tier of ["good", "better", "best"] as const) {
    assert.equal(takeoff({ ...f, fence: { ...f.fence!, tier } }).counts.some((c) => c.sku === "hw-cloth-2x50"), false);
  }
  // priced (placeholder) so the bid total includes it
  assert.ok(t.cost.lines.some((l) => l.sku === "hw-cloth-2x50" && l.extUsd > 0));
});

test("M7c redline: a 1×2 cedar cloth batten in every Excellent bay, screwed 12 in O.C.", () => {
  const f = sample(), t = takeoff(f);
  const bays = t.pieces.filter((p) => p.tag === "CP");
  const bt = t.pieces.filter((p) => p.tag === "BT");
  assert.ok(bt.length > 0);
  assert.equal(bt.reduce((s, p) => s + p.qty, 0), bays.reduce((s, p) => s + p.qty, 0));      // one per bay, none on the gate
  assert.ok(bt.every((p) => p.member === "1x2" && p.species === "cedar"));
  assert.ok(t.counts.some((c) => c.sku === "screw-batten-100" && c.qty >= 1));
  assert.ok(t.cost.lines.some((l) => l.sku === "cedar-1x2" && l.extUsd > 0));                  // priced (placeholder)
  assert.equal(RABBIT_CLOTH.batten.basis.kind, "owner");
  // the batten screws into a mid-rail behind the cloth's top edge (24 in falls mid-panel)
  assert.equal(t.pieces.filter((p) => p.tag === "RM").reduce((s, p) => s + p.qty, 0), bays.reduce((s, p) => s + p.qty, 0));
  assert.ok(RABBIT_CLOTH.midRailTopIn.value - LUMBER["2x4"].w < RABBIT_CLOTH.heightIn.value && RABBIT_CLOTH.heightIn.value < RABBIT_CLOTH.midRailTopIn.value);
  for (const tier of ["good", "better", "best"] as const)
    assert.equal(takeoff({ ...f, fence: { ...f.fence!, tier } }).pieces.some((p) => p.tag === "BT"), false);
});

test("A3: general notes (Not engineered, footing rule) export to rules.json", () => {
  assert.deepEqual(GENERAL_NOTES.map((n) => n.id), ["GN-1", "GN-2"]);
  assert.ok(GENERAL_NOTES.every((n) => n.basis.kind === "owner"));
  assert.equal(GENERAL_NOTES[0].appliesTo, "every-sheet");                 // Not engineered: every sheet (A3)
  assert.equal(GENERAL_NOTES[1].appliesTo, "concrete-post-sheets");        // footing note: concrete-post sheets only (A7)
  assert.ok(!CONCRETE_POST_SHEETS.some((s) => s.startsWith("B-") || s === "D-101"));
  assert.match(GENERAL_NOTES[0].text, /^Not engineered\./);
  assert.match(GENERAL_NOTES[1].text, new RegExp(`${FOOTING.holeDia} in hole`));
  assert.match(GENERAL_NOTES[1].text, /36 in minimum/);
  assert.match(GENERAL_NOTES[1].text, /6 in of compacted gravel/);
  assert.match(GENERAL_NOTES[1].text, /belled/);
  assert.match(GENERAL_NOTES[1].text, /Gate posts are set in concrete at every fence level/);
  const json = JSON.parse(readFileSync(new URL("./generated/rules.json", import.meta.url), "utf8"));
  assert.deepEqual(json.generalNotes, JSON.parse(JSON.stringify(GENERAL_NOTES)));
  assert.equal(json.rabbitCloth.heightIn.value, 24);
});

test("M2: beam runs are in the takeoff so sheets draw the same pieces they count", () => {
  const t = takeoff(sample());
  assert.equal(t.beams.length, 4);
  const faces = t.beams.reduce((s, b) => s + b.faces.outside.length + b.faces.inside.length, 0);
  assert.equal(faces, t.pieces.filter((p) => p.tag === "B").reduce((s, p) => s + p.qty, 0));
  assert.equal(t.beams.filter((b) => b.runThrough).length, 2);   // N and S run through, E and W hang (A2)
});

test("M5: beam framing details come from the takeoff: bolts, hangers, tails, deer-wire hardware", () => {
  const t = takeoff(sample());
  const count = (sku: string) => t.counts.filter((c) => c.sku === sku).reduce((s, c) => s + c.qty, 0);
  assert.equal(t.beams.reduce((s, b) => s + b.bolts.reduce((u, x) => u + x.n, 0), 0), count("bolt-8"));
  assert.equal(count("bolt-8"), 68);                                       // 2 × 20 posts + 2 × 14 ply joints
  assert.equal(t.beams.reduce((s, b) => s + b.hangers.length, 0), count("hanger-2x8"));
  assert.equal(count("hanger-2x8"), 8);                                   // 2 hung sides × 2 ends × 2 plies
  for (const b of t.beams) {
    assert.equal(b.tailsAt.length, b.tails);
    for (let i = 1; i < b.tailsAt.length; i++) assert.ok(b.tailsAt[i] - b.tailsAt[i - 1] <= 16 + 1e-9);
    if (b.runThrough) assert.deepEqual([b.tailsAt[0], b.tailsAt.at(-1)], [b.a0, b.a1]);
    else assert.ok(b.tailsAt[0] >= 13.5 - 1e-9 && b.hangers.every((h) => h.s === b.a0 || h.s === b.a1));
  }
  assert.equal(t.pieces.filter((p) => p.tag === "T").reduce((s, p) => s + p.qty, 0), t.beams.reduce((s, b) => s + b.tailsAt.length, 0));
  assert.equal(count("wire-strainer"), 3 * 4 + 2);                        // 3 strands × 4 sides, + 66 and 80 split at the gate
  assert.equal(count("crimp-sleeve"), count("wire-strainer") * 4);
  assert.ok(count("hanger-fasteners-100") >= 1);
});

test("M11: the hive stand is an add-on in the same takeoff, outside the bid alternates", () => {
  const f = sample(), base = takeoff(f), withStand = takeoff({ ...f, hiveStand: true });
  const addon = withStand.cost.lines.filter((l) => l.scope === "addon");
  assert.equal(addon.length, 7);
  assert.equal(withStand.cost.byScope.addon, 14 + 16 + 8 + 8 * 2.5 + 10 + 4 * 3 + 3 * 6);   // H-101 list, as the app priced it
  assert.ok(Math.abs(withStand.cost.totalUsd - base.cost.totalUsd - withStand.cost.byScope.addon!) < 1e-9);
  assert.notEqual(inputHash({ ...f, hiveStand: true }), inputHash(f));
  assert.deepEqual(alternates({ ...f, hiveStand: true }).offered.map((a) => a.deltaUsd), alternates(f).offered.map((a) => a.deltaUsd));
});

test("M12 I-PICKS: every pick has a sun need; a crop in too little sun is a warning, never an error", () => {
  const f = sample();
  const bedSun = f.beds.map((b) => ({ bed: b.n, hours: b.n === 3 ? 4.2 : 9.8 }));
  const plantings: Planting[] = [
    { crop: "tomato", bed: 1, half: "a", plants: 2 }, { crop: "lettuce-leaf", bed: 3, half: "b", plants: 36 },
    { crop: "pepper", bed: 3, half: "a", plants: 9, manual: true },
  ];
  const withPlants: GardenFile = { ...f, picks: ["tomato", "lettuce-leaf", "pepper", "artichoke"], plants: { bedSun, plantings } };
  const v = validate(withPlants, takeoff(withPlants), TODAY);
  const picks = v.findings.filter((x) => x.code === "I-PICKS");
  assert.ok(picks.every((x) => x.severity === "warning"));
  assert.equal(renderGate(takeoff(withPlants), v), "render");
  assert.equal(picks.length, 2);
  assert.match(picks.find((x) => x.at?.bed === 3)!.message, /Pepper doesn't fit bed 3: it gets 4.2 hrs of sun and pepper needs 6\+ hrs/);
  assert.match(picks.find((x) => !x.at)!.message, /Artichoke has no sun need on file/);

  const fit = Object.fromEntries(pickFit(withPlants.picks, plantings, bedSun).map((x) => [x.crop, x]));
  assert.equal(fit.tomato.verdict, "works");
  assert.deepEqual(fit.tomato.judged, { bed: 1, hours: 9.8 });
  assert.equal(fit["lettuce-leaf"].verdict, "works");        // 3–4 hrs need, bed 3 gets 4.2
  assert.equal(fit.pepper.verdict, "doesnt-fit");
  assert.equal(fit.artichoke.verdict, "unknown");
  // not placed yet: judged on the sunniest bed
  const loose = pickFit(["carrot"], [], [{ bed: 1, hours: 5.5 }, { bed: 2, hours: 5.96 }])[0];
  assert.deepEqual([loose.verdict, loose.judged], ["works", { bed: null, hours: 5.96 }]);   // 5.96 shows as 6.0
  assert.equal(pickFit(["carrot"], [], [])[0].verdict, "unknown");                          // no sun study yet
  assert.deepEqual([sunNeedLabel(6), sunNeedLabel(3), sunNeedLabel(4)], ["6+ hrs", "3–4 hrs", "4+ hrs"]);
  // Jason, 2026-12-08: broccoli 6+ hrs, radish 4–6 hrs.
  assert.deepEqual([CROP_SUN.broccoli, sunNeedLabel(6, "broccoli"), sunNeedLabel(4, "radish"), sunNeedLabel(4, "beet")], ["full", "6+ hrs", "4–6 hrs", "4+ hrs"]);
  const shade = [{ bed: 1, hours: 4.5 }];
  assert.deepEqual(pickFit(["broccoli", "radish"], [{ crop: "broccoli", bed: 1, half: "a", plants: 4 }, { crop: "radish", bed: 1, half: "b", plants: 256 }], shade).map((x) => x.verdict), ["doesnt-fit", "works"]);
});

test("M12: a garden file without picks or plantings adds no I-PICKS findings and keeps its input hash", () => {
  const f = sample();
  assert.equal(validate(f, takeoff(f), TODAY).findings.filter((x) => x.code === "I-PICKS").length, 0);
  assert.equal(inputHash(f), inputHash({ ...f }));
  for (const [id, cls] of Object.entries(CROP_SUN)) assert.ok(SUN_NEED[cls].value > 0, id);
});

test("M13: standard concrete is Quikrete 1101 80 lb (0.60 cu ft), 24 h wait; covers exist only with a fence and say why", () => {
  assert.equal(FOOTING.bagYieldCuFt.value, 0.6);
  assert.equal(FOOTING.cureHours.value, 24);
  const f = sample(), t = takeoff(f);
  assert.equal(t.counts.find((c) => c.sku === "concrete-80")!.qty, 100);
  const hoops = t.counts.find((c) => c.sku === "pvc-hoop-10")!, net = t.counts.find((c) => c.sku === "deer-net-7x100")!;
  assert.equal(hoops.qty, 24); assert.equal(net.qty, 1);
  assert.equal(+(t.cost.byScope.covers!).toFixed(2), 168.23);
  assert.match(hoops.from, /gate is not hung/);
  assert.equal(takeoff({ ...f, fence: null }).counts.some((c) => c.scope === "covers"), false);
});

test("M13 steps: every fence level and no fence give an ordered step list whose needs all exist", () => {
  for (const tier of ["good", "better", "best", "excellent", "none"] as const) {
    const f = sample();
    if (tier === "none") f.fence = null; else f.fence!.tier = tier;
    const t = takeoff(f), steps = buildSteps(f, t), ids = steps.map((s) => s.id);
    assert.equal(new Set(ids).size, ids.length, `${tier}: unique ids`);
    steps.forEach((s, i) => s.needs.forEach((n) => assert.ok(ids.indexOf(n) >= 0 && ids.indexOf(n) < i, `${tier}: ${s.id} needs ${n} earlier`)));
    assert.equal(steps.some((s) => s.phase === "Posts in concrete" || s.phase === "Gate"), tier !== "none", `${tier}: fence steps only with a fence`);
    assert.equal(steps.some((s) => s.id === "ccover"), tier !== "none");
    assert.ok(totalHours(steps).high > totalHours(steps).low);
    if (tier !== "none") assert.equal(steps.find((s) => s.id === "fset")!.repeat, t.postSpec!.concretePosts === 0 ? 0 : tier === "good" || tier === "better" ? 2 : tier === "best" ? t.postSpec!.concretePosts : t.fence!.posts.length);
  }
  const ex = buildSteps(sample(), takeoff(sample()));
  assert.equal(ex.find((s) => s.id === "ghead")!.needsCureHours, 24);
  assert.equal(ex.find((s) => s.id === "fset")!.estimated, true);
});

test("M13 schedule: sample packs into weekends, concrete wait respected, beds fill in the order given", async () => {
  const { packSchedule } = await import("./schedule.ts");
  const f = sample(), steps = buildSteps(f, takeoff(f));
  const sch = packSchedule(steps, { crew: 2, start: "2027-04-17", cureHours: 24 });
  assert.ok(sch.weekends.length >= 5 && sch.weekends.length <= 9, `weekends ${sch.weekends.length}`);
  assert.ok(sch.lowWeekends <= sch.weekends.length);
  const needing = new Set(steps.filter((s) => s.needsCureHours).map((s) => s.id));
  assert.ok(sch.days.every((d) => d.items.every((x) => !needing.has(x.step.id) || d.date > sch.lastPost!)), "nothing that needs cured concrete runs on or before the last post day");
  const ordered = packSchedule(steps, { crew: 2, start: "2027-04-17", cureHours: 24, bedOrder: [3, 6, 2, 0, 1, 4, 5, 7] });
  assert.ok(ordered.fills[3] <= ordered.fills[7], "first bed in the order fills no later than the last");
  const g = sample(); g.fence = null;
  const none = packSchedule(buildSteps(g, takeoff(g)), { crew: 1, start: "2027-04-17" });
  assert.ok(none.days.length > 0 && none.lastPost === null);
  console.log("sample crew 2:", sch.weekends.length, "weekends", sch.days[0].date, "to", sch.endDate, "| low", sch.lowWeekends, sch.lowEndDate, "| lastDig", sch.lastDig, "| fills", JSON.stringify(sch.fills));
});

test("M13 steps: bed level changes the bed steps (Good one course, Best adds cap and stain)", () => {
  const ids = (tier: "good" | "better" | "best") => { const f = sample(); f.beds = f.beds.map((b) => (b.type.kind === "wood" ? { ...b, type: { ...b.type, tier } } : b)); return buildSteps(f, takeoff(f)).map((s) => s.id); };
  const g = ids("good"), b = ids("better"), x = ids("best");
  assert.ok(!g.includes("btop") && !g.includes("bline") && b.includes("btop") && b.includes("bline") && !b.includes("bcap") && x.includes("bcap") && x.includes("bstain"));
});

test("M13 steps: stock tanks and in-ground beds get their own steps and still pack", async () => {
  const { packSchedule } = await import("./schedule.ts");
  const mk = (kind: "tank" | "ground") => { const f = sample(); f.beds = f.beds.map((b) => ({ ...b, type: kind === "tank" ? { kind: "stockTank" as const, size: "2x8" as const, perBed: 2 as const } : { kind: "inGround" as const, wFt: 4, lFt: 8, moundIn: 6 } })); return f; };
  const tf = mk("tank"), t = buildSteps(tf, takeoff(tf)), ids = t.map((s) => s.id);
  assert.ok(["tpad", "trail", "tdrill", "tset", "sfill"].every((i) => ids.includes(i)) && !ids.includes("bbot") && !ids.includes("gamend"));
  assert.equal(t.find((s) => s.id === "sfill")!.repeat, 8);
  const sch = packSchedule(t, { crew: 2, start: "2027-04-17", cureHours: 24 });
  assert.equal(Object.keys(sch.fills).length, 8, "every tank bed gets a fill day");
  const gf = mk("ground"), g = buildSteps(gf, takeoff(gf)), gi = g.map((s) => s.id);
  assert.ok(gi.includes("gamend") && !gi.includes("sfill") && !gi.includes("bbot"));
  const gs = packSchedule(g, { crew: 2, start: "2027-04-17", cureHours: 24 });
  assert.equal(Object.keys(gs.fills).length, 8);
});
