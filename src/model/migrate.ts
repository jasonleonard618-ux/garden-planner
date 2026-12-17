/**
 * Migrators into GardenFile v2.
 * - fromSiteProfileV1: today's saved SiteProfile (src/lib/types.ts) plus the beds the app placed on the map.
 * - fromProjectSetJson: the project-set generator's sample-garden.json (feet, beds as SW corners).
 */
import type { LngLat, SiteProfile } from "../lib/types.ts";
import { SITE, frostFor, type FenceTier, type TankSize, type WoodTier } from "./rules.ts";
import { bearingVec, dist, dot, normBearing, signedArea, sub, toLocal, bearingOf } from "./geometry.ts";
import type { AltId, BedInstance, BedType, GardenFile, PathSurface, Water, XY } from "./types.ts";

const WOOD: WoodTier[] = ["good", "better", "best"];
const FENCE: FenceTier[] = ["good", "better", "best", "excellent"];

/** Counter-clockwise copy of a ring. */
export const ccw = (ring: XY[]) => (signedArea(ring) < 0 ? [...ring].reverse() : ring);

/** Recover `at` and bearing from four placed corners: long side = along, the corner where across runs clockwise of along. */
export function rectFromCorners(c: XY[], wIn: number, lIn: number): { at: XY; bearingDeg: number } {
  const r = ccw(c);
  let best = { at: r[0], bearingDeg: 0, err: Infinity };
  for (let i = 0; i < 4; i++) {
    const a = r[i], b = r[(i + 1) % 4], d = r[(i + 3) % 4];
    const along = sub(d, a), across = sub(b, a);
    const bearing = normBearing(bearingOf(along));
    // keep the corner whose along side matches the bearing direction (not flipped) and sizes match
    const flip = dot(bearingVec(bearing), along) < 0;
    const err = Math.abs(dist(a, d) - lIn) + Math.abs(dist(a, b) - wIn) + (flip ? 1e6 : 0);
    void across;
    if (err < best.err) best = { at: a, bearingDeg: bearing, err };
  }
  return { at: best.at, bearingDeg: best.bearingDeg };
}

/** What v1 actually saves in `build` (BuildChoices in src/components/BuildPlan.tsx). */
type BuildV1 = { bed?: string; fence?: string; drip?: boolean; mat?: string; path?: string; water?: string; hives?: number; tanks?: number };

function bedTypeV1(build: BuildV1 | undefined, wFt: number, lFt: number): BedType {
  const tier = (WOOD.find((t) => t === build?.bed) ?? "better") as WoodTier;
  const mat = build?.mat ?? "cedar";
  // Plans saved before stock tanks replaced the steel kit read "steel" (same rule as matOf in build.ts).
  if (mat === "steel" || mat === "tank") return { kind: "stockTank", size: "2x8" as TankSize, perBed: build?.tanks === 1 ? 1 : 2 };
  if (mat === "ground") return { kind: "inGround", wFt, lFt, moundIn: 6 };
  return { kind: "wood", tier, species: mat === "pine" ? "pine" : "cedar", wFt, lFt };
}

export function fromSiteProfileV1(
  p: SiteProfile,
  placedBeds: { n: number; ring: LngLat[] }[],
  opts: { frostIn?: number; frostConfirmed?: boolean; gate?: { side: number; centerIn: number }; water?: Water; surface?: PathSurface } = {},
): GardenFile {
  if (!p.garden || p.garden.length < 3) throw new Error("This saved garden has no outline yet.");
  const anchor = { lon: p.garden.reduce((s, q) => s + q[0], 0) / p.garden.length, lat: p.garden.reduce((s, q) => s + q[1], 0) / p.garden.length };
  const outline = ccw(p.garden.map(([lon, lat]) => toLocal(anchor, lon, lat)));
  const build = p.build as BuildV1 | undefined;
  const wFt = p.beds?.widthFt ?? 4, lFt = p.beds?.lengthFt ?? 8;
  const beds: BedInstance[] = placedBeds.map((b) => {
    const pts = b.ring.map(([lon, lat]) => toLocal(anchor, lon, lat));
    const { at, bearingDeg } = rectFromCorners(pts, wFt * 12, lFt * 12);
    return { n: b.n, at, bearingDeg, type: bedTypeV1(build, wFt, lFt) };
  });
  const fenceTier = FENCE.find((t) => build?.fence === t) ?? null;
  // v1 put the gate on the south-most side automatically; that's now only the starting suggestion (D10).
  const southMost = outline.map((q, i) => (q.y + outline[(i + 1) % outline.length].y) / 2).reduce((m, y, i, a) => (y < a[m] ? i : m), 0);
  const sideLen = dist(outline[southMost], outline[(southMost + 1) % outline.length]);
  const gate = opts.gate ?? { side: southMost, centerIn: sideLen / 2 };
  return {
    schemaVersion: 2,
    id: p.id,
    name: p.name,
    savedAt: p.savedAt,
    region: { state: p.place.state ?? p.summary.site?.state ?? "US", county: p.summary.site?.county, zip: p.place.zip },
    // A4: frost from the state building code (CT 42 in); a number the owner typed and confirmed with the town wins.
    frost: opts.frostIn != null ? { depthIn: opts.frostIn, basis: opts.frostConfirmed ? "town-confirmed" : "assumed" } : frostFor(p.place.state ?? p.summary.site?.state ?? "US"),
    anchor,
    outline,
    beds,
    paths: { surface: opts.surface ?? ((["chips", "gravel", "cardboard", "grass"] as PathSurface[]).find((k) => k === build?.path) ?? "chips") },
    fence: fenceTier ? { tier: fenceTier, gate: { ...gate, clearIn: SITE.defaultGateClear, swing: "in", hinge: "left" } } : null,
    water: opts.water ?? ((["drip", "soaker", "hand"] as Water[]).find((k) => k === build?.water) ?? (build?.drip ? "drip" : "hand")),
    picks: p.picks ?? [],
    bidAlternates: [],   // A6: v1 never asked; base bid only until the owner picks alternates
    ...(build?.hives ? { hiveStand: true } : {}),   // M11: the Bees tab's hive stand (H-101)
  };
}

/** project-set/sample-garden.json: outline and bed SW corners in feet, beds N-S, one size and tier for all. */
export type ProjectSetJson = {
  project: string; date: string; address?: string;
  outline_ft: [number, number][];
  bed: { w_ft: number; l_ft: number; path_ft: number; tier: WoodTier; mat: string };
  beds_ft: { n: number; x: number; y: number }[];
  fence: { tier: FenceTier; gate_side: number; gate_center_ft: number; gate_clear_in: number };
  frost_in: number; drip?: boolean;
  /** A6: alternates the owner put on the bid (ids as in AltId); missing = base bid only. */
  bid_alternates?: string[];
};

export function fromProjectSetJson(j: ProjectSetJson, anchor = { lon: -72.8, lat: 41.6 }): GardenFile {
  const type: BedType = j.bed.mat === "tank"
    ? { kind: "stockTank", size: "2x8", perBed: 2 }
    : { kind: "wood", tier: j.bed.tier, species: j.bed.mat === "pine" ? "pine" : "cedar", wFt: j.bed.w_ft, lFt: j.bed.l_ft };
  return {
    schemaVersion: 2,
    id: "sample-garden",
    name: j.project,
    savedAt: "2026-11-30T00:00:00Z",
    region: { state: "CT" },
    frost: frostFor("CT").depthIn === j.frost_in ? frostFor("CT") : { depthIn: j.frost_in, basis: "assumed" },   // A4
    anchor,
    outline: ccw(j.outline_ft.map(([x, y]) => ({ x: x * 12, y: y * 12 }))),
    beds: j.beds_ft.map((b) => ({ n: b.n, at: { x: b.x * 12, y: b.y * 12 }, bearingDeg: 0, type })),
    paths: { surface: "chips" },
    fence: { tier: j.fence.tier, gate: { side: j.fence.gate_side, centerIn: j.fence.gate_center_ft * 12, clearIn: j.fence.gate_clear_in, swing: "in", hinge: "left" } },
    water: j.drip ? "drip" : "hand",
    picks: [],
    bidAlternates: (j.bid_alternates ?? []) as AltId[],
  };
}

/** A6: a v2 file saved before bidAlternates existed reads as base bid only. */
export function withDefaults(f: GardenFile): GardenFile {
  return f.bidAlternates ? f : { ...f, bidAlternates: [] };
}
