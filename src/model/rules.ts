/**
 * The rule book. Every constant the takeoff uses lives here, once, with where it came from.
 * Lengths are inches unless the name says otherwise. `npm run model:rules` writes this to
 * src/model/generated/rules.json so the Python sheet generators read the same numbers.
 *
 * Spec: "Garden data model and validation spec" (Claude Doc, 2026-12-01). Decisions D1-D11 by Jason, 2026-11-30.
 */

export const RULES_VERSION = "2026-12-15.1";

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

export type Nominal = "1x2" | "2x4" | "2x6" | "2x8" | "2x10" | "4x4";
export type Member = Nominal | "panel";
export type Species = "cedar" | "pine" | "pt";

/** Actual dressed sizes (labels use the nominal name only) and the lengths a yard usually stocks, in feet. */
export const LUMBER: Record<Nominal, { label: string; t: number; w: number; stockFt: number[] }> = {
  "1x2": { label: "1×2", t: 0.75, w: 1.5, stockFt: [8] },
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
  bagYieldCuFt: { value: 0.6, basis: source("QUIKRETE Concrete Mix #1101 SPEC-DATA: an 80 lb bag yields approximately 0.60 cu ft", "2026-12") } as Rule<number>,
  /** Hours before a set post takes load: QUIKRETE #1101 fence-post method, "Wait 24 hours before post is subjected to load". (50 lb fast-setting 1004: heavy weight in as little as 4 hours.) */
  cureHours: { value: 24, basis: source("QUIKRETE Concrete Mix #1101 SPEC-DATA, Method for Setting Fence Posts (wait 24 hours)", "2026-12") } as Rule<number>,
  fastCureHours: { value: 4, basis: source("QUIKRETE Fast-Setting Concrete Mix 1004, heavy weight in as little as 4 hours", "2026-12") } as Rule<number>,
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
  /** M5 framing details (A2 layout). Beam = doubled 2×8, one ply each face of the posts, top flush with the post tops. */
  beam: {
    /** Bolt rows: 1 3/4 in in from the top and bottom edge of the 2×8 (7 1/4 in deep, top at 9'-0"). */
    boltRowsFromTop: { value: [1.75, 5.5], basis: practical("1 3/4 in edge distance top and bottom of the 2×8") } as Rule<number[]>,
    /** Where a ply joint lands on a post, one bolt column each side of the joint, 7/8 in off the post centre (2 per post + 2 per joint). */
    jointBoltOffsetIn: { value: 0.875, basis: practical("one bolt column each side of the joint, centred in each half of the 3 1/2 in post") } as Rule<number>,
    /** Hung sides: the first and last rafter tail sit clear of the run-through side's tails (12 in half-tail + 1 1/2 in). */
    tailCornerClearIn: { value: 13.5, basis: practical("hung-side tails start clear of the run-through tails at the corner") } as Rule<number>,
    /** Tails are spaced evenly between the first and last, no more than tailOC apart. */
    tailSpacing: { value: "even, 16 in O.C. max", basis: practical("even spacing, ends at the beam ends or the corner clearance") } as Rule<string>,
    hanger: { value: "Face-mount hanger for a single 2×8, HDG (e.g. Simpson LUS28 or equal), one per hung ply end", basis: practical("load by the maker's table; not engineered") } as Rule<string>,
    hangerFasteners: { value: 10, basis: practical("6 into the carrying ply + 4 into the hung ply, the maker's listed nails or connector screws") } as Rule<number>,
    hangerFastenersPerBox: 100,
    tailScrews: { value: 2, basis: practical("two 3 in exterior screws per tail, toe-screwed into the beam plies") } as Rule<number>,
  },
  /** M5 deer wires (redline 5, 12/2). */
  wire: {
    standoff: { value: "Galvanized screw-in offset bracket, 5 in, eye end (no insulator: the wire is not electrified)", basis: practical("holds the strand 5 in off the outside face") } as Rule<string>,
    standoffIn: { value: 5, basis: practical("strand 5 in off the outside face of the post") } as Rule<number>,
    /** Strands that cross the gate opening (above the header). The lower strands stop at the gate posts. */
    gateStrands: { value: [94], basis: practical("only the top strand crosses the gate, above the header at 7'-6\"; 66 and 80 in would be at head height in the opening") } as Rule<number[]>,
    tensionersPerRun: { value: 1, basis: practical("one in-line ratchet strainer per strand per run, corner to corner or corner to gate post") } as Rule<number>,
    sleevesPerEnd: { value: 2, basis: practical("wrap the post, two crimp sleeves per wire end") } as Rule<number>,
    beamClearIn: { value: 100.75 - 94, basis: practical("top strand 6 3/4 in below the bottom of the beam, so the standoffs clear it") } as Rule<number>,
  },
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
  /** M7c redline (Jason, 2026-12-07): a 1×2 cedar batten over the cloth's top edge in every bay hides the cut wire ends
   *  and clamps the cloth to the frame rail. The gate keeps staples into its frame (F-501). */
  batten: { value: "1×2 cedar batten over the top edge of the cloth, every bay, screwed through the cloth into the frame rail", basis: owner("2026-12-07", "M7c redline") } as Rule<string>,
  battenScrewOC: { value: 12, basis: practical("1 1/4 in exterior screws every 12 in, 2 in from each end") } as Rule<number>,
  battenScrewsPerBox: 100,
  /** The cloth's top edge (24 in) falls mid-panel, so each bay frame gets a 2×4 mid-rail behind it for the batten screws. */
  midRailTopIn: { value: 25, basis: practical("2×4 cedar mid-rail between the frame cleats, top 1 in above the cloth, backing for the batten") } as Rule<number>,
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
  /** M5: each lateral runs in the path 6 in past one end of its bed, so it never crosses a bed (D-101 draws this route). */
  lateralPathOffsetIn: { value: 6, basis: practical("lateral runs in the path, 6 in past the bed end") } as Rule<number>,
  head: ["Backflow preventer (hose thread)", "Battery hose timer", "Pressure regulator, 25 psi", "Inline filter, 150 mesh"],
  basis: source("Clemson HGIC 1268; UVM", "2026"),
};

export const PATHS = {
  depthIn: { chips: 3, gravel: 2, cardboard: 3, grass: 0 },
  fabricRollSqFt: 150,
  cardboardSqFtPerBox: 20,
};

// ---------------------------------------------------------------- build summary (M5, UX2 summary screen)

/** What each build asks of the person, for the summary card that opens every build screen (UX2).
 *  All values are practical choices (our estimate for two people with ordinary DIY skill), not a source; label them that way.
 *  Hours are a low-high range for the unit named in `per`. Tools are the ones the sheets call for (keynotes, steps, hardware). */
export type Difficulty = "easy" | "moderate" | "hard";
export type BuildType =
  | `bed-${WoodTier}` | "tank"
  | `fence-${FenceTier}` | `gate-${FenceTier}`;
export type BuildSummary = {
  sheet: string;
  difficulty: Difficulty;
  estimatedHours: { low: number; high: number; per: "bed" | "tank" | "100 lin ft of fence" | "gate"; crew: 2 };
  toolsRequired: string[];
  basis: Basis;
};

const est = (low: number, high: number, per: BuildSummary["estimatedHours"]["per"]) => ({ low, high, per, crew: 2 as const });
const BASIC = ["Tape measure", "Carpenter's square", "4 ft level", "Pencil and string line"];
const DIG = ["Flat spade", "Garden rake"];
const POSTS_IN_CONCRETE = ["Post-hole digger or 12 in auger", "Wheelbarrow and hoe (mix concrete)", "Tamping bar (gravel base)", "Post level"];
const SUM_BASIS = practical("our estimate for two people with ordinary DIY skill; tools from the sheet keynotes, steps and hardware lists");

export const BUILD_SUMMARY: Record<BuildType, BuildSummary> = {
  "bed-good": { sheet: "B-101", difficulty: "easy", estimatedHours: est(1, 2, "bed"),
    toolsRequired: [...BASIC, ...DIG, "Circular saw (or have the yard cut boards)", "Drill/driver with 3 in exterior screws"], basis: SUM_BASIS },
  "bed-better": { sheet: "B-102", difficulty: "easy", estimatedHours: est(2, 3, "bed"),
    toolsRequired: [...BASIC, ...DIG, "Circular saw (or have the yard cut boards)", "Drill/driver with 3 in exterior screws", "Staple gun (liner)", "Utility knife"], basis: SUM_BASIS },
  "bed-best": { sheet: "B-103", difficulty: "moderate", estimatedHours: est(3, 5, "bed"),
    toolsRequired: [...BASIC, ...DIG, "Circular saw", "Miter saw (45° seat-cap corners)", "Drill/driver with 3 in exterior screws", "Staple gun (liner)", "Utility knife", "Stain brush"], basis: SUM_BASIS },
  tank: { sheet: "B-104", difficulty: "easy", estimatedHours: est(1.5, 2.5, "tank"),
    toolsRequired: ["Tape measure", "4 ft level", ...DIG, "Hand tamper (stone dust)", "Drill with 1/2 in metal bit (drain holes)", "Small brush (cold galvanizing touch-up)"], basis: SUM_BASIS },
  "fence-good": { sheet: "F-101", difficulty: "easy", estimatedHours: est(3, 5, "100 lin ft of fence"),
    toolsRequired: ["Tape measure", "String line", "T-post driver", "Fence pliers", "Wire cutters", "Hammer (landscape staples)"], basis: SUM_BASIS },
  "fence-better": { sheet: "F-102", difficulty: "moderate", estimatedHours: est(6, 10, "100 lin ft of fence"),
    toolsRequired: ["Tape measure", "String line", "T-post driver", "Fence pliers", "Wire cutters", "Hog ring pliers", "Hammer (landscape staples)"], basis: SUM_BASIS },
  "fence-best": { sheet: "F-103", difficulty: "moderate", estimatedHours: est(12, 18, "100 lin ft of fence"),
    toolsRequired: [...BASIC, ...POSTS_IN_CONCRETE, "Circular saw", "Drill/driver", "Fence pliers and wire cutters", "Hammer (fence staples)", "Step ladder (8 ft mesh)"], basis: SUM_BASIS },
  "fence-excellent": { sheet: "F-104", difficulty: "hard", estimatedHours: est(30, 40, "100 lin ft of fence"),
    toolsRequired: [...BASIC, ...POSTS_IN_CONCRETE, "Circular saw", "Miter saw", "Drill/driver", "1/2 in auger bit, 8 in or longer (through-bolts)", "Socket wrench, 3/4 in", "Bar clamps (hold beam pieces)",
      "Two 8 ft step ladders (beam at 9'-0\")", "Bolt cutters (cattle panel)", "Hammer (fence staples)", "Wire tensioner and crimp sleeves (deer wires)", "Tin snips (hardware cloth)"], basis: SUM_BASIS },
  "gate-good": { sheet: "F-101", difficulty: "easy", estimatedHours: est(1, 2, "gate"),
    toolsRequired: ["4 ft level", "Wrench set", "Drill/driver"], basis: SUM_BASIS },
  "gate-better": { sheet: "F-102", difficulty: "easy", estimatedHours: est(1, 2, "gate"),
    toolsRequired: ["4 ft level", "Wrench set", "Drill/driver with bit for 5/8 in hinge pins"], basis: SUM_BASIS },
  "gate-best": { sheet: "F-103", difficulty: "moderate", estimatedHours: est(4, 6, "gate"),
    toolsRequired: [...BASIC, "Circular saw", "Chisel (half-laps)", "Drill/driver", "Bar clamps", "Socket wrench (carriage bolts)"], basis: SUM_BASIS },
  "gate-excellent": { sheet: "F-501", difficulty: "moderate", estimatedHours: est(6, 8, "gate"),
    toolsRequired: [...BASIC, "Circular saw", "Chisel (half-laps)", "Drill/driver", "Bar clamps", "Socket wrench (carriage bolts and through-bolts)", "Bolt cutters (cattle panel)", "Hammer (staples)"], basis: SUM_BASIS },
};

// ---------------------------------------------------------------- general sheet notes (A3)

/** Printed as general notes on EVERY sheet (A3, Jason 2026-12-01). The sheet generators read these from rules.json;
 *  they never keep their own copy of this text. */
export type GeneralNote = { id: string; title: string; text: string; appliesTo: "every-sheet" | "concrete-post-sheets"; basis: Basis };

/** A7 (Jason, 2026-12-02): the footing note goes only on sheets that set posts in concrete (fence sheets, the fence
 *  layout and cut list, gate details and the garden layout); "Not engineered" stays on every sheet. Bed, tank and drip
 *  sheets don't carry the footing note. */
export const CONCRETE_POST_SHEETS = ["A-101", "F-100", "F-101", "F-102", "F-103", "F-104", "F-201", "F-501", "F-901"];

export const GENERAL_NOTES: GeneralNote[] = [
  {
    id: "GN-1", title: "Not engineered", appliesTo: "every-sheet", basis: owner("2026-12-01", "A3"),
    text: "Not engineered. These drawings are a homeowner's guide to planning and building a garden. They are not a permit set "
      + "and have not been checked by a licensed engineer. Confirm local codes, frost depth, setbacks and property lines, "
      + "call 811 before digging, and have a licensed engineer or contractor check anything that carries a load.",
  },
  {
    id: "GN-2", title: "Post footings", appliesTo: "concrete-post-sheets", basis: owner("2026-12-01", "A1"),
    text: `Every post set in concrete: hole at least ${FOOTING.minHoleDiaPostMultiple}× the post width (${FOOTING.holeDia} in hole for a 4×4); `
      + `bottom of concrete below the local frost depth, ${FOOTING.minDepth.value} in minimum; ${FOOTING.gravelBelow} in of compacted gravel at the base; `
      + "concrete belled slightly at the bottom to resist uplift. Gate posts are set in concrete at every fence level.",
  },
];

// ---------------------------------------------------------------- covers (M13)

/** Hoops and netting over each planted bed while the fence is not finished (the gate hangs last, so deer can walk in).
 *  Jason 2026-12-15: counted only because of the open gate; shown that way on every screen. Counts are our advice. */
export const COVERS = {
  hoopsPerBed: { value: 3, basis: practical("3 hoops per 4 × 8 bed, one every 4 ft; our advice, no Extension count") } as Rule<number>,
  bedsPerNettingRoll: { value: 8, basis: practical("one 7 × 100 ft roll nets 8 beds of 4 × 8 ft with overlap; our estimate") } as Rule<number>,
  why: "Needed only because the gate is not hung yet: until it is, deer can walk into the open fence.",
};

// ---------------------------------------------------------------- tolerances (validation)

// ---------------------------------------------------------------- crop sun (M12)

const ISU_SHADE = "Iowa State Extension, Which vegetables will grow in partial shade? (updated 2025-06-04)";
const ISU_SHADE_URL = "https://yardandgarden.extension.iastate.edu/faq/which-vegetables-will-grow-partial-shade";

/**
 * Hours of direct sun a crop needs (M12). Two thresholds from the source: most vegetables 6+ hrs; leafy
 * greens 3 to 4 hrs. The source also lists radish, kohlrabi, beet, cauliflower and broccoli for part
 * shade without an hour figure; those (and a few herbs it doesn't cover) use 4 hrs, a practical choice.
 */
export const SUN_NEED = {
  full: { value: 6, basis: source(ISU_SHADE, "2025-06-04", ISU_SHADE_URL) } as Rule<number>,
  leafy: { value: 3, basis: source(ISU_SHADE, "2025-06-04", ISU_SHADE_URL) } as Rule<number>,
  partial: { value: 4, basis: practical("Listed for part shade by Iowa State with no hour figure; 4 hrs is our call") } as Rule<number>,
  /** Jason, 2026-12-08: radish grows on 4 to 6 hrs. Fits from 4 hrs, shown as "4–6 hrs". */
  fourToSix: { value: 4, basis: owner("2026-12-08", "M12 sun hours") } as Rule<number>,
};
export type SunClass = keyof typeof SUN_NEED;
/** How a sun class reads on screen. */
export const SUN_LABEL: Record<SunClass, string> = { full: "6+ hrs", leafy: "3–4 hrs", partial: "4+ hrs", fourToSix: "4–6 hrs" };

/** Every catalog crop's sun class. src/data/crops.ts reads its `sun` hours from here, so there is one number.
 *  Jason, 2026-12-08: broccoli needs 6+ hrs (less and it gets leggy); radish 4 to 6 hrs. */
export const CROP_SUN: Record<string, SunClass> = {
  tomato: "full", pepper: "full", eggplant: "full", cucumber: "full", zucchini: "full", "winter-squash": "full",
  "bush-bean": "full", "pole-bean": "full", pea: "full", corn: "full",
  "lettuce-leaf": "leafy", "lettuce-head": "leafy", spinach: "leafy", kale: "leafy", chard: "leafy", collards: "leafy",
  arugula: "partial", broccoli: "full", cabbage: "full", cauliflower: "partial", kohlrabi: "partial",
  carrot: "full", beet: "partial", radish: "fourToSix", turnip: "full", potato: "full",
  onion: "full", garlic: "full", leek: "full",
  basil: "full", parsley: "partial", cilantro: "partial", strawberry: "full", alyssum: "partial",
  okra: "full", "sweet-potato": "full", pumpkin: "full", cantaloupe: "full", watermelon: "full",
  blueberry: "full", raspberry: "full", blackberry: "full", asparagus: "full", rhubarb: "full",
  chives: "partial", thyme: "full", mint: "partial", dill: "full", marigold: "full",
};
export const cropSunLabel = (id: string): string | null => (CROP_SUN[id] ? SUN_LABEL[CROP_SUN[id]] : null);
export const cropSunHours = (id: string): number | null => (CROP_SUN[id] ? SUN_NEED[CROP_SUN[id]].value : null);

export const TOL = { len: 1 / 16, cuft: 0.01, deg: 0.5 };
export const PRICE_MAX_AGE_DAYS = 180;
export const FROST_RANGE = { min: 12, max: 72 };
