/**
 * The rule book. Every constant the takeoff uses lives here, once, with where it came from.
 * Lengths are inches unless the name says otherwise. `npm run model:rules` writes this to
 * src/model/generated/rules.json so the Python sheet generators read the same numbers.
 *
 * Spec: "Garden data model and validation spec" (Claude Doc, 2026-12-01). Decisions D1-D11 by Jason, 2026-11-30.
 */

export const RULES_VERSION = "2026-12-01.4";

/** Where a rule came from. "practical" rules are our own choice and are labelled that way on sheets. */
export type Basis =
  | { kind: "source"; cite: string; url?: string; asOf: string }
  | { kind: "practical"; note: string }
  | { kind: "owner"; decidedBy: "Jason"; on: string; ref?: string }
  | { kind: "disputed"; ref: string };

export type Rule<T> = { value: T; basis: Basis };

const owner = (on: string, ref?: string): Basis => ({ kind: "owner", decidedBy: "Jason", on, ref });
const practical = (note: string): Basis => ({ kind: "practical", note });
const source = (cite: string, asOf: string, url?: string): Basis => ({ kind: "source", cite, asOf, url });

// ---------------------------------------------------------------- lumber

export type Nominal = "2x4" | "2x6" | "2x8" | "2x10" | "4x4";
export type Member = Nominal | "panel";
export type Species = "cedar" | "pine" | "pt";

/** Actual dressed sizes (labels use the nominal name only) and the lengths a yard usually stocks, in feet. */
export const LUMBER: Record<Nominal, { label: string; t: number; w: number; stockFt: number[] }> = {
  "2x4": { label: "2×4", t: 1.5, w: 3.5, stockFt: [8, 10, 12, 16] },
  "2x6": { label: "2×6", t: 1.5, w: 5.5, stockFt: [8, 10, 12, 16] },
  "2x8": { label: "2×8", t: 1.5, w: 7.25, stockFt: [8, 10, 12, 14, 16] },
  "2x10": { label: "2×10", t: 1.5, w: 9.25, stockFt: [8, 10, 12, 16] },
  "4x4": { label: "4×4", t: 3.5, w: 3.5, stockFt: [8, 10, 12, 14, 16] },
};
export const PANEL = { label: 'Cattle panel 50"', stockFt: [16], heightIn: 50 };
export const stockFor = (m: Member): number[] => (m === "panel" ? PANEL.stockFt : LUMBER[m].stockFt);
export const labelFor = (m: Member): string => (m === "panel" ? PANEL.label : LUMBER[m].label);

export const CUT = {
  kerf: { value: 0.125, basis: practical("1/8 in saw blade, per cut") } as Rule<number>,
  /** Packing keeps the least total feet, then the fewest boards, then the fewest different lengths. */
  objective: ["totalFeet", "boardCount", "distinctLengths"] as const,
};

// ---------------------------------------------------------------- beds

export type WoodTier = "good" | "better" | "best";

export const BED_TIERS: Record<WoodTier, { name: string; courses: number; cap: boolean; liner: boolean; stain: boolean; sheet: string }> = {
  good: { name: "Good", courses: 1, cap: false, liner: false, stain: false, sheet: "B-101" },
  better: { name: "Better", courses: 2, cap: false, liner: true, stain: false, sheet: "B-102" },
  best: { name: "Best", courses: 2, cap: true, liner: true, stain: true, sheet: "B-103" },
};

export const BED = {
  board: "2x10" as Nominal,
  cornerPost: "4x4" as Nominal,
  cap: "2x6" as Nominal,
  postIntoSoil: { value: 2, basis: practical("corner post runs 2 in below the bottom board (B-10x)") } as Rule<number>,
  capOverhang: { value: 2.5, basis: practical("seat cap overhangs 2 1/2 in outside (B-103)") } as Rule<number>,
  woodRimGap: { value: 1, basis: owner("2026-11-30", "D6") } as Rule<number>,
  tankRimGap: { value: 3, basis: owner("2026-11-30", "D6") } as Rule<number>,
  screwsPerBoardEnd: { value: 3, basis: owner("2026-11-30", "D9") } as Rule<number>,
  capScrewsPerPiece: { value: 4, basis: practical("B-103") } as Rule<number>,
  linerRollSqFt: { value: 250, basis: practical("6 mil poly, 10 × 25 ft roll") } as Rule<number>,
  bedsPerGallonStain: { value: 4, basis: practical("outside faces only") } as Rule<number>,
  maxWidthFt: { value: 4, basis: source("UMN Extension, Raised bed gardens", "2026", "https://extension.umn.edu/planting-and-growing-guides/raised-bed-gardens") } as Rule<number>,
  maxLengthFt: { value: 16, basis: practical("longest stocked 2×10") } as Rule<number>,
  inGroundCompostIn: { value: 3, basis: source("UConn, Preparing New Garden Beds (2-3 in compost)", "2023") } as Rule<number>,
};

/** Stock tank sizes on B-104 (Tractor Supply CountyLine and Behlen listings, Nov 2026). Oval = rectangle + round ends. */
export type TankSize = "2x4" | "2x6" | "2x8" | "3x8";
export const TANKS: Record<TankSize, { w: number; l: number; h: number; sku: string }> = {
  "2x4": { w: 24, l: 48, h: 24, sku: "tank-2x4x2" },
  "2x6": { w: 24, l: 72, h: 24, sku: "tank-2x6x2" },
  "2x8": { w: 24, l: 96, h: 24, sku: "tank-2x8x2" },
  "3x8": { w: 36, l: 96, h: 24, sku: "tank-3x8x2" },
};
export const TANK_BASE = {
  blocksPerTank: { value: 12, basis: practical("two rails of six 4×8×16 solid blocks (B-104)") } as Rule<number>,
  stoneDustBagsPerTank: { value: 6, basis: practical("2 in leveled stone dust under the blocks") } as Rule<number>,
  tanksPerGalvCan: { value: 2, basis: practical("touch up drilled hole edges") } as Rule<number>,
};

/** Grow-light frame around a low-sun bed (E-101). */
export const LIGHT_FRAME = {
  topIn: { value: 84, basis: practical("beam top at 7'-0\" (E-101)") } as Rule<number>,
  shortSideExtraIn: { value: 12, basis: practical("posts 6 in outside each long side (5'-0\" O.C. for a 4 ft bed)") } as Rule<number>,
  beamOverhangIn: { value: 12, basis: practical("E-101") } as Rule<number>,
  purlinOC: { value: 24, basis: practical("E-101") } as Rule<number>,
  purlinOverhangIn: { value: 6, basis: practical("E-101") } as Rule<number>,
  kneeBraceIn: { value: 34, basis: practical("45°, 24 in legs") } as Rule<number>,
  fixtures: { value: 3, basis: practical("three wet-location linear LEDs over a 4×8") } as Rule<number>,
};

// ---------------------------------------------------------------- site

export const SITE = {
  pathMin: { value: 36, basis: practical("3 ft path between beds") } as Rule<number>,
  edgeOffset: { value: 18, basis: practical("room to walk and for the fence apron") } as Rule<number>,
  gatePathExtra: { value: 6, basis: owner("2026-11-29") } as Rule<number>,
  gateSwingMin: { value: 90, basis: owner("2026-11-30") } as Rule<number>,
  gateLeafGap: { value: 1, basis: practical("leaf = clear opening less 1 in for hinge and latch gaps") } as Rule<number>,
  gateFromCorner: { value: 12, basis: practical("keep the gate post at least 12 in from a corner post") } as Rule<number>,
  defaultGateClear: 48,
};

// ---------------------------------------------------------------- fence

export type FenceTier = "good" | "better" | "best" | "excellent";

export const FENCE_TIERS: Record<FenceTier, {
  name: string; sheet: string; keeps: string;
  heightAboveGrade: number; maxBayOC: number;
  linePost: "tpost-4" | "tpost-6" | "pt-4x4" | "cedar-4x4";
  lineEmbed: number | "frost";           // inches, or set in concrete to the frost rule
  cornerGate: "gate-only" | "concrete";  // gate-only: only gate posts are concreted; concrete: corners and gate
  apronIn: number; floppyTopIn?: number;
  basis: Basis;
}> = {
  good: { name: "Good", sheet: "F-101", keeps: "Rabbits", heightAboveGrade: 30, maxBayOC: 96, linePost: "tpost-4", lineEmbed: 18, cornerGate: "gate-only", apronIn: 12,
    basis: source("UGA Extension Circular 1027-9", "2022") },
  better: { name: "Better", sheet: "F-102", keeps: "Rabbits, raccoons, groundhogs", heightAboveGrade: 48, maxBayOC: 96, linePost: "tpost-6", lineEmbed: 24, cornerGate: "gate-only", apronIn: 24, floppyTopIn: 18,
    basis: source("UGA Extension Circular 1027-9", "2022") },
  // D3: Best keeps 10 ft PT line posts at 24 in; concrete only at corners and gates.
  best: { name: "Best", sheet: "F-103", keeps: "Deer, plus the above", heightAboveGrade: 96, maxBayOC: 96, linePost: "pt-4x4", lineEmbed: 24, cornerGate: "concrete", apronIn: 12,
    basis: owner("2026-11-30", "D3") },
  excellent: { name: "Excellent", sheet: "F-104", keeps: "Deer, plus the above", heightAboveGrade: 108, maxBayOC: 72, linePost: "cedar-4x4", lineEmbed: "frost", cornerGate: "concrete", apronIn: 12,
    basis: owner("2026-11-30", "D2") },
};

export const FOOTING = {
  minDepth: { value: 36, basis: practical("bottom of concrete at local frost depth or 36 in, whichever is deeper; confirm locally") } as Rule<number>,
  /** Jason's general footing rule (2026-12-01): hole at least 3× the post width (3.5 in actual → 10.5 in, so a 12 in auger),
   *  bottom below frost, 6 in compacted gravel, concrete belled slightly at the bottom. The bell adds volume we don't count:
   *  it is a small cushion in the bag count. */
  holeDia: 12,
  minHoleDiaPostMultiple: 3,
  gravelBelow: 6,
  postIntoGravel: 2,
  crown: 1.5,
  post: 3.5,
  /** "Belled slightly" (A1): drawn 2 in wider each side over the bottom 6 in. Not counted in the bag count (cushion). */
  bellIn: { value: 2, basis: practical("bell drawn 2 in each side over the bottom 6 in; not counted in bags") } as Rule<number>,
  bellHeightIn: { value: 6, basis: practical("bell drawn 2 in each side over the bottom 6 in; not counted in bags") } as Rule<number>,
  bagYieldCuFt: { value: 0.375, basis: source("50 lb post-hole concrete, yield printed on the bag", "2026-11") } as Rule<number>,
  /** D1: bags = ceil((hole area − post area) × (max(frost,36) + crown) ÷ bag yield), rounded up per post. */
  concreteRule: owner("2026-11-30", "D1"),
  /** Gate posts at every fence level go in concrete (Jason, 2026-12-01), since they move the most day to day. */
  gatePostsInConcrete: owner("2026-12-01"),
  /** D2: post length = height above grade + max(frost,36) + 2 in into gravel, rounded up to stock. */
  postLengthRule: owner("2026-11-30", "D2"),
};

/** A4 (Jason, 2026-12-01): frost depth follows the state's general building code. Connecticut lists one statewide value.
 *  A state not listed here falls back to an assumed depth the owner must confirm. */
export const STATE_FROST: Record<string, Rule<number>> = {
  CT: { value: 42, basis: source("2022 Connecticut State Building Code, residential portion (2021 IRC), Table R301.2: frost line depth 42 in", "2022",
    "https://portal.ct.gov/das/office-of-state-building-inspector") },
};
export const FROST_FALLBACK_IN = 42;
export const frostFor = (state: string): { depthIn: number; basis: "state-code" | "assumed" } =>
  STATE_FROST[state] ? { depthIn: STATE_FROST[state].value, basis: "state-code" } : { depthIn: FROST_FALLBACK_IN, basis: "assumed" };
export const frostRule = owner("2026-12-01", "A4");

export const EXCELLENT = {
  beamMaxPiece: 192,         // 16 ft
  runThroughPast: 12,        // long-side beams run 12 in past the corner
  hangInset: 3.25,           // half post + beam thickness
  tailLen: 24, tailOC: 16,
  wireStrands: [66, 80, 94],
  wireExtra: 0.10,
  frameCleat: 47,            // panel frame end cleat
  gate: { stile: 71, brace: 84, headerExtra: 7 },
};

/** A2 (Jason, 2026-12-01): rabbits. 24 in hardware cloth runs continuously around the whole fence perimeter,
 *  every bay and across the gate. Mesh matches F-501 keynote 6 (1/2 in galvanized); F-104 itself is silent on mesh size.
 *  The 12 in apron (FENCE_TIERS.excellent.apronIn) stays as it is. */
export const RABBIT_CLOTH = {
  heightIn: { value: 24, basis: owner("2026-12-01", "A2") } as Rule<number>,
  mesh: { value: '1/2 in galvanized hardware cloth, 19 ga', basis: practical("matches F-501 keynote 6; F-104 materials list is silent") } as Rule<string>,
  rollFt: { value: 50, basis: practical("common 24 in × 50 ft roll") } as Rule<number>,
  spliceLapIn: { value: 6, basis: practical("overlap 6 in where one roll meets the next") } as Rule<number>,
  fastenOC: { value: 6, basis: practical("1 in HDG poultry staples every 6 in along the top and bottom edges, into kickboard, frame rail and gate frame") } as Rule<number>,
  staplesPerBox: 250,
  tiers: ["excellent"] as FenceTier[],
  source: "Jason 2026-12-01 (A2)",
};

export const BEST = {
  braceHeight: { value: 60, basis: practical("H-brace rail about 5 ft up; tension wire on the diagonal") } as Rule<number>,
  braceWireExtra: 0.10,
};

// ---------------------------------------------------------------- soil (D4, D5, D11)

export type MixId = "wood" | "tank";
export type SoilPart = "topsoil" | "compost" | "soilless";

export const SOIL_MIXES: Record<MixId, { name: string; parts: { key: SoilPart; label: string; fraction: number }[]; basis: Basis }> = {
  wood: {
    name: "Raised-bed mix",
    parts: [
      { key: "topsoil", label: "Screened topsoil, loam or sandy loam", fraction: 2 / 3 },
      { key: "compost", label: "Finished compost", fraction: 1 / 3 },
    ],
    basis: source("UConn HGEC, Starting Raised Beds; UMN Extension, Raised bed gardens", "2026"),
  },
  tank: {
    name: "Container mix",
    parts: [
      { key: "soilless", label: "Bagged soilless potting mix (peat or coir with perlite)", fraction: 1 / 2 },
      { key: "compost", label: "Finished compost", fraction: 1 / 2 },
    ],
    basis: owner("2026-11-30", "D5"),
  },
};

export const SOIL_ORDER = {
  /** D4: order 10% over the net volume; it settles. */
  settleExtra: { value: 0.1, basis: owner("2026-11-30", "D4") } as Rule<number>,
  /** D4: each part (topsoil, compost, soilless) is rounded up to the half yard on its own, never the total,
   *  because each part is a separate delivery and the half yard is the smallest load most yards deliver. */
  bulkRoundYd: { value: 0.5, basis: owner("2026-11-30", "D4") } as Rule<number>,
  /** D11: volume uses inside dimensions (outside minus 2 × wall thickness each way). */
  volumeFrom: { value: "inside" as const, basis: owner("2026-11-30", "D11") },
  /** Soilless mix is bought in bags, not bulk. */
  soillessBagCuFt: { value: 2, basis: practical("common 2 cu ft bag") } as Rule<number>,
};

// ---------------------------------------------------------------- water and paths

export const DRIP = {
  emitterRunsPerWoodBed: 3,
  emitterRunsPerTank: 2,
  rollFt: 50,
  leadFt: { value: 10, basis: practical("spigot to the gate, added to the mainline") } as Rule<number>,
  head: ["Backflow preventer (hose thread)", "Battery hose timer", "Pressure regulator, 25 psi", "Inline filter, 150 mesh"],
  basis: source("Clemson HGIC 1268; UVM", "2026"),
};

export const PATHS = {
  depthIn: { chips: 3, gravel: 2, cardboard: 3, grass: 0 },
  fabricRollSqFt: 150,
  cardboardSqFtPerBox: 20,
};

// ---------------------------------------------------------------- general sheet notes (A3)

/** Printed as general notes on EVERY sheet (A3, Jason 2026-12-01). The sheet generators read these from rules.json;
 *  they never keep their own copy of this text. */
export type GeneralNote = { id: string; title: string; text: string; appliesTo: "every-sheet"; basis: Basis };

export const GENERAL_NOTES: GeneralNote[] = [
  {
    id: "GN-1", title: "Not engineered", appliesTo: "every-sheet", basis: owner("2026-12-01", "A3"),
    text: "Not engineered. These drawings are a homeowner's guide to planning and building a garden. They are not a permit set "
      + "and have not been checked by a licensed engineer. Confirm local codes, frost depth, setbacks and property lines, "
      + "call 811 before digging, and have a licensed engineer or contractor check anything that carries a load.",
  },
  {
    id: "GN-2", title: "Post footings", appliesTo: "every-sheet", basis: owner("2026-12-01", "A1"),
    text: `Every post set in concrete: hole at least ${FOOTING.minHoleDiaPostMultiple}× the post width (${FOOTING.holeDia} in hole for a 4×4); `
      + `bottom of concrete below the local frost depth, ${FOOTING.minDepth.value} in minimum; ${FOOTING.gravelBelow} in of compacted gravel at the base; `
      + "concrete belled slightly at the bottom to resist uplift. Gate posts are set in concrete at every fence level.",
  },
];

// ---------------------------------------------------------------- tolerances (validation)

export const TOL = { len: 1 / 16, cuft: 0.01, deg: 0.5 };
export const PRICE_MAX_AGE_DAYS = 180;
export const FROST_RANGE = { min: 12, max: 72 };
