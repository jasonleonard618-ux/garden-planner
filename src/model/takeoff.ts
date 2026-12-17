/**
 * takeoff(file, prices): the ONE function that turns a garden file into every geometry, piece, board, count,
 * cubic yard and dollar. Screens, cut lists, shopping lists, the bid form and PDF sheets all read its result.
 * Ported from construction-set/project-set/model.py, with Jason's D1-D11 decisions (2026-11-30).
 */
import {
  COVERS, BED, BED_TIERS, BEST, RABBIT_CLOTH, DRIP, EXCELLENT, FENCE_TIERS, FOOTING, LIGHT_FRAME, LUMBER, PATHS, RULES_VERSION, SITE,
  SOIL_MIXES, SOIL_ORDER, TANKS, TANK_BASE, labelFor, type FenceTier, type Member, type MixId, type Species, type WoodTier,
} from "./rules.ts";
import { DEFAULT_PRICES, findPrice, type PriceBook } from "./prices.ts";
import { bestPack } from "./pack.ts";
import {
  add, compassLabel, dist, dot, interiorAngles, mul, pointInPoly, rectFootprint, segSegDist, signedArea, sub, unit, bearingOf,
} from "./geometry.ts";
import type {
  AltId, BeamRun, BedGeometry, DripLateral, BedInstance, CostLine, CostScope, Count, DripTakeoff, FenceLayout, FenceRun, FenceSide, GardenFile, GateGeometry,
  PackResult, PathTakeoff, Piece, Post, SoilTakeoff, Takeoff, XY,
} from "./types.ts";

const EPS = 1e-6;
const ceilTo = (v: number, step: number) => Math.ceil(v / step - 1e-9) * step;

// ================================================================ hashing

/** Stable JSON (sorted keys) so the same garden always hashes the same. */
export function stableStringify(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stableStringify).join(",")}]`;
  if (v && typeof v === "object") return `{${Object.keys(v as object).sort().map((k) => `${JSON.stringify(k)}:${stableStringify((v as Record<string, unknown>)[k])}`).join(",")}}`;
  return JSON.stringify(v);
}
function fnv1a(s: string, seed: number) {
  let h = seed >>> 0;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}
export function inputHash(file: GardenFile, prices: PriceBook = DEFAULT_PRICES) {
  const s = `${stableStringify(file)}|${RULES_VERSION}|${prices.version}`;
  return fnv1a(s, 0x811c9dc5) + fnv1a(s, 0x2b992ddf);
}

// ================================================================ beds

const tankArea = (w: number, l: number) => (l - w) * w + Math.PI * (w / 2) ** 2;

export function bedGeometry(b: BedInstance): BedGeometry {
  const t = b.type;
  if (t.kind === "wood" || t.kind === "lowSun") {
    const W = t.wFt * 12, L = t.lFt * 12, wall = LUMBER[BED.board].t;
    const h = BED_TIERS[t.tier].courses * LUMBER[BED.board].w;
    const inside = { w: W - 2 * wall, l: L - 2 * wall };
    const fill = h - BED.woodRimGap.value;
    return { n: b.n, kind: t.kind, outside: { w: W, l: L }, inside, heightIn: h, fillDepthIn: fill,
      fillCuFt: (inside.w * inside.l * fill) / 1728, mix: "wood", footprint: rectFootprint(b.at, b.bearingDeg, W, L) };
  }
  if (t.kind === "stockTank") {
    const k = TANKS[t.size];
    const W = k.w * t.perBed, L = k.l, fill = k.h - BED.tankRimGap.value, a = tankArea(k.w, k.l);
    return { n: b.n, kind: t.kind, outside: { w: W, l: L }, inside: { w: W, l: L }, heightIn: k.h, fillDepthIn: fill,
      fillCuFt: (t.perBed * a * fill) / 1728, mix: "tank", footprint: rectFootprint(b.at, b.bearingDeg, W, L),
      tanks: { size: t.size, count: t.perBed, areaSqIn: a } };
  }
  const W = t.wFt * 12, L = t.lFt * 12;
  return { n: b.n, kind: t.kind, outside: { w: W, l: L }, inside: { w: W, l: L }, heightIn: t.moundIn, fillDepthIn: 0,
    fillCuFt: 0, mix: null, footprint: rectFootprint(b.at, b.bearingDeg, W, L) };
}

function bedPieces(b: BedInstance, g: BedGeometry): Piece[] {
  const t = b.type;
  if (t.kind !== "wood" && t.kind !== "lowSun") return [];
  const tier = BED_TIERS[t.tier], c = tier.courses, sheet = t.kind === "lowSun" ? "E-101" : tier.sheet;
  const sp: Species = t.species;
  const out: Piece[] = [
    { tag: "S", member: BED.board, species: sp, lengthIn: g.outside.l, qty: 2 * c, scope: "bed", sheet, desc: "Side board, full length" },
    { tag: "E", member: BED.board, species: sp, lengthIn: g.inside.w, qty: 2 * c, scope: "bed", sheet, desc: "End board, fits between the sides" },
    { tag: "P", member: BED.cornerPost, species: sp, lengthIn: g.heightIn + BED.postIntoSoil.value, qty: 4, scope: "bed", sheet, desc: "Corner post, bed height + 2 in" },
  ];
  if (tier.cap) {
    const o = 2 * BED.capOverhang.value;
    out.push({ tag: "C1", member: BED.cap, species: sp, lengthIn: g.outside.l + o, qty: 2, scope: "bed", sheet, desc: "Seat cap, long, mitered" });
    out.push({ tag: "C2", member: BED.cap, species: sp, lengthIn: g.outside.w + o, qty: 2, scope: "bed", sheet, desc: "Seat cap, end, mitered" });
  }
  return out;
}

const embedFor = (frostIn: number) => Math.max(frostIn, FOOTING.minDepth.value);
/** D1: concrete bags per post from net hole volume, rounded up per post. */
export function bagsPerPost(frostIn: number) {
  const net = Math.PI * (FOOTING.holeDia / 2) ** 2 - FOOTING.post ** 2;
  return Math.ceil((net * (embedFor(frostIn) + FOOTING.crown)) / 1728 / FOOTING.bagYieldCuFt.value - 1e-9);
}
const gravelPerPostCuFt = () => (Math.PI * (FOOTING.holeDia / 2) ** 2 * FOOTING.gravelBelow) / 1728;

function lightFramePieces(b: BedInstance, g: BedGeometry, frostIn: number): { pieces: Piece[]; counts: Count[] } {
  const L = g.outside.l, short = g.outside.w + LIGHT_FRAME.shortSideExtraIn.value;
  const beam = L + 2 * LIGHT_FRAME.beamOverhangIn.value;
  const purlins = Math.floor(beam / LIGHT_FRAME.purlinOC.value);
  const sheet = "E-101", ref = `Bed ${b.n} light frame`;
  const pieces: Piece[] = [
    { tag: "LP", member: "4x4", species: "pt", lengthIn: LIGHT_FRAME.topIn.value + embedFor(frostIn), qty: 4, scope: "frame", sheet, desc: "Frame post, top at 7'-0\" plus embed" },
    { tag: "LB", member: "2x6", species: "pt", lengthIn: beam, qty: 2, scope: "frame", sheet, desc: "Beam, outer face of posts" },
    { tag: "LU", member: "2x4", species: "pt", lengthIn: short + 2 * LIGHT_FRAME.purlinOverhangIn.value, qty: purlins, scope: "frame", sheet, desc: "Purlin on edge, 24 in O.C." },
    { tag: "LK", member: "2x4", species: "pt", lengthIn: LIGHT_FRAME.kneeBraceIn.value, qty: 8, scope: "frame", sheet, desc: "Knee brace, 45°" },
  ];
  const counts: Count[] = [
    { sku: "bolt-7", item: '1/2" × 7" HDG carriage bolt, washer, nut', qty: 8, unit: "sets", scope: "frame", from: `${ref}: 2 per post` },
    { sku: "hurricane-tie", item: "Hurricane tie, galvanized", qty: 2 * purlins, unit: "ea", scope: "frame", from: `${ref}: 2 per purlin` },
    { sku: "led-linear", item: "Wet-location linear LED grow light", qty: Math.ceil((LIGHT_FRAME.fixtures.value * L) / 96), unit: "ea", scope: "frame", from: `${ref}: 3 per 8 ft; installed by a licensed electrician` },
    { sku: "gravel-cuft", item: '3/4" crushed gravel', qty: 4 * gravelPerPostCuFt(), unit: "cu ft", scope: "frame", from: `${ref}: 6 in under each post` },
  ];
  return { pieces: pieces.map((p) => ({ ...p, desc: `${p.desc} (${ref})` })), counts };
}

// ================================================================ fence layout (any polygon)

export function fenceLayout(file: GardenFile): FenceLayout | null {
  const f = file.fence;
  if (!f) return null;
  const ring = file.outline, n = ring.length, maxBay = FENCE_TIERS[f.tier].maxBayOC;
  const sides: FenceSide[] = [], posts: Post[] = [];
  let gate = { side: f.gate.side, s0: 0, s1: 0 };
  for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n], Ls = dist(a, b), u = unit(sub(b, a));
    const stops: number[] = [0];
    let gs: [number, number] | null = null;
    if (i === f.gate.side) {
      const half = f.gate.clearIn / 2 + FOOTING.post / 2;
      gs = [f.gate.centerIn - half, f.gate.centerIn + half];
      gate = { side: i, s0: gs[0], s1: gs[1] };
      stops.push(gs[0], gs[1]);
    }
    stops.push(Ls);
    const runs: FenceRun[] = [];
    for (let k = 0; k + 1 < stops.length; k++) {
      const s0 = stops[k], s1 = stops[k + 1];
      if (gs && Math.abs(s0 - gs[0]) < EPS && Math.abs(s1 - gs[1]) < EPS) { runs.push({ fromIn: s0, toIn: s1, bays: 1, ocIn: s1 - s0, gate: true }); continue; }
      const nb = Math.max(1, Math.ceil((s1 - s0) / maxBay - 1e-9));
      runs.push({ fromIn: s0, toIn: s1, bays: nb, ocIn: (s1 - s0) / nb, gate: false });
    }
    const postS: number[] = [];
    for (const r of runs) for (let j = 0; j < r.bays; j++) {
      const s = r.fromIn + j * r.ocIn;
      const kind: Post["kind"] = j === 0 && r.fromIn === 0 ? "corner" : gs && (Math.abs(s - gs[0]) < EPS || Math.abs(s - gs[1]) < EPS) ? "gate" : "line";
      postS.push(s);
      posts.push({ tag: "", kind, side: i, s, at: add(a, mul(u, s)) });
    }
    const outward = { x: u.y, y: -u.x };   // counter-clockwise outline: outward normal is to the right
    const faces = (bearingOf(outward) + 360) % 360;
    sides.push({ index: i, a, b, u, lengthIn: Ls, facesDeg: faces, label: compassLabel(faces), runs, postS });
  }
  posts.forEach((p, k) => (p.tag = `P${k + 1}`));
  const perim = sides.reduce((s, x) => s + x.lengthIn, 0);
  return { sides, posts, perimeterIn: perim, fenceLengthIn: perim - f.gate.clearIn, maxBayOC: maxBay, gate };
}

/** Split a beam run into pieces with joints on post centres, each ≤ maxLen; `avoid` staggers the two faces. */
function beamPieces(postS: number[], start: number, end: number, maxLen: number, avoid: number[] = []) {
  const joints = postS.filter((p) => p > start + EPS && p < end - EPS);
  const pieces: [number, number][] = [], used: number[] = [];
  let s = start;
  while (end - s > maxLen + EPS) {
    const ok = joints.filter((j) => j > s && j <= s + maxLen + EPS);
    if (!ok.length) throw new Error("beam run has no post within one board length");
    const pref = ok.filter((j) => avoid.every((a) => Math.abs(j - a) > EPS));
    const j = Math.max(...(pref.length ? pref : ok));
    pieces.push([s, j]); used.push(j); s = j;
  }
  pieces.push([s, end]);
  return { pieces, used };
}

type FenceOut = { pieces: Piece[]; counts: Count[]; postSpec: Takeoff["postSpec"]; notes: string[]; beams?: BeamRun[] };

function fenceTakeoff(file: GardenFile, lay: FenceLayout): FenceOut {
  const f = file.fence!, tier = FENCE_TIERS[f.tier], frost = file.frost.depthIn;
  const embed = embedFor(frost), bags = bagsPerPost(frost);
  const P = lay.perimeterIn / 12, lf = lay.fenceLengthIn / 12, nposts = lay.posts.length;
  const corners = lay.posts.filter((p) => p.kind === "corner").length, gatePosts = lay.posts.filter((p) => p.kind === "gate").length;
  const pieces: Piece[] = [], counts: Count[] = [], notes: string[] = [];
  const c = (sku: string, item: string, qty: number, unit: string, from: string, scope: CostScope = "fence") => counts.push({ sku, item, qty, unit, scope, from });
  const sheet = tier.sheet;
  let postSpec: Takeoff["postSpec"] = null;

  if (f.tier === "good" || f.tier === "better") {
    const sku = tier.linePost;
    // Gate posts go in concrete at every level (Jason, 2026-12-01): two PT 4x4s replace two steel T-posts.
    const gp = gatePosts, gpLen = tier.heightAboveGrade + embed + FOOTING.postIntoGravel;
    c(sku, `Steel T-post, ${sku === "tpost-4" ? 4 : 6} ft`, nposts - gp, "posts", `${nposts - gp} line and corner posts (${sheet})`);
    pieces.push({ tag: "PG", member: "4x4", species: "pt", lengthIn: gpLen, qty: gp, scope: "fence", sheet, desc: "Gate post, set in concrete" });
    c("concrete-80", "Quikrete Concrete Mix 1101, 80 lb bag", bags * gp, "bags", `${bags} per gate post × ${gp} (D1)`);
    c("gravel-cuft", '3/4" crushed gravel', +(gravelPerPostCuFt() * gp).toFixed(1), "cu ft", "6 in under each gate post");
    postSpec = { linePostLenIn: tier.heightAboveGrade + (tier.lineEmbed as number), cornerGatePostLenIn: gpLen, embedIn: tier.lineEmbed as number, bagsPerConcretePost: bags, concretePosts: gp };
    if (f.tier === "good") c("hex-3x50", "1 in hex mesh, 3 ft × 50 ft (2 ft up, 12 in apron)", Math.ceil(lf / 50), "rolls", `${lf.toFixed(1)} lin ft of fence`);
    else {
      c("weld-4x50", "Welded wire, 4 ft × 50 ft", Math.ceil(lf / 50), "rolls", `${lf.toFixed(1)} lin ft of fence`);
      c("hex-4x50", "1 in hex mesh, 4 ft × 50 ft (18 in floppy top, 24 in apron)", Math.ceil((2 * lf) / 50), "rolls", "cut lengthwise; two strips per foot of fence");
    }
    c("staples-25", "Landscape staples, pack of 25", Math.ceil(lf / 2 / 25), "packs", "one every 2 ft along the apron");
    c(f.tier === "good" ? "gate-kit-good" : "gate-kit-better", "4 ft gate kit", 1, "kit", sheet, "gate");
    return { pieces, counts, postSpec, notes };
  }

  if (f.tier === "best") {
    // D3: line posts 10 ft PT at 24 in; corner and gate posts set in concrete to the frost rule.
    const line = nposts - corners - gatePosts, cgLen = tier.heightAboveGrade + embed + FOOTING.postIntoGravel;
    pieces.push({ tag: "PL", member: "4x4", species: "pt", lengthIn: tier.heightAboveGrade + (tier.lineEmbed as number), qty: line, scope: "fence", sheet, desc: "Line post, 24 in in the ground" });
    pieces.push({ tag: "PC", member: "4x4", species: "pt", lengthIn: cgLen, qty: corners + gatePosts, scope: "fence", sheet, desc: "Corner or gate post, set in concrete" });
    // H-braces: one along each run at a corner, one at each gate post.
    for (const p of lay.posts.filter((q) => q.kind !== "line")) {
      const side = lay.sides[p.side];
      const run = side.runs.find((r) => !r.gate && (Math.abs(r.fromIn - p.s) < EPS || Math.abs(r.toIn - p.s) < EPS)) ?? side.runs.find((r) => !r.gate)!;
      const prevSide = lay.sides[(p.side - 1 + lay.sides.length) % lay.sides.length];
      const runs = p.kind === "corner" ? [run, prevSide.runs.filter((r) => !r.gate).at(-1)!] : [run];
      for (const r of runs) {
        const len = r.ocIn - FOOTING.post;
        pieces.push({ tag: "HB", member: "4x4", species: "pt", lengthIn: len, qty: 1, scope: "fence", sheet, desc: "H-brace rail" });
        c("ht-wire-ft", "High-tensile wire, 12.5 ga (brace)", Math.ceil(2 * Math.hypot(len, BEST.braceHeight.value) / 12 * (1 + BEST.braceWireExtra)), "ft", `${p.tag}: diagonal tension wire, doubled`);
      }
    }
    const cp = corners + gatePosts;
    c("concrete-80", "Quikrete Concrete Mix 1101, 80 lb bag", bags * cp, "bags", `${bags} per corner/gate post × ${cp} (D1)`);
    c("gravel-cuft", '3/4" crushed gravel', +(gravelPerPostCuFt() * cp).toFixed(1), "cu ft", "6 in under each concrete post");
    c("deer-8x100", "Deer fence, 8 ft × 100 ft", Math.ceil(lf / 100), "rolls", `${lf.toFixed(1)} lin ft of fence`);
    c("hex-3x50", "1 in hex mesh, 3 ft × 50 ft (bottom 2 ft and apron)", Math.ceil(lf / 50), "rolls", `${lf.toFixed(1)} lin ft of fence`);
    c("staples-25", "Landscape staples, pack of 25", Math.ceil(lf / 2 / 25), "packs", "one every 2 ft along the apron");
    c("gate-best", "8 ft tall wood gate with hardware (F-103)", 1, "gate", sheet, "gate");
    postSpec = { linePostLenIn: tier.heightAboveGrade + (tier.lineEmbed as number), cornerGatePostLenIn: cgLen, embedIn: embed, bagsPerConcretePost: bags, concretePosts: cp };
    return { pieces, counts, postSpec, notes };
  }

  // ---------------- Excellent (F-104, F-501), bay by bay
  const postLen = tier.heightAboveGrade + embed + FOOTING.postIntoGravel;   // D2
  const nSides = lay.sides.length;
  const angles = interiorAngles(file.outline);
  if (nSides % 2 === 1 || angles.some((a) => Math.abs(a - 90) > 1)) notes.push("Pergola beam corners on this outline are not square: the corner beam detail is by the builder.");
  const longest = lay.sides.reduce((m, s) => (s.lengthIn > m.lengthIn + EPS ? s : m), lay.sides[0]).index;
  let tails = 0, battenScrews = 0;
  const beams: BeamRun[] = [];
  for (const s of lay.sides) {
    for (const r of s.runs) {
      if (r.gate) continue;
      const cl = r.ocIn - FOOTING.post;
      pieces.push({ tag: "K", member: "2x8", species: "cedar", lengthIn: cl, qty: r.bays, scope: "fence", sheet, desc: "Kickboard, between posts" });
      pieces.push({ tag: "R", member: "2x4", species: "cedar", lengthIn: cl, qty: 2 * r.bays, scope: "fence", sheet, desc: "Panel frame rail, top and bottom" });
      pieces.push({ tag: "V", member: "2x4", species: "cedar", lengthIn: EXCELLENT.frameCleat, qty: 2 * r.bays, scope: "fence", sheet, desc: "Panel frame cleat, on the post" });
      pieces.push({ tag: "CP", member: "panel", species: "steel", lengthIn: cl, qty: r.bays, scope: "fence", sheet, desc: "Cattle panel, cut at a vertical wire" });
      pieces.push({ tag: "RM", member: "2x4", species: "cedar", lengthIn: cl - 2 * LUMBER["2x4"].t, qty: r.bays, scope: "fence", sheet, desc: "Panel frame mid-rail, behind the cloth's top edge" });
      pieces.push({ tag: "BT", member: "1x2", species: "cedar", lengthIn: cl, qty: r.bays, scope: "fence", sheet, desc: "Cloth batten, over the top edge of the hardware cloth" });
      battenScrews += r.bays * (Math.ceil((cl - 4) / RABBIT_CLOTH.battenScrewOC.value) + 1);
    }
    const runThrough = ((s.index - longest + nSides) % nSides) % 2 === 0 && !(nSides % 2 === 1 && s.index === (longest - 1 + nSides) % nSides);
    const [a0, a1] = runThrough ? [-EXCELLENT.runThroughPast, s.lengthIn + EXCELLENT.runThroughPast] : [EXCELLENT.hangInset, s.lengthIn - EXCELLENT.hangInset];
    const sp = [...s.postS, s.lengthIn];
    const f1 = beamPieces(sp, a0, a1, EXCELLENT.beamMaxPiece);
    const f2 = beamPieces(sp, a0, a1, EXCELLENT.beamMaxPiece, f1.used);
    for (const [x0, x1] of [...f1.pieces, ...f2.pieces]) pieces.push({ tag: "B", member: "2x8", species: "cedar", lengthIn: x1 - x0, qty: 1, scope: "fence", sheet: "F-104", desc: "Pergola beam piece, joints on posts" });
    // M5: tails spaced evenly, 16 in O.C. max; hung sides keep clear of the run-through side's tails at each corner.
    const BM = EXCELLENT.beam, tc = BM.tailCornerClearIn.value;
    const [t0, t1] = runThrough ? [a0, a1] : [tc, s.lengthIn - tc];
    const nt = Math.ceil((t1 - t0) / EXCELLENT.tailOC - EPS) + 1;
    const tailsAt = Array.from({ length: nt }, (_, i) => t0 + ((t1 - t0) * i) / (nt - 1));
    tails += nt;
    // Through-bolts: 2 at every post the beam crosses; where a ply joint lands on a post, a column each side of it.
    const jointS = [...f1.used, ...f2.used];
    const bolts: { s: number; n: number }[] = [];
    for (const ps of sp.filter((q) => q >= a0 - EPS && q <= a1 + EPS)) {
      if (jointS.some((j) => Math.abs(j - ps) < EPS)) bolts.push({ s: ps - BM.jointBoltOffsetIn.value, n: 2 }, { s: ps + BM.jointBoltOffsetIn.value, n: 2 });
      else bolts.push({ s: ps, n: 2 });
    }
    if (!runThrough) bolts.splice(0, bolts.length, ...bolts.filter((b) => b.s > 0 + EPS && b.s < s.lengthIn - EPS));
    const hangers = runThrough ? [] : ([a0, a1].flatMap((x) => (["outside", "inside"] as const).map((face) => ({ s: x, face }))));
    beams.push({ side: s.index, a0, a1, faces: { outside: f1.pieces as [number, number][], inside: f2.pieces as [number, number][] }, runThrough, tails: nt, tailsAt, bolts, hangers });
    pieces.push({ tag: "T", member: "2x4", species: "cedar", lengthIn: EXCELLENT.tailLen, qty: nt, scope: "fence", sheet: "F-104", desc: "Rafter tail, 16 in O.C. max" });
  }
  pieces.push({ tag: "PS", member: "4x4", species: "cedar", lengthIn: postLen, qty: nposts, scope: "fence", sheet, desc: "Post, 9'-0\" above grade" });
  const gc = f.gate.clearIn, G = EXCELLENT.gate;
  pieces.push(
    { tag: "G1", member: "2x4", species: "cedar", lengthIn: G.stile, qty: 2, scope: "gate", sheet: "F-501", desc: "Gate stile" },
    { tag: "G2", member: "2x4", species: "cedar", lengthIn: gc - 1, qty: 3, scope: "gate", sheet: "F-501", desc: "Gate rail" },
    { tag: "G3", member: "2x4", species: "cedar", lengthIn: G.brace, qty: 1, scope: "gate", sheet: "F-501", desc: "Gate brace, cut to fit" },
    { tag: "H", member: "2x8", species: "cedar", lengthIn: gc + G.headerExtra, qty: 2, scope: "gate", sheet: "F-501", desc: "Gate header, one each face" },
    { tag: "SL", member: "2x6", species: "pt", lengthIn: gc + 0.5, qty: 1, scope: "gate", sheet: "F-501", desc: "PT sill, top flush with grade" },
    { tag: "GP", member: "panel", species: "steel", lengthIn: gc - 4, qty: 1, scope: "gate", sheet: "F-501", desc: "Cattle panel, gate infill" },
  );
  c("concrete-80", "Quikrete Concrete Mix 1101, 80 lb bag", bags * nposts, "bags", `${bags} per post × ${nposts} (D1)`);
  c("gravel-cuft", '3/4" crushed gravel', +(gravelPerPostCuFt() * nposts).toFixed(1), "cu ft", "6 in in the bottom of every hole");
  const nBolts = beams.reduce((s, b) => s + b.bolts.reduce((t, x) => t + x.n, 0), 0);
  const nHangers = beams.reduce((s, b) => s + b.hangers.length, 0);
  c("bolt-8", '1/2" × 8" HDG through-bolt, washers, nut', nBolts, "sets", "2 per post, plus 1 each side of every beam joint");
  c("hanger-2x8", "Face-mount hanger for 2×8, HDG", nHangers, "ea", "hung beams: 2 ends × 2 faces");
  c("hanger-fasteners-100", "Hanger nails or connector screws, maker's listed, box of 100", Math.ceil((nHangers * EXCELLENT.beam.hangerFasteners.value) / EXCELLENT.beam.hangerFastenersPerBox), "boxes", `${EXCELLENT.beam.hangerFasteners.value} per hanger`);
  // Deer wires (M5): the lower strands stop at the gate posts; only the gate strands cross the opening above the header.
  const W = EXCELLENT.wire, ns = EXCELLENT.wireStrands.length, crossGate = W.gateStrands.value.length;
  const runs = ns * nSides + (ns - crossGate);   // each strand per side, plus the gate side split for strands that stop at the gate
  c("ht-wire-ft", "High-tensile wire, 12.5 ga", Math.ceil((ns * P - (ns - crossGate) * (f.gate.clearIn / 12)) * (1 + EXCELLENT.wireExtra)), "ft", `${ns} strands at ${EXCELLENT.wireStrands.join(", ")} in, only ${W.gateStrands.value.join(", ")} in across the gate; 10% for wraps`);
  c("standoff", W.standoff.value, ns * nposts, "ea", "one per strand per post");
  c("wire-strainer", "In-line ratchet wire strainer for 12.5 ga", runs * W.tensionersPerRun.value, "ea", "one per strand per run");
  c("crimp-sleeve", "Crimp sleeve for 12.5 ga wire", runs * 2 * W.sleevesPerEnd.value, "ea", `${W.sleevesPerEnd.value} per wire end, 2 ends per run`);
  c("hex-3x50", "1 in hex mesh, 3 ft × 50 ft (slit into 1 ft apron strips)", Math.ceil(lf / 150), "rolls", `${lf.toFixed(1)} lin ft of 1 ft apron`);
  c("staples-25", "Landscape staples, pack of 25", Math.ceil(lf / 25), "packs", "12 in O.C. along the apron");
  // A2: 24 in hardware cloth, continuous along every bay and across the gate (the whole perimeter); apron above stays.
  const RC = RABBIT_CLOTH, clothSplices = Math.ceil(P / RC.rollFt.value) - 1;
  const clothFt = P + (clothSplices * RC.spliceLapIn.value) / 12;
  c("hw-cloth-2x50", `${RC.mesh.value}, 24 in × 50 ft (low 24 in of every bay and the gate)`, Math.ceil(clothFt / RC.rollFt.value), "rolls",
    `${P.toFixed(1)} ft perimeter incl. ${(f.gate.clearIn / 12).toFixed(1)} ft gate + ${clothSplices} × 6 in laps; ${RC.source}`);
  c("cloth-staples-250", '1" HDG poultry staples, box of 250', Math.ceil((2 * Math.ceil((P * 12) / RC.fastenOC.value)) / RC.staplesPerBox), "boxes",
    `bottom edge into the kickboard and tacking the top edge before the batten, ${RC.fastenOC.value} in O.C.; ${RC.source}`);
  c("fence-staples-lb", '1 1/2" HDG fence staples', Math.ceil(lf / 50 + 1), "lb", "panels to frames");
  c("screw-batten-100", '1 1/4" exterior screws, box of 100', Math.ceil(battenScrews / RC.battenScrewsPerBox), "boxes", `cloth battens, ${RC.battenScrewOC.value} in O.C. (${battenScrews} screws); M7c redline 2026-12-07`);
  c("screw-tails", "Exterior screws for rafter tails, 3 in, box", Math.ceil((EXCELLENT.beam.tailScrews.value * tails) / 75), "boxes", `${EXCELLENT.beam.tailScrews.value} per tail`);
  c("gate-hw-excellent", "Gate hardware set HW-1 to HW-5 (F-501)", 1, "set", "F-501", "gate");
  postSpec = { linePostLenIn: postLen, cornerGatePostLenIn: postLen, embedIn: embed, bagsPerConcretePost: bags, concretePosts: nposts };
  return { pieces, counts, postSpec, notes, beams };
}

// ================================================================ gate

/** Leaf swing: sweep 0..90° in 0.5° steps; the leaf may not touch a bed or another fence side. */
export function gateGeometry(file: GardenFile, lay: FenceLayout, beds: BedGeometry[]): GateGeometry {
  const g = file.fence!.gate, side = lay.sides[g.side];
  const inward: XY = { x: -side.u.y, y: side.u.x };
  const hingeS = g.hinge === "left" ? g.centerIn - g.clearIn / 2 : g.centerIn + g.clearIn / 2;
  const hinge = add(side.a, mul(side.u, hingeS));
  const closedDir = g.hinge === "left" ? side.u : mul(side.u, -1);
  const openDir = g.swing === "in" ? inward : mul(inward, -1);
  const leaf = g.clearIn - SITE.gateLeafGap.value;
  const obstacles: { name: string; poly: XY[] }[] = g.swing === "in" ? beds.map((b) => ({ name: `Bed ${b.n}`, poly: b.footprint })) : [];
  const ring = file.outline, others: [XY, XY][] = [];
  for (let i = 0; i < ring.length; i++) if (i !== g.side) others.push([ring[i], ring[(i + 1) % ring.length]]);
  const leafAt = (deg: number) => {
    const t = (deg * Math.PI) / 180;
    return add(hinge, mul(add(mul(closedDir, Math.cos(t)), mul(openDir, Math.sin(t))), leaf));
  };
  const gapTo = (tip: XY) => {
    let m = Infinity, who: string | null = null;
    for (const o of obstacles) {
      if (pointInPoly(tip, o.poly) || pointInPoly(hinge, o.poly)) return { m: 0, who: o.name };
      for (let i = 0; i < o.poly.length; i++) {
        const d = segSegDist(hinge, tip, o.poly[i], o.poly[(i + 1) % o.poly.length]);
        if (d < m) { m = d; who = o.name; }
      }
    }
    for (const [p, q] of others) { const d = segSegDist(hinge, tip, p, q); if (d < m && d > EPS) { m = d; who = "the fence"; } if (d <= EPS) return { m: 0, who: "the fence" }; }
    return { m, who };
  };
  let maxOpen = 90, blockedBy: string | null = null;
  for (let deg = 0.5; deg <= 90 + EPS; deg += 0.5) {
    const r = gapTo(leafAt(deg));
    if (r.m < 0.5) { maxOpen = deg - 0.5; blockedBy = r.who; break; }
  }
  const clearance = blockedBy ? null : gapTo(leafAt(90)).m;
  // Path straight in from the gate: free width between the nearest beds left and right of the gate centreline.
  const C = add(side.a, mul(side.u, g.centerIn));
  // Outer limits are the gate side's own ends; beds anywhere in the garden's depth narrow it.
  const depth = Math.max(...ring.map((p) => dot(sub(p, C), inward)));
  let left = -g.centerIn, right = side.lengthIn - g.centerIn;
  for (const b of beds) {
    const ss = b.footprint.map((p) => dot(sub(p, C), side.u)), tt = b.footprint.map((p) => dot(sub(p, C), inward));
    if (Math.max(...tt) <= 0 || Math.min(...tt) >= depth) continue;
    const s0 = Math.min(...ss), s1 = Math.max(...ss);
    if (s1 <= 0) left = Math.max(left, s1); else if (s0 >= 0) right = Math.min(right, s0); else { left = 0; right = 0; }
  }
  return { clearIn: g.clearIn, leafIn: leaf, hinge, closedDir, openDir, maxOpenDeg: maxOpen, blockedBy, clearanceAt90In: clearance, pathWidthAtGateIn: Math.max(0, right - left) };
}

// ================================================================ soil, drip, paths

export function soilTakeoff(beds: BedGeometry[]): SoilTakeoff[] {
  const out: SoilTakeoff[] = [];
  for (const mix of ["wood", "tank"] as MixId[]) {
    const net = beds.filter((b) => b.mix === mix).reduce((s, b) => s + b.fillCuFt, 0);
    if (net <= 0) continue;
    const extra = 1 + SOIL_ORDER.settleExtra.value;
    out.push({
      mix, netCuFt: net,
      parts: SOIL_MIXES[mix].parts.map((p) => {
        const partNet = net * p.fraction;
        const orderCuYd = ceilTo((partNet * extra) / 27, SOIL_ORDER.bulkRoundYd.value);
        return { key: p.key, label: p.label, fraction: p.fraction, netCuFt: partNet, orderCuYd,
          orderBags: p.key === "soilless" ? Math.ceil((partNet * extra) / SOIL_ORDER.soillessBagCuFt.value - 1e-9) : undefined };
      }),
    });
  }
  return out;
}

function dripTakeoff(file: GardenFile, beds: BedGeometry[], lay: FenceLayout | null): DripTakeoff | null {
  if (file.water !== "drip") return null;
  let feeds = 0, runs = 0, emitterIn = 0;
  for (const b of beds) {
    if (b.kind === "wood" || b.kind === "lowSun") { feeds += 1; runs += DRIP.emitterRunsPerWoodBed; emitterIn += DRIP.emitterRunsPerWoodBed * b.inside.l; }
    else if (b.kind === "stockTank" && b.tanks) { feeds += b.tanks.count; runs += DRIP.emitterRunsPerTank * b.tanks.count; emitterIn += DRIP.emitterRunsPerTank * b.tanks.count * b.outside.l; }
  }
  // Mainline: from the gate straight down the main path, plus a lateral to each bed along the route D-101 draws (M5):
  // tee off the main at a path just past one end of the bed (never across another bed), run across to the bed's centre
  // line, then turn into the bed end. u = along the gate side, n = into the garden, both from the gate centre C.
  let mainIn = 0;
  const laterals: DripLateral[] = [];
  let main: DripTakeoff["main"] = null;
  if (lay && file.fence) {
    const side = lay.sides[file.fence.gate.side], inward = { x: -side.u.y, y: side.u.x };
    const C = add(side.a, mul(side.u, file.fence.gate.centerIn));
    const depth = Math.max(...file.outline.map((p) => dot(sub(p, C), inward)));
    main = { from: C, u: side.u, n: inward, depthIn: depth };
    mainIn = depth;
    const proj = (b: BedGeometry) => {
      const us = b.footprint.map((p) => dot(sub(p, C), side.u)), ns = b.footprint.map((p) => dot(sub(p, C), inward));
      return [Math.min(...us), Math.max(...us), Math.min(...ns), Math.max(...ns)];
    };
    const fed = beds.filter((b) => b.kind !== "inGround");
    for (const b of fed) {
      const [u0, u1, n0, n1] = proj(b), uc = (u0 + u1) / 2;
      const clear = (nn: number) => { const lo = Math.min(0, uc), hi = Math.max(0, uc); return fed.every((o) => { const [q0, q1, q2, q3] = proj(o); return !(lo < q1 && hi > q0 && q2 < nn && nn < q3); }); };
      const cands = [n1 + DRIP.lateralPathOffsetIn.value, n0 - DRIP.lateralPathOffsetIn.value].filter((nn) => nn > 0 && nn < depth && clear(nn));
      const nn = cands.length ? cands[0] : (n0 + n1) / 2;
      const end = nn > n1 ? n1 : n0;
      const lengthIn = Math.abs(uc) + Math.abs(end - nn);
      laterals.push({ bed: b.n, teeAtIn: nn, acrossIn: uc, endIn: end, lengthIn });
      mainIn += lengthIn;
    }
  } else {
    const xs = file.outline.map((p) => p.x), ys = file.outline.map((p) => p.y);
    mainIn = Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  }
  const mainlineFt = Math.ceil(mainIn / 12 + DRIP.leadFt.value);
  const emitterFt = Math.ceil(emitterIn / 12);
  return { mainlineFt, feeds, runs, emitterFt, emitterRolls: Math.ceil(emitterFt / DRIP.rollFt), mainRolls: Math.ceil(mainlineFt / DRIP.rollFt), head: DRIP.head, main, laterals };
}

function pathTakeoff(file: GardenFile, beds: BedGeometry[]): PathTakeoff {
  const area = (Math.abs(signedArea(file.outline)) - beds.reduce((s, b) => s + Math.abs(signedArea(b.footprint)), 0)) / 144;
  const a = Math.max(0, area), surface = file.paths.surface, depth = PATHS.depthIn[surface];
  return { areaSqFt: a, surface, depthIn: depth, volumeCuYd: Math.ceil(((a * depth) / 12 / 27) * 10) / 10,
    fabricRolls: surface === "gravel" ? Math.ceil(a / PATHS.fabricRollSqFt) : 0, cardboardBoxes: surface === "cardboard" ? Math.ceil(a / PATHS.cardboardSqFtPerBox) : 0 };
}

// ================================================================ the takeoff

export function takeoff(file: GardenFile, prices: PriceBook = DEFAULT_PRICES): Takeoff {
  const beds = file.beds.map(bedGeometry);
  const pieces: Piece[] = [], counts: Count[] = [], notes: string[] = [];
  const c = (sku: string, item: string, qty: number, unit: string, scope: CostScope, from: string) => { if (qty > 0) counts.push({ sku, item, qty, unit, scope, from }); };

  // beds
  let screws = 0, linerSqFt = 0, stainBeds = 0, compostInGroundCuFt = 0;
  const tanks: Record<string, number> = {};
  file.beds.forEach((b, i) => {
    const g = beds[i], t = b.type;
    pieces.push(...bedPieces(b, g).map((p) => ({ ...p, desc: `${p.desc} (Bed ${b.n})` })));
    if (t.kind === "wood" || t.kind === "lowSun") {
      const tier = BED_TIERS[t.tier];
      screws += tier.courses * 8 * BED.screwsPerBoardEnd.value + (tier.cap ? 4 * BED.capScrewsPerPiece.value : 0);
      if (tier.liner) linerSqFt += (2 * (g.outside.w + g.outside.l) / 12) * (g.heightIn / 12);
      if (tier.stain) stainBeds++;
      if (t.kind === "lowSun" && t.lightFrame) { const lfp = lightFramePieces(b, g, file.frost.depthIn); pieces.push(...lfp.pieces); counts.push(...lfp.counts); }
    } else if (t.kind === "stockTank") {
      tanks[TANKS[t.size].sku] = (tanks[TANKS[t.size].sku] ?? 0) + t.perBed;
    } else {
      compostInGroundCuFt += (g.outside.w * g.outside.l * BED.inGroundCompostIn.value) / 1728;
    }
  });
  c("screw-3in", '#10 × 3" exterior screws, box of 75', Math.ceil(screws / 75), "boxes", "bed", `${screws} screws: 3 per board end per face (D9)`);
  c("liner-roll", "6 mil poly liner, 10 × 25 ft", Math.ceil(linerSqFt / BED.linerRollSqFt.value - 1e-9), "rolls", "bed", `${linerSqFt.toFixed(0)} sq ft, soil side of boards only`);
  c("stain-gal", "Semi-transparent exterior stain", Math.ceil(stainBeds / BED.bedsPerGallonStain.value), "gal", "bed", "outside faces only");
  const tankCount = Object.values(tanks).reduce((s, n) => s + n, 0);
  for (const [sku, n] of Object.entries(tanks)) c(sku, `Galvanized stock tank (${sku.replace("tank-", "")} ft)`, n, "tanks", "bed", "B-104");
  c("block-4x8x16", "Solid concrete block, 4 × 8 × 16 in", TANK_BASE.blocksPerTank.value * tankCount, "blocks", "bed", "two rails of 6 per tank");
  c("stone-dust", "Stone dust (paver base), 0.5 cu ft bag", TANK_BASE.stoneDustBagsPerTank.value * tankCount, "bags", "bed", "2 in, leveled, under the blocks");
  c("galv-spray", "Zinc-rich cold-galvanizing spray", Math.ceil(tankCount / TANK_BASE.tanksPerGalvCan.value), "cans", "bed", "drilled hole edges");
  if (compostInGroundCuFt > 0) c("compost-yd", "Finished compost to dig in, 3 in", Math.ceil((compostInGroundCuFt / 27) * 10) / 10, "cu yd", "soil", "in-ground beds");

  // soil
  const soil = soilTakeoff(beds);
  for (const s of soil) for (const p of s.parts) {
    if (p.key === "soilless") c("soilless-bag", p.label + ", 2 cu ft bag", p.orderBags!, "bags", "soil", `${s.mix} mix, net ${p.netCuFt.toFixed(1)} cu ft + 10%`);
    else c(p.key === "topsoil" ? "topsoil-yd" : "compost-yd", p.label, p.orderCuYd, "cu yd", "soil", `${s.mix} mix, net ${p.netCuFt.toFixed(1)} cu ft + 10%, half-yard rounding per part (D4)`);
  }

  // fence and gate
  const lay = fenceLayout(file);
  let gate: GateGeometry | null = null, postSpec: Takeoff["postSpec"] = null, beams: BeamRun[] = [];
  if (lay) {
    const fo = fenceTakeoff(file, lay);
    pieces.push(...fo.pieces); counts.push(...fo.counts); notes.push(...fo.notes); postSpec = fo.postSpec; beams = fo.beams ?? [];
    gate = gateGeometry(file, lay, beds);
    // covers: only while the fence is unfinished (M13, Jason 2026-12-15)
    const nb = file.beds.length;
    c("pvc-hoop-10", "1/2 in PVC pipe, 10 ft (bed cover hoop)", nb * COVERS.hoopsPerBed.value, "pipes", "covers", `${COVERS.hoopsPerBed.value} per bed. ${COVERS.why}`);
    c("deer-net-7x100", "Deer netting, 7 × 100 ft roll", Math.ceil(nb / COVERS.bedsPerNettingRoll.value), "rolls", "covers", `one roll per ${COVERS.bedsPerNettingRoll.value} beds. ${COVERS.why}`);
  }

  // water
  const drip = dripTakeoff(file, beds, lay);
  if (drip) {
    c("drip-head", "Drip head assembly: " + drip.head.join(", "), 1, "set", "water", "D-101");
    c("drip-main-50", "½ in mainline tubing, 50 ft", drip.mainRolls, "rolls", "water", `${drip.mainlineFt} ft along the main path`);
    c("drip-tee", "Tee and ½ in riser", drip.feeds, "sets", "water", "one per bed, one per stock tank");
    c("drip-emitter-50", "Emitter tubing, 12 in spacing, 50 ft", drip.emitterRolls, "rolls", "water", `${drip.runs} runs, ${drip.emitterFt} ft`);
    c("drip-fittings", "Fittings, end caps and stakes", drip.feeds, "kits", "water", "one per feed");
  } else if (file.water === "soaker") {
    const n = beds.filter((b) => b.kind !== "inGround").length;
    c("soaker-25", "Soaker hose, 25 ft", n, "hoses", "water", "one per bed");
    c("hose-splitter", "Garden hose splitter + lead hose", 1, "set", "water", "");
  }

  // paths
  const path = pathTakeoff(file, beds);
  if (path.surface === "gravel") { c("fabric-3x50", "Landscape fabric, 3 × 50 ft", path.fabricRolls, "rolls", "path", `${path.areaSqFt.toFixed(0)} sq ft`); c("gravel-pea-yd", "Pea gravel, 2 in deep", path.volumeCuYd, "cu yd", "path", `${path.areaSqFt.toFixed(0)} sq ft`); }
  if (path.surface === "chips" || path.surface === "cardboard") c("chips-yd", "Wood chips, 3 in deep", path.volumeCuYd, "cu yd", "path", `${path.areaSqFt.toFixed(0)} sq ft`);
  if (path.surface === "cardboard") c("cardboard-box", "Plain brown cardboard, tape removed", path.cardboardBoxes, "boxes", "path", "overlap edges 6 in");

  // add-ons: the hive stand from the Bees tab (sheet H-101; its own priced list, not part of the bid alternates)
  if (file.hiveStand) for (const h of HIVE_STAND) c(h.sku, h.item, h.qty, h.unit, "addon", "H-101");

  // packing: one pack per cut-list group (beds, fence + gate, light frames) and member + species,
  // so each sheet's cutting diagram only holds its own pieces.
  const groups = new Map<string, { member: Member; species: Species | "steel"; list: { tag: string; lengthIn: number }[] }>();
  for (const p of pieces) {
    const key = packKey(p);
    if (!groups.has(key)) groups.set(key, { member: p.member, species: p.species, list: [] });
    for (let k = 0; k < p.qty; k++) groups.get(key)!.list.push({ tag: p.tag, lengthIn: p.lengthIn });
  }
  const packs: PackResult[] = [...groups.entries()].map(([key, g]) => bestPack(key, g.member, g.species, g.list));

  if (file.frost.basis === "assumed") notes.push(`Frost depth ${file.frost.depthIn} in is assumed. Confirm your town's frost depth with its building department before setting posts.`);

  const cost = priceIt(file, packs, counts, pieces, prices);
  return { inputHash: inputHash(file, prices), rulesVersion: RULES_VERSION, priceBookVersion: prices.version, beds, gate, fence: lay, beams, postSpec, pieces, packs, counts, soil, drip, path, cost, notes };
}

/** H-101 hive stand bill of materials (moved from src/lib/build.ts hiveStandLines in M11, same items and quantities). */
const HIVE_STAND = [
  { sku: "hive-4x4-8", item: "4×4 ground-contact treated or cedar, 8 ft (4 legs)", qty: 1, unit: "boards" },
  { sku: "hive-2x6-12", item: "2×6 ground-contact treated or cedar, 12 ft (2 rails)", qty: 1, unit: "boards" },
  { sku: "hive-2x6-6", item: "2×6, 6 ft (3 blocks)", qty: 1, unit: "boards" },
  { sku: "hive-bolt", item: "½ × 6 in carriage bolt, nut, washer, hot-dip galvanized", qty: 8, unit: "sets" },
  { sku: "hive-screws", item: "3 in exterior screws, coated", qty: 1, unit: "box" },
  { sku: "hive-paver", item: "12 × 12 × 2 in concrete paver", qty: 4, unit: "pavers" },
  { sku: "hive-gravel", item: "Paver base gravel, 0.5 cu ft bag", qty: 3, unit: "bags" },
];

const SPECIES_NAME: Record<string, string> = { cedar: "Cedar", pine: "Untreated pine", pt: "Pressure-treated", steel: "" };

const packGroup = (p: Piece): CostScope => (p.scope === "gate" ? "fence" : p.scope);
/** "bed:cedar-2x10", "fence:cedar-4x4", "frame:pt-4x4". */
export const packKey = (p: Piece) => `${packGroup(p)}:${p.species}-${p.member}`;
const scopeOfPack = (key: string): CostScope => key.split(":")[0] as CostScope;

function priceIt(file: GardenFile, packs: PackResult[], counts: Count[], pieces: Piece[], prices: PriceBook): Takeoff["cost"] {
  const region = file.region.state || "US";
  const lines: CostLine[] = [];
  for (const pk of packs) {
    const scope = scopeOfPack(pk.key);
    for (const [ftS, qty] of Object.entries(pk.byLength)) {
      const ft = Number(ftS);
      const sku = pk.member === "panel" ? "panel" : `${pk.species}-${pk.member}`;
      const e = findPrice(prices, sku, region);
      const unitUsd = e ? (pk.member === "panel" ? e.usd : e.usd * ft) : 0;
      const item = pk.member === "panel" ? `${labelFor("panel")}, ${ft} ft` : `${SPECIES_NAME[pk.species]} ${labelFor(pk.member)}, ${ft} ft`;
      lines.push({ sku, item, qty, unit: pk.member === "panel" ? "panels" : "boards", unitUsd, extUsd: unitUsd * qty, scope,
        price: e ? { region: e.region, asOf: e.asOf, source: e.source, placeholder: !!e.placeholder, channel: e.channel ?? "retail" } : null });
    }
  }
  for (const k of counts) {
    const e = findPrice(prices, k.sku, region);
    const unitUsd = e?.usd ?? 0;
    lines.push({ sku: k.sku, item: k.item, qty: k.qty, unit: k.unit, unitUsd, extUsd: unitUsd * k.qty, scope: k.scope,
      price: e ? { region: e.region, asOf: e.asOf, source: e.source, placeholder: !!e.placeholder, channel: e.channel ?? "retail" } : null });
  }
  const byScope: Partial<Record<CostScope, number>> = {};
  for (const l of lines) byScope[l.scope] = (byScope[l.scope] ?? 0) + l.extUsd;
  const dates = lines.map((l) => l.price?.asOf).filter(Boolean) as string[];
  return { lines, totalUsd: lines.reduce((s, l) => s + l.extUsd, 0), byScope, priceAsOf: dates.sort()[0] ?? "" };
}

// ================================================================ bid: base = owner's picks, alternates add or (deduct)

export type Alternate = { id: AltId; label: string; scope: "beds" | "fence" | "water"; sheets: string[]; totalUsd: number; deltaUsd: number; chosen: boolean };

/** Every alternate the bid could carry for this garden (`offered`, for the screen where the owner picks), and the ones the
 *  owner put on the bid (`alts`, A6). Default: none chosen, base bid only. */
export function alternates(file: GardenFile, prices: PriceBook = DEFAULT_PRICES): { baseUsd: number; alts: Alternate[]; offered: Alternate[] } {
  const base = takeoff(file, prices);
  const chosen = new Set(file.bidAlternates ?? []);
  const sum = (t: Takeoff, scopes: CostScope[]) => scopes.reduce((s, k) => s + (t.cost.byScope[k] ?? 0), 0);
  const offered: Alternate[] = [];
  const add = (a: Omit<Alternate, "chosen">) => offered.push({ ...a, chosen: chosen.has(a.id) });
  const woodTiers = new Set(file.beds.flatMap((b) => (b.type.kind === "wood" || b.type.kind === "lowSun" ? [b.type.tier] : [])));
  if (woodTiers.size) {
    const bedScopes: CostScope[] = ["bed", "soil", "frame"];
    for (const tier of ["good", "better", "best"] as WoodTier[]) {
      if (woodTiers.size === 1 && woodTiers.has(tier)) continue;
      const alt: GardenFile = { ...file, beds: file.beds.map((b) => (b.type.kind === "wood" || b.type.kind === "lowSun" ? { ...b, type: { ...b.type, tier } } : b)) };
      const t = takeoff(alt, prices);
      add({ id: `beds-${tier}`, label: `${BED_TIERS[tier].name} beds`, scope: "beds", sheets: [BED_TIERS[tier].sheet], totalUsd: sum(t, bedScopes), deltaUsd: sum(t, bedScopes) - sum(base, bedScopes) });
    }
  }
  if (file.fence) {
    for (const tier of ["good", "better", "best", "excellent"] as FenceTier[]) {
      if (tier === file.fence.tier) continue;
      const t = takeoff({ ...file, fence: { ...file.fence, tier } }, prices);
      add({ id: `fence-${tier}`, label: `${FENCE_TIERS[tier].name} fence`, scope: "fence", sheets: tier === "excellent" ? [FENCE_TIERS[tier].sheet, "F-501"] : [FENCE_TIERS[tier].sheet],
        totalUsd: sum(t, ["fence", "gate"]), deltaUsd: sum(t, ["fence", "gate"]) - sum(base, ["fence", "gate"]) });
    }
  }
  if (file.water === "drip") {
    const t = takeoff({ ...file, water: "hand" }, prices);
    add({ id: "water-nodrip", label: "Delete drip irrigation", scope: "water", sheets: [], totalUsd: sum(t, ["water"]), deltaUsd: sum(t, ["water"]) - sum(base, ["water"]) });
  }
  return { baseUsd: base.cost.totalUsd, alts: offered.filter((a) => a.chosen), offered };
}
