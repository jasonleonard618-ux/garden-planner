/**
 * validate(file, takeoff): the invariant checklist from the spec. Errors block the PDF and bid form; warnings
 * render with a note on the sheet; info shows on screen only. Sheet layout checks run per sheet in validateSheet().
 */
import {
  BED, FENCE_TIERS, FOOTING, FROST_RANGE, LUMBER, PRICE_MAX_AGE_DAYS, SITE, SOIL_MIXES, SOIL_ORDER, TOL, stockFor,
} from "./rules.ts";
import { FREE_OK } from "./prices.ts";
import { convexOverlap, distToOutline, pointInPoly, polyGap, selfIntersects, signedArea } from "./geometry.ts";
import { alternates, bagsPerPost, inputHash, packKey, soilTakeoff } from "./takeoff.ts";
import { used } from "./pack.ts";
import { pickFit, sunNeedLabel } from "./plants.ts";
import type { GardenFile, Takeoff } from "./types.ts";

export type Severity = "error" | "warning" | "info";
export type Finding = { code: string; severity: Severity; message: string; at?: { bed?: number; side?: number; post?: string; sheet?: string } };
export type Validation = { ok: boolean; findings: Finding[]; inputHash: string; checkedAt: string };

const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;
const fmtIn = (x: number) => `${Math.round(x * 4) / 4} in`;

export function validate(file: GardenFile, t: Takeoff, opts: { today?: string; cropNames?: Record<string, string> } = {}): Validation {
  const F: Finding[] = [];
  const err = (code: string, message: string, at?: Finding["at"]) => F.push({ code, severity: "error", message, at });
  const warn = (code: string, message: string, at?: Finding["at"]) => F.push({ code, severity: "warning", message, at });

  // ---------------- input
  if ((file as { schemaVersion?: number }).schemaVersion !== 2) err("I-SCHEMA", "This garden file is from an older version. Open it in the app once so it can be updated.");
  const ring = file.outline;
  if (ring.length < 3 || Math.abs(signedArea(ring)) < 1) err("I-OUTLINE", "The garden outline needs at least three corners and some area.");
  else {
    if (signedArea(ring) < 0) err("I-OUTLINE", "The garden outline runs clockwise; it must be counter-clockwise.");
    if (selfIntersects(ring)) err("I-OUTLINE", "The garden outline crosses itself. Redraw it so the edges don't cross.");
  }
  const fr = file.frost.depthIn;
  if (!(fr >= FROST_RANGE.min && fr <= FROST_RANGE.max)) err("I-FROST", `Frost depth ${fr} in is outside ${FROST_RANGE.min}-${FROST_RANGE.max} in. Check the number with your town.`);
  else if (file.frost.basis === "state-code") F.push({ code: "I-FROST", severity: "info", message: `Frost depth ${fr} in is the ${file.region.state} State Building Code value. Your town can ask for deeper; check with its building department.` });
  else if (file.frost.basis === "assumed") warn("I-FROST", `Frost depth ${fr} in is assumed. Confirm it with your town's building department before setting posts.`);
  // A6: every chosen alternate must be one the bid can offer for this garden (not the owner's own pick).
  if (file.bidAlternates?.length) {
    const offered = new Set(alternates(file).offered.map((a) => a.id));
    for (const id of file.bidAlternates) if (!offered.has(id)) err("I-ALT", `Alternate "${id}" can't go on this bid: it is the owner's own pick or doesn't apply to this garden.`);
    if (new Set(file.bidAlternates).size !== file.bidAlternates.length) err("I-ALT", "An alternate is listed twice on the bid.");
  }
  for (const b of file.beds) {
    const tp = b.type;
    if (tp.kind === "wood" || tp.kind === "lowSun") {
      if (tp.wFt > BED.maxWidthFt.value) warn("I-BEDSIZE", `Bed ${b.n} is ${tp.wFt} ft wide. Beds over 4 ft are hard to reach from both sides.`, { bed: b.n });
      if (tp.lFt * 12 > Math.max(...LUMBER["2x10"].stockFt) * 12) err("I-BEDSIZE", `Bed ${b.n} is longer than the longest 2×10 a yard stocks (16 ft).`, { bed: b.n });
    }
  }

  // I-PICKS (M12): every pick has a sun need, and each one gets it where it's planted. Never blocks the plan:
  // a crop in too little sun still grows, with a smaller harvest, so these are warnings the owner can override.
  if (file.picks.length) {
    const name = (id: string) => opts.cropNames?.[id] ?? id[0].toUpperCase() + id.slice(1).replace(/-/g, " ");
    const plantings = file.plants?.plantings ?? [];
    const bedNs = new Set(file.beds.map((b) => b.n));
    for (const f of pickFit(file.picks, plantings, file.plants?.bedSun ?? [])) {
      if (f.needHours == null) warn("I-PICKS", `${name(f.crop)} has no sun need on file, so we can't say whether it fits your spot.`);
      else if (f.verdict === "doesnt-fit" && f.judged) {
        const h = Math.round(f.judged.hours * 10) / 10;
        warn("I-PICKS", f.judged.bed != null
          ? `${name(f.crop)} doesn't fit bed ${f.judged.bed}: it gets ${h} hrs of sun and ${name(f.crop).toLowerCase()} needs ${sunNeedLabel(f.needHours, f.crop)}. Expect a smaller harvest, or move it to a sunnier bed.`
          : `${name(f.crop)} doesn't fit your spot: it needs ${sunNeedLabel(f.needHours, f.crop)} and your sunniest bed gets ${h}.`, f.judged.bed != null ? { bed: f.judged.bed } : undefined);
      }
    }
    for (const p of plantings) {
      if (!file.picks.includes(p.crop)) warn("I-PICKS", `Bed ${p.bed} has ${name(p.crop).toLowerCase()} planted, but it isn't one of your picks.`, { bed: p.bed });
      if (file.beds.length && !bedNs.has(p.bed)) warn("I-PICKS", `${name(p.crop)} is placed in bed ${p.bed}, which isn't in this garden.`);
    }
  }

  // ---------------- geometry
  const beds = t.beds;
  for (const g of beds) {
    const inside = g.footprint.every((p) => pointInPoly(p, ring));
    const crosses = ring.length >= 3 && polyGap(g.footprint, ring) === 0 && !inside;
    if (!inside || crosses) err("G-INSIDE", `Bed ${g.n} sits partly outside the garden outline.`, { bed: g.n });
    else {
      const edge = Math.min(...g.footprint.map((p) => distToOutline(p, ring)), polyGapEdge(g.footprint, ring));
      if (edge < SITE.edgeOffset.value - TOL.len) err("G-INSIDE", `Bed ${g.n} is ${fmtIn(edge)} from the garden edge; keep at least ${SITE.edgeOffset.value} in for walking and the fence apron.`, { bed: g.n });
    }
  }
  for (let i = 0; i < beds.length; i++)
    for (let j = i + 1; j < beds.length; j++) {
      const a = beds[i], b = beds[j];
      if (convexOverlap(a.footprint, b.footprint)) { err("G-OVERLAP", `Beds ${a.n} and ${b.n} overlap.`, { bed: a.n }); continue; }
      const gap = polyGap(a.footprint, b.footprint);
      if (gap < TOL.len) err("G-OVERLAP", `Beds ${a.n} and ${b.n} touch. Leave a path between them.`, { bed: a.n });
      else if (gap < SITE.pathMin.value - TOL.len) warn("G-PATH", `The path between Beds ${a.n} and ${b.n} is ${fmtIn(gap)}, under the ${SITE.pathMin.value} in minimum.`, { bed: a.n });
    }
  for (const g of beds) {
    if (g.kind === "inGround") continue;
    if (!(g.fillDepthIn > 0 && g.fillDepthIn < g.heightIn)) err("G-FILL", `Bed ${g.n}: soil depth must be above 0 and below the bed height.`, { bed: g.n });
    if (g.kind === "wood" || g.kind === "lowSun") {
      const fileBed = file.beds.find((b) => b.n === g.n)!;
      const tier = (fileBed.type as { tier: "good" | "better" | "best" }).tier;
      const want = (tier === "good" ? 1 : 2) * LUMBER["2x10"].w;
      if (!near(g.heightIn, want, TOL.len)) err("G-HEIGHTS", `Bed ${g.n} height ${g.heightIn} in doesn't match the 2×10 courses (${want} in).`, { bed: g.n });
    }
  }
  if (file.fence && t.fence && t.gate) {
    const lay = t.fence, gate = t.gate, gch = file.fence.gate, side = lay.sides[gch.side];
    if (!side) err("G-GATE-SIDE", "The gate is on a side the outline doesn't have.");
    else if (gch.centerIn - gch.clearIn / 2 - FOOTING.post < SITE.gateFromCorner.value || side.lengthIn - (gch.centerIn + gch.clearIn / 2 + FOOTING.post) < SITE.gateFromCorner.value)
      err("G-GATE-SIDE", `The gate is too close to a corner of the ${side.label} side. Slide it at least ${SITE.gateFromCorner.value} in away.`, { side: gch.side });
    const needPath = gch.clearIn + SITE.gatePathExtra.value;
    if (gate.pathWidthAtGateIn < needPath - TOL.len)
      err("G-GATE-PATH", `The path in from the gate is ${fmtIn(gate.pathWidthAtGateIn)} wide; it needs ${fmtIn(needPath)} (gate width + 6 in) for a wheelbarrow.`, { side: gch.side });
    if (gate.maxOpenDeg < SITE.gateSwingMin.value - TOL.deg)
      err("G-GATE-SWING", `The gate only opens ${gate.maxOpenDeg}° before it hits ${gate.blockedBy}. It must open a full 90° for a wheelbarrow.`, { side: gch.side });
    const max = FENCE_TIERS[file.fence.tier].maxBayOC;
    for (const s of lay.sides) for (const r of s.runs) {
      if (r.gate) continue;
      if (r.ocIn > max + TOL.len) err("G-BAYS", `${s.label} side: bays at ${fmtIn(r.ocIn)} O.C. exceed the ${fmtIn(max)} maximum.`, { side: s.index });
    }
    const expectPosts = lay.sides.reduce((n, s) => n + s.runs.reduce((m, r) => m + r.bays, 0), 0);
    if (lay.posts.length !== expectPosts) err("G-POSTS", `Post count ${lay.posts.length} doesn't match the bays (${expectPosts}).`);
    const tags = new Set(lay.posts.map((p) => `${Math.round(p.at.x * 16)},${Math.round(p.at.y * 16)}`));
    if (tags.size !== lay.posts.length) err("G-POSTS", "Two posts sit in the same spot (a corner was counted twice).");
  }

  // ---------------- quantities
  const placed = new Map<string, number>();
  for (const pk of t.packs) {
    const lens = stockFor(pk.member);
    for (const b of pk.boards) {
      if (!lens.includes(b.stockFt)) err("Q-CUT-FIT", `${pk.key}: ${b.stockFt} ft isn't a stocked length.`);
      if (used(b.pieces, 0.125) > b.stockFt * 12 + TOL.len) err("Q-CUT-FIT", `${pk.key}: pieces on a ${b.stockFt} ft board don't fit.`);
      for (const p of b.pieces) { const k = `${pk.key}|${p.tag}|${p.lengthIn.toFixed(4)}`; placed.set(k, (placed.get(k) ?? 0) + 1); }
    }
    const shop = Object.entries(pk.byLength).reduce((s, [, n]) => s + n, 0);
    if (shop !== pk.boards.length) err("Q-SHOP-CUT", `${pk.key}: shopping list (${shop} boards) and cutting diagram (${pk.boards.length}) disagree.`);
    for (const [ft, n] of Object.entries(pk.byLength)) if (pk.boards.filter((b) => b.stockFt === Number(ft)).length !== n) err("Q-SHOP-CUT", `${pk.key}: ${ft} ft board count differs between lists.`);
  }
  const wanted = new Map<string, number>();
  for (const p of t.pieces) { const k = `${packKey(p)}|${p.tag}|${p.lengthIn.toFixed(4)}`; wanted.set(k, (wanted.get(k) ?? 0) + p.qty); }
  for (const k of new Set([...wanted.keys(), ...placed.keys()])) if ((wanted.get(k) ?? 0) !== (placed.get(k) ?? 0)) err("Q-CUT-SUM", `Cut list and cutting diagrams disagree for ${k.split("|").slice(0, 2).join(" ")}.`);
  for (const p of t.pieces) if (p.lengthIn > Math.max(...stockFor(p.member)) * 12 + TOL.len) err("Q-CUT-FIT", `${p.tag} (${fmtIn(p.lengthIn)}) is longer than any stocked ${p.member}.`);

  if (file.fence && t.postSpec) {
    const tier = FENCE_TIERS[file.fence.tier], embed = Math.max(fr, FOOTING.minDepth.value);
    const concreteLen = tier.heightAboveGrade + embed + FOOTING.postIntoGravel;
    const check = (tag: string, need: number) => {
      const p = t.pieces.find((q) => q.tag === tag);
      if (p && p.lengthIn < need - TOL.len) err("Q-POSTLEN", `Posts ${tag} are ${fmtIn(p.lengthIn)}; they need ${fmtIn(need)} (height + frost rule + 2 in).`);
    };
    if (file.fence.tier === "excellent") check("PS", concreteLen);
    if (file.fence.tier === "best") check("PC", concreteLen);
    const conc = t.counts.filter((c) => c.sku === "concrete-80").reduce((s, c) => s + c.qty, 0);
    const expect = bagsPerPost(fr) * t.postSpec.concretePosts;
    if (conc !== expect) err("Q-CONCRETE", `Concrete is ${conc} bags; the hole volumes give ${expect}.`);
  }
  const screws = t.counts.find((c) => c.sku === "screw-3in");
  if (screws) {
    let n = 0;
    for (const b of file.beds) if (b.type.kind === "wood" || b.type.kind === "lowSun") n += (b.type.tier === "good" ? 1 : 2) * 8 * BED.screwsPerBoardEnd.value + (b.type.tier === "best" ? 4 * BED.capScrewsPerPiece.value : 0);
    if (screws.qty !== Math.ceil(n / 75)) err("Q-HW", `Screws: ${screws.qty} boxes listed, ${Math.ceil(n / 75)} needed for ${n} screws.`);
  }
  const fresh = soilTakeoff(beds);
  for (const s of t.soil) {
    const sumBeds = beds.filter((b) => b.mix === s.mix).reduce((a, b) => a + (b.inside.w * b.inside.l * b.fillDepthIn) / 1728 * (b.tanks ? 0 : 1) + (b.tanks ? (b.tanks.count * b.tanks.areaSqIn * b.fillDepthIn) / 1728 : 0), 0);
    if (!near(s.netCuFt, sumBeds, TOL.cuft)) err("Q-SOIL-SUM", `${s.mix} soil ${s.netCuFt.toFixed(2)} cu ft doesn't equal the beds' inside volumes (${sumBeds.toFixed(2)}).`);
    const f = fresh.find((x) => x.mix === s.mix);
    if (!f || !near(f.netCuFt, s.netCuFt, TOL.cuft)) err("Q-SOIL-SUM", `${s.mix} soil total is stale.`);
    const frac = s.parts.reduce((a, p) => a + p.fraction, 0);
    if (!near(frac, 1, 1e-9) || !near(s.parts.reduce((a, p) => a + p.netCuFt, 0), s.netCuFt, TOL.cuft)) err("Q-SOIL-MIX", `${s.mix} mix parts don't add up to the whole.`);
    for (const p of s.parts) {
      const spec = SOIL_MIXES[s.mix].parts.find((q) => q.key === p.key);
      if (!spec || !near(spec.fraction, p.fraction, 1e-9)) err("Q-SOIL-MIX", `${s.mix} mix uses the wrong share of ${p.key}.`);
      const minYd = (p.netCuFt * (1 + SOIL_ORDER.settleExtra.value)) / 27;
      if (p.orderCuYd + 1e-9 < minYd || Math.abs(p.orderCuYd / SOIL_ORDER.bulkRoundYd.value - Math.round(p.orderCuYd / SOIL_ORDER.bulkRoundYd.value)) > 1e-9)
        err("Q-SOIL-ORDER", `${p.label}: order ${p.orderCuYd} cu yd must be net + 10%, rounded up to the half yard.`);
    }
  }
  for (const b of file.beds) {
    if (b.type.kind === "stockTank" && t.pieces.some((p) => p.desc.endsWith(`(Bed ${b.n})`) && p.member === "2x10")) err("Q-TYPES", `Bed ${b.n} is a stock tank but got wood bed boards.`, { bed: b.n });
    if (b.type.kind === "lowSun" && b.type.lightFrame && !t.pieces.some((p) => p.desc.includes(`Bed ${b.n} light frame`))) err("Q-TYPES", `Bed ${b.n} is a low-sun bed with a light frame, but the E-101 frame is missing.`, { bed: b.n });
  }

  // ---------------- cost
  const today = opts.today ?? new Date().toISOString().slice(0, 10);
  const placeholders = new Set<string>();
  const yard = new Map<string, number>();
  for (const l of t.cost.lines) {
    if (!l.price) { err("C-PRICED", `No price for "${l.item}".`); continue; }
    if (l.unitUsd === 0 && !FREE_OK.has(l.sku)) err("C-PRICED", `"${l.item}" is priced at $0.`);
    const age = (Date.parse(today) - Date.parse(l.price.asOf)) / 86400000;
    if (age > PRICE_MAX_AGE_DAYS) warn("C-DATED", `The price for "${l.item}" is from ${l.price.asOf}, over ${PRICE_MAX_AGE_DAYS} days old.`);
    if (l.price.channel === "lumberyard") yard.set(l.item, l.extUsd); else if (l.price.placeholder) placeholders.add(l.item);
  }
  if (yard.size) warn("C-YARD", `${yard.size} lumber lines are priced as estimates because a hardware store does not stock them in these sizes; get a lumberyard quote ($${Math.round([...yard.values()].reduce((a, b) => a + b, 0)).toLocaleString("en-US")} of the total): ${[...yard.keys()].join("; ")}.`);
  if (placeholders.size) warn("C-DATED", `${placeholders.size} prices are provisional and not yet checked against a listing: ${[...placeholders].join("; ")}.`);
  const sum = t.cost.lines.reduce((s, l) => s + l.qty * l.unitUsd, 0);
  if (!near(sum, t.cost.totalUsd, 0.005)) err("C-TOTAL", `Line items add to $${sum.toFixed(2)} but the total says $${t.cost.totalUsd.toFixed(2)}.`);

  // ---------------- stale result
  const h = inputHash(file, { version: t.priceBookVersion, entries: [] });
  if (h !== t.inputHash) err("S-HASH", "These quantities were worked out for an older version of the garden. Recalculate before printing.");

  return { ok: !F.some((f) => f.severity === "error"), findings: F, inputHash: t.inputHash, checkedAt: new Date().toISOString() };
}

/** Gap between a polygon inside the outline and the outline's edges (the outline's corners can poke in). */
function polyGapEdge(P: { x: number; y: number }[], ring: { x: number; y: number }[]) {
  let m = Infinity;
  for (const q of ring) m = Math.min(m, distToOutline(q, P));
  return m;
}

/** Only a passing validation of the same input may render. */
export const renderGate = (t: Takeoff, v: Validation): "render" | "blocked" => (v.ok && v.inputHash === t.inputHash ? "render" : "blocked");

// ================================================================ sheet layout guardrails

export type Box = { x: number; y: number; w: number; h: number };
export type SheetPlan = {
  number: string;
  size: "ARCH-D" | "LETTER";
  width: number; height: number;
  titleBlock: Box;
  rows: { groundY: number | null; views: { id: string; title: string; box: Box; titleBox: Box; groundY?: number; scale: string; kind: "plan" | "detail" | "section" | "elevation" }[] }[];
  tables: { id: string; box: Box; rows: number; rowHeight: number; fontPt: number; continuesOn?: string }[];
  labels: { id: string; box: Box }[];
};
export const SCALE_FLOOR_IN_PER_FT: Record<string, number> = { plan: 1 / 8, elevation: 1 / 4, detail: 1, section: 1 / 2 };
export const TABLE_MIN_PT = 7;

const overlap = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const insideBox = (a: Box, b: Box) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;
/** '1/2" = 1\'-0"' -> 0.5 (inches of paper per foot). */
export function scaleInPerFt(s: string) {
  const m = s.match(/^\s*(?:(\d+)\s+)?(\d+)(?:\/(\d+))?"\s*=\s*1'-0"\s*$/);
  if (!m) return NaN;
  return (m[1] ? Number(m[1]) : 0) + (m[3] ? Number(m[2]) / Number(m[3]) : Number(m[2]));
}

export function validateSheet(s: SheetPlan, issuedSheets: string[] = []): Finding[] {
  const F: Finding[] = [];
  const err = (code: string, message: string) => F.push({ code, severity: "error", message, at: { sheet: s.number } });
  const page: Box = { x: 0, y: 0, w: s.width, h: s.height };
  for (const row of s.rows) {
    const grounds = row.views.map((v) => v.groundY).filter((g): g is number => g !== undefined);
    if (grounds.length > 1 && Math.max(...grounds) - Math.min(...grounds) > 0.5) err("S-GROUND", `${s.number}: ground lines in a row differ by ${(Math.max(...grounds) - Math.min(...grounds)).toFixed(1)} units; they must be level.`);
    for (const v of row.views) {
      const cTitle = v.titleBox.x + v.titleBox.w / 2, cView = v.box.x + v.box.w / 2;
      if (Math.abs(cTitle - cView) > 2) err("S-GROUND", `${s.number}: view "${v.title}" isn't centred over its title.`);
      const sc = scaleInPerFt(v.scale);
      if (!Number.isFinite(sc)) err("S-SCALE", `${s.number}: view "${v.title}" has no true architectural scale (${v.scale}).`);
      else if (sc < SCALE_FLOOR_IN_PER_FT[v.kind] - 1e-9) err("S-SCALE", `${s.number}: view "${v.title}" at ${v.scale} is below the ${v.kind} floor.`);
    }
    const xs = row.views.map((v) => v.box.x + v.box.w / 2).sort((a, b) => a - b);
    if (xs.length > 2) { const gaps = xs.slice(1).map((x, i) => x - xs[i]); if (Math.max(...gaps) - Math.min(...gaps) > 4) err("S-GROUND", `${s.number}: views in a row aren't evenly spaced.`); }
  }
  const boxes = [
    ...s.labels.map((l) => ({ id: `label ${l.id}`, box: l.box })),
    ...s.rows.flatMap((r) => r.views.flatMap((v) => [{ id: `view ${v.id}`, box: v.box }, { id: `title ${v.id}`, box: v.titleBox }])),
    ...s.tables.map((t) => ({ id: `table ${t.id}`, box: t.box })),
    { id: "title block", box: s.titleBlock },
  ];
  for (let i = 0; i < boxes.length; i++) {
    if (!insideBox(boxes[i].box, page)) err("S-LABELS", `${s.number}: ${boxes[i].id} runs off the sheet.`);
    for (let j = i + 1; j < boxes.length; j++) if (overlap(boxes[i].box, boxes[j].box)) err("S-LABELS", `${s.number}: ${boxes[i].id} overlaps ${boxes[j].id}.`);
  }
  for (const t of s.tables) {
    if (t.fontPt < TABLE_MIN_PT) err("S-TABLES", `${s.number}: table ${t.id} is set at ${t.fontPt} pt, under ${TABLE_MIN_PT} pt.`);
    if (t.rows * t.rowHeight > t.box.h + 0.5 && !t.continuesOn) err("S-TABLES", `${s.number}: table ${t.id} overflows its box and has no continuation sheet.`);
    if (t.continuesOn && issuedSheets.length && !issuedSheets.includes(t.continuesOn)) err("S-INDEX", `${s.number}: table ${t.id} continues on ${t.continuesOn}, which isn't in the sheet index.`);
  }
  return F;
}
