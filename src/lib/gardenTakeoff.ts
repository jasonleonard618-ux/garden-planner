/**
 * The Build step's one source of numbers (M11). The planner's state becomes the construction model's
 * `GardenFile` (via `fromSiteProfileV1`, the same migrator a saved v2 file goes through), the model's
 * `takeoff()` prices it, and `validate()` checks it. The Build screen, the bid form and the printed plan
 * (PDF) all read the result of `gardenTakeoff()`, so they can only ever show one total.
 *
 * Money: line items and subtotals keep their cents; the total is rounded to the dollar once, here.
 *
 * Only `import type` from the app, so `node --experimental-strip-types` can run the checks in scripts/.
 */
import type { LngLat, SiteProfile } from "./types";
import type { BuildChoices, Water } from "./buildOptions";
import { fromSiteProfileV1 } from "../model/migrate.ts";
import { FENCE_TIERS as MODEL_FENCE } from "../model/rules.ts";
import { alternates, takeoff, type Alternate } from "../model/takeoff.ts";
import { renderGate, validate, type Finding } from "../model/validate.ts";
import { dist, dot, sub, toLonLat, unit } from "../model/geometry.ts";
import { bedGeometry } from "../model/takeoff.ts";
import type { CostScope, GardenFile, Planting, Takeoff } from "../model/types.ts";

/** What the takeoff needs to know about the garden besides its outline, beds and build choices. */
export type GardenSite = {
  id: string;
  name: string;
  state?: string;
  county?: string;
  zip?: string;
  bedWidthFt: number;
  bedLengthFt: number;
  /** M12: picks, bed sun and where each crop is planted, for the I-PICKS sun-fit check. Doesn't change any price. */
  plants?: { picks: string[]; bedSun: { bed: number; hours: number | null }[]; plantings: Planting[]; names?: Record<string, string> };
};

export type MoneyLine = { item: string; qty: number; unit: string; each: number; ext: number; note?: string; placeholder: boolean };
export type CostGroup = { key: GroupKey; title: string; lines: MoneyLine[]; subtotal: number };
export type GroupKey = "beds" | "soil" | "paths" | "fence" | "water" | "hive" | "covers";

/** The fence as the screens and plan draw it: posts and side labels in map coordinates, from the takeoff. */
export type FenceView = {
  posts: { at: LngLat; kind: "corner" | "line" | "gate" }[];
  postCount: number;
  perimeterFt: number;
  fenceFt: number;
  maxBayFt: number;
  gateClearFt: number;
  sides: { a: LngLat; b: LngLat; ft: number; gate: boolean; runs: { bays: number; ocFt: number }[] }[];
};

export type GardenTakeoff = {
  file: GardenFile;
  takeoff: Takeoff;
  findings: Finding[];
  /** "blocked" when validation has errors: the bid form and printed plan don't render. */
  gate: "render" | "blocked";
  /** The one total: takeoff total, rounded to the dollar once. */
  total: number;
  groups: CostGroup[];
  fence: FenceView | null;
  pathSqFt: number;
  /** A6: base bid = the owner's picks; only the alternates they chose go on the bid (none = base bid only). */
  bid: { base: number; alternates: Alternate[] };
};

const GROUPS: { key: GroupKey; scopes: CostScope[] }[] = [
  { key: "beds", scopes: ["bed", "frame"] },
  { key: "soil", scopes: ["soil"] },
  { key: "paths", scopes: ["path"] },
  { key: "fence", scopes: ["fence", "gate"] },
  { key: "water", scopes: ["water"] },
  { key: "hive", scopes: ["addon"] },
  { key: "covers", scopes: ["covers"] },
];

/** Cost scopes each Build choice changes, for pricing one option against another. */
export const SCOPES = {
  beds: ["bed", "frame", "soil"] as CostScope[],
  paths: ["path"] as CostScope[],
  fence: ["fence", "gate"] as CostScope[],
  water: ["water"] as CostScope[],
  hive: ["addon"] as CostScope[],
};

export const waterOf = (c: BuildChoices): Water => (c.drip ? "drip" : c.water === "soaker" ? "soaker" : "hand");

/** The planner's state as the model's garden file. Same path a saved v2 garden takes (`fromSiteProfileV1`). */
export function modelFileFor(site: GardenSite, outline: LngLat[], beds: { n: number; ring: LngLat[] }[], c: BuildChoices): GardenFile {
  const profile = {
    id: site.id,
    name: site.name,
    savedAt: "",   // not part of the build; keeps the takeoff's input hash steady while the person works
    place: { state: site.state, zip: site.zip },
    summary: { site: { state: site.state, county: site.county } },
    garden: outline,
    beds: { widthFt: site.bedWidthFt, lengthFt: site.bedLengthFt },
    picks: [],
    build: { ...c, water: waterOf(c) },
  } as unknown as SiteProfile;
  const file = modelFileFromProfile(profile, beds);
  return site.plants ? { ...file, picks: site.plants.picks, plants: { bedSun: site.plants.bedSun, plantings: site.plants.plantings } } : file;
}

/** A saved garden (v1 or v2 `SiteProfile`) plus the beds the planner placed, as the model's garden file. */
export function modelFileFromProfile(profile: SiteProfile, beds: { n: number; ring: LngLat[] }[]): GardenFile {
  const c = (profile.build ?? {}) as Partial<BuildChoices>;
  const file = fromSiteProfileV1(profile, beds, { water: waterOf({ bed: "better", fence: "none", drip: false, ...c }) });
  return file.fence ? { ...file, fence: { ...file.fence, gate: { ...file.fence.gate, centerIn: gateCenter(file, file.fence.gate.side) } } } : file;
}

/**
 * D10: the owner places the gate; until they do, it goes on the south-most side (as before), now centred on the
 * widest gap between beds along that side so it lines up with a path (our call, M11). With no gap, mid-side.
 */
function gateCenter(file: GardenFile, side: number): number {
  const a = file.outline[side], b = file.outline[(side + 1) % file.outline.length];
  const L = dist(a, b), u = unit(sub(b, a));
  const spans = file.beds.map((bd) => {
    const s = bedGeometry(bd).footprint.map((p) => dot(sub(p, a), u));
    return [Math.min(...s), Math.max(...s)] as [number, number];
  }).filter(([s0, s1]) => s1 > 0 && s0 < L).sort((p, q) => p[0] - q[0]);
  let best = { w: 0, c: L / 2 };
  for (let i = 1; i < spans.length; i++) {
    const end = Math.max(...spans.slice(0, i).map((x) => x[1])), w = spans[i][0] - end;
    if (w > best.w + 1e-6 || (Math.abs(w - best.w) < 1e-6 && Math.abs((end + spans[i][0]) / 2 - L / 2) < Math.abs(best.c - L / 2))) best = { w, c: (end + spans[i][0]) / 2 };
  }
  return best.c;
}

const sumScopes = (t: Takeoff, scopes: CostScope[]) => scopes.reduce((s, k) => s + (t.cost.byScope[k] ?? 0), 0);

/** Price of one set of choices, for the scopes given (cents kept). */
export function priceOf(site: GardenSite, outline: LngLat[], beds: { n: number; ring: LngLat[] }[], c: BuildChoices, scopes: CostScope[]): number {
  return sumScopes(takeoff(modelFileFor(site, outline, beds, c)), scopes);
}

function groupTitle(key: GroupKey, file: GardenFile, t: Takeoff): string {
  const n = file.beds.length;
  const ty = file.beds[0]?.type;
  switch (key) {
    case "beds":
      if (!ty) return "Beds";
      if (ty.kind === "stockTank") return `Beds (${n}), stock tanks, ${ty.perBed} per bed`;
      if (ty.kind === "inGround") return `Beds (${n}), in the ground`;
      return `Beds (${n}), ${ty.species}, ${ty.tier[0].toUpperCase()}${ty.tier.slice(1)}`;
    case "soil": return "Soil to fill the beds";
    case "paths": return `Paths, ${Math.round(t.path.areaSqFt)} sq ft`;
    case "fence": return `Fence and gate, ${file.fence ? MODEL_FENCE[file.fence.tier].name : ""}`;
    case "water": return file.water === "drip" ? "Drip watering" : "Soaker hoses";
    case "hive": return "Hive stand, holds one or two hives";
    case "covers": return "Bed covers, needed only until the gate is hung";
  }
}

const FREE_NOTE: Record<string, string> = {
  "chips-yd": "Often free from tree services; about $35/cu yd if you buy them.",
  "cardboard-box": "Free. Overlap the edges 6 in.",
};

function fenceView(file: GardenFile, t: Takeoff): FenceView | null {
  const lay = t.fence;
  if (!lay || !file.fence) return null;
  const ll = (p: { x: number; y: number }) => toLonLat(file.anchor, p) as LngLat;
  return {
    posts: lay.posts.map((p) => ({ at: ll(p.at), kind: p.kind })),
    postCount: lay.posts.length,
    perimeterFt: lay.perimeterIn / 12,
    fenceFt: lay.fenceLengthIn / 12,
    maxBayFt: MODEL_FENCE[file.fence.tier].maxBayOC / 12,
    gateClearFt: file.fence.gate.clearIn / 12,
    sides: lay.sides.map((s) => ({
      a: ll(s.a), b: ll(s.b), ft: s.lengthIn / 12, gate: s.runs.some((r) => r.gate),
      runs: s.runs.filter((r) => !r.gate).map((r) => ({ bays: r.bays, ocFt: r.ocIn / 12 })),
    })),
  };
}

export function gardenTakeoff(site: GardenSite, outline: LngLat[], beds: { n: number; ring: LngLat[] }[], c: BuildChoices, today = new Date().toISOString().slice(0, 10)): GardenTakeoff {
  const file = modelFileFor(site, outline, beds, c);
  const t = takeoff(file);
  const v = validate(file, t, { today, cropNames: site.plants?.names });
  const groups: CostGroup[] = [];
  for (const g of GROUPS) {
    const lines = t.cost.lines.filter((l) => g.scopes.includes(l.scope)).map((l): MoneyLine => ({
      item: l.item, qty: l.qty, unit: l.unit, each: l.unitUsd, ext: l.extUsd, note: FREE_NOTE[l.sku], placeholder: !!l.price?.placeholder,
    }));
    if (lines.length) groups.push({ key: g.key, title: groupTitle(g.key, file, t), lines, subtotal: lines.reduce((s, l) => s + l.ext, 0) });
  }
  const alts = alternates(file);
  return {
    file, takeoff: t, findings: v.findings, gate: renderGate(t, v),
    total: Math.round(t.cost.totalUsd),
    groups, fence: fenceView(file, t), pathSqFt: t.path.areaSqFt,
    bid: { base: alts.baseUsd, alternates: alts.alts },
  };
}
