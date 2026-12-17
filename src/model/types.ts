/**
 * The canonical garden file (the ONLY input) and the derived takeoff every output reads.
 * All lengths are inches in a local tangent-plane frame: x east, y north of `anchor`.
 */
import type { FenceTier, Member, MixId, SoilPart, Species, TankSize, WoodTier } from "./rules.ts";

export type XY = { x: number; y: number };

export type BedType =
  | { kind: "wood"; tier: WoodTier; species: "cedar" | "pine"; wFt: number; lFt: number }
  | { kind: "stockTank"; size: TankSize; perBed: 1 | 2 }
  | { kind: "lowSun"; tier: WoodTier; species: "cedar" | "pine"; wFt: number; lFt: number; lightFrame: boolean }
  | { kind: "inGround"; wFt: number; lFt: number; moundIn: number };

export type BedInstance = {
  n: number;
  /** The corner the footprint is built from: across (width) runs 90° clockwise of the bearing, along (length) runs on it. */
  at: XY;
  /** Bearing of the long side, degrees clockwise from north, (-90, 90]. Any angle. */
  bearingDeg: number;
  type: BedType;
};

export type Planting = { crop: string; bed: number; half: "a" | "b"; plants: number; manual?: boolean };

export type GateChoice = { side: number; centerIn: number; clearIn: number; swing: "in" | "out"; hinge: "left" | "right" };
export type FenceChoice = { tier: FenceTier; gate: GateChoice };

/** A6 (Jason, 2026-12-01): the alternates the owner chose to put on the bid. Only these are priced on the bid form,
 *  and only their sheets join the issued set. Empty = base bid only (the default). */
export type AltId = `beds-${WoodTier}` | `fence-${FenceTier}` | "water-nodrip";

export type PathSurface = "chips" | "gravel" | "cardboard" | "grass";
export type Water = "drip" | "soaker" | "hand";

export type GardenFile = {
  schemaVersion: 2;
  id: string;
  name: string;
  savedAt: string;
  region: { state: string; county?: string; zip?: string };
  frost: { depthIn: number; basis: "town-confirmed" | "state-code" | "assumed" };
  anchor: { lon: number; lat: number };
  outline: XY[];
  beds: BedInstance[];
  paths: { surface: PathSurface };
  fence: FenceChoice | null;
  water: Water;
  picks: string[];
  /** M12: hours of direct sun each bed gets (from the sun study) and where each picked crop is planted.
   *  A bed is two halves ("a" = north or west end, "b" = south or east end), one crop per half.
   *  `manual` marks a half the owner placed by hand. Missing = no sun study or no layout yet. */
  plants?: { bedSun: { bed: number; hours: number | null }[]; plantings: Planting[] };
  /** M11: the Bees tab's hive stand (sheet H-101, one stand holds one or two hives). Missing = none. */
  hiveStand?: boolean;
  /** A6: alternates the owner put on the bid; [] = base bid only. */
  bidAlternates: AltId[];
};

// ---------------------------------------------------------------- derived

export type BedGeometry = {
  n: number;
  kind: BedType["kind"];
  outside: { w: number; l: number };
  inside: { w: number; l: number };
  heightIn: number;
  fillDepthIn: number;
  fillCuFt: number;
  mix: MixId | null;
  footprint: XY[];
  /** Stock tanks inside the bed space (stockTank only). */
  tanks?: { size: TankSize; count: number; areaSqIn: number };
};

export type GateGeometry = {
  clearIn: number;
  leafIn: number;
  hinge: XY;
  closedDir: XY;
  openDir: XY;
  maxOpenDeg: number;
  blockedBy: string | null;
  clearanceAt90In: number | null;
  pathWidthAtGateIn: number;
};

export type FenceRun = { fromIn: number; toIn: number; bays: number; ocIn: number; gate: boolean };
export type FenceSide = { index: number; a: XY; b: XY; u: XY; lengthIn: number; facesDeg: number; label: string; runs: FenceRun[]; postS: number[] };
export type Post = { tag: string; kind: "corner" | "line" | "gate"; side: number; s: number; at: XY };
export type FenceLayout = { sides: FenceSide[]; posts: Post[]; perimeterIn: number; fenceLengthIn: number; maxBayOC: number; gate: { side: number; s0: number; s1: number } };

export type Piece = { tag: string; member: Member; species: Species | "steel"; lengthIn: number; qty: number; scope: "bed" | "fence" | "gate" | "frame"; sheet: string; desc: string };
export type PackedBoard = { stockFt: number; pieces: { tag: string; lengthIn: number }[]; offcutIn: number };
export type PackResult = { key: string; member: Member; species: Species | "steel"; boards: PackedBoard[]; byLength: Record<number, number>; totalFt: number; wasteIn: number };

export type Count = { sku: string; item: string; qty: number; unit: string; scope: CostScope; from: string };
export type CostScope = "bed" | "fence" | "gate" | "soil" | "water" | "path" | "frame" | "addon" | "covers";

export type SoilTakeoff = {
  mix: MixId;
  netCuFt: number;
  parts: { key: SoilPart; label: string; fraction: number; netCuFt: number; orderCuYd: number; orderBags?: number }[];
};

/** One drip lateral, as D-101 draws it (M5): tee off the main at `teeAtIn` (inches into the garden from the gate centre),
 *  run `acrossIn` along the gate side to the bed's centre line, then turn to the bed end at `endIn`. */
export type DripLateral = { bed: number; teeAtIn: number; acrossIn: number; endIn: number; lengthIn: number };
export type DripTakeoff = {
  mainlineFt: number; feeds: number; runs: number; emitterFt: number; emitterRolls: number; mainRolls: number; head: string[];
  /** Main path from the gate centre straight into the garden (u along the gate side, n inward). */
  main: { from: XY; u: XY; n: XY; depthIn: number } | null;
  laterals: DripLateral[];
};
export type PathTakeoff = { areaSqFt: number; surface: PathSurface; depthIn: number; volumeCuYd: number; fabricRolls: number; cardboardBoxes: number };

export type CostLine = { sku: string; item: string; qty: number; unit: string; unitUsd: number; extUsd: number; scope: CostScope; price: { region: string; asOf: string; source: string; placeholder: boolean; channel?: "retail" | "lumberyard" } | null };

/** Excellent pergola beam on one side: run from a0 to a1 (inches along the side), two faces of pieces with joints on posts. */
export type BeamRun = {
  side: number; a0: number; a1: number; faces: { outside: [number, number][]; inside: [number, number][] }; runThrough: boolean; tails: number;
  /** M5: where each rafter tail sits (inches along the side), every through-bolt column (s, bolts in the column), and the hung ply ends. */
  tailsAt: number[]; bolts: { s: number; n: number }[]; hangers: { s: number; face: "outside" | "inside" }[];
};

export type Takeoff = {
  inputHash: string;
  rulesVersion: string;
  priceBookVersion: string;
  beds: BedGeometry[];
  gate: GateGeometry | null;
  fence: FenceLayout | null;
  beams: BeamRun[];
  postSpec: null | { linePostLenIn: number; cornerGatePostLenIn: number | null; embedIn: number; bagsPerConcretePost: number; concretePosts: number };
  pieces: Piece[];
  packs: PackResult[];
  counts: Count[];
  soil: SoilTakeoff[];
  drip: DripTakeoff | null;
  path: PathTakeoff;
  cost: { lines: CostLine[]; totalUsd: number; byScope: Partial<Record<CostScope, number>>; priceAsOf: string };
  notes: string[];
};
