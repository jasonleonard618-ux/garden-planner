/**
 * The words and choices behind the Build step: bed levels, fence levels, bed materials, paths and watering.
 * No quantities or prices live here any more (M11): every count and dollar on the Build screen, the bid form
 * and the printed plan comes from the one takeoff in src/model (see src/lib/gardenTakeoff.ts).
 */

export type Tier = "good" | "better" | "best" | "excellent";
export type BedTier = "good" | "better" | "best";
export type FenceTier = Tier | "none";

/** What the planner saves in a garden's `build` field. */
export type BuildChoices = {
  bed: BedTier; fence: FenceTier; drip: boolean; mat?: BedMat; path?: PathKind; water?: Water; hives?: 0 | 1 | 2;
  /** Stock tank beds: 2 tanks side by side fill the 4 × 8 ft bed (default); 1 tank is half the bed (Jason 2026-12-17). */
  tanks?: 1 | 2;
  /** M13: the two questions on Your project, the crew and the first build day. The lines below them stay changeable on their own. */
  matters?: Matters; critter?: Critter; crew?: 1 | 2 | 3 | 4; start?: string;
  /** Parts a builder does. A hired part leaves Build it and its materials move to the bid form (frame F09). */
  hired?: HirePart[];
  /** Get ready: tasks ticked off and the answer from the town's zoning office. */
  ticks?: string[]; town?: "allowed" | "permit" | "no";
};

export type HirePart = "beds" | "fence" | "soil" | "drip";
export type Matters = "lowest" | "balanced" | "last";
export type Critter = "rabbits" | "raccoons" | "deer" | "unsure" | "none";

/** What each answer to "What matters most to you?" fills in (frame F01: Lowest cost, Balanced, Built to last). */
export const MATTERS: Record<Matters, { label: string; bed: BedTier; path: PathKind; water: Water }> = {
  lowest: { label: "Lowest cost", bed: "good", path: "chips", water: "hand" },
  balanced: { label: "Balanced", bed: "better", path: "chips", water: "drip" },
  last: { label: "Built to last", bed: "best", path: "gravel", water: "drip" },
};
/** What each critter answer points to. Excellent is only ever an upgrade the person adds; "Not sure" starts on Good. */
export const CRITTER: Record<Critter, { label: string; fence: FenceTier }> = {
  rabbits: { label: "Rabbits", fence: "good" },
  raccoons: { label: "+ raccoons", fence: "better" },
  deer: { label: "+ deer", fence: "best" },
  unsure: { label: "Not sure", fence: "good" },
  none: { label: "None seen yet", fence: "none" },
};
/** Saved plans from before these questions: read the answers back from the picks. */
export const mattersOf = (c: BuildChoices): Matters => c.matters ?? (c.bed === "good" ? "lowest" : c.bed === "best" ? "last" : "balanced");
export const critterOf = (c: BuildChoices): Critter => c.critter ?? (c.fence === "none" ? "none" : c.fence === "better" ? "raccoons" : c.fence === "best" || c.fence === "excellent" ? "deer" : "unsure");
export const withMatters = (c: BuildChoices, m: Matters): BuildChoices => ({ ...c, matters: m, bed: MATTERS[m].bed, path: MATTERS[m].path, water: MATTERS[m].water, drip: MATTERS[m].water === "drip" });
export const withCritter = (c: BuildChoices, k: Critter): BuildChoices => ({ ...c, critter: k, fence: CRITTER[k].fence });

// ---------- beds ----------

export const BED_TIERS: Record<BedTier, { name: string; courses: number; cap: boolean; liner: boolean; summary: string }> = {
  good: { name: "Good", courses: 1, cap: false, liner: false, summary: "One 2×10 course (about 9 in tall), screwed to 4×4 corner posts." },
  better: { name: "Better", courses: 2, cap: false, liner: true, summary: "Two courses (about 19 in tall), easier on your back, with a liner on the soil side." },
  best: { name: "Best", courses: 2, cap: true, liner: true, summary: "Two courses plus a 2×6 cap you can sit on, liner inside and stain outside only." },
};

// ---------- fence ----------

export const FENCE_TIERS: Record<Tier, { name: string; keeps: string; heightIn: number; summary: string; src: "uga" | "practical" }> = {
  good: { name: "Good", keeps: "Rabbits", heightIn: 24, summary: "2 ft of 1 in mesh on steel T-posts, with a 12 in apron along the ground outside.", src: "uga" },
  better: { name: "Better", keeps: "Rabbits, raccoons, groundhogs", heightIn: 48, summary: "4 ft welded wire with an 18 in floppy top and a 24 in buried or pinned apron.", src: "uga" },
  best: { name: "Best", keeps: "Deer, plus the above", heightIn: 96, summary: "8 ft deer fence on wood posts, with 1 in mesh along the bottom 2 ft and an apron.", src: "uga" },
  excellent: { name: "Excellent", keeps: "Deer, plus the above", heightIn: 96, summary: "Cedar-framed cattle-panel bays with a kickboard, deer wires to 8 ft, a pergola beam along the top and a cedar gate.", src: "practical" },
};

// ---------- options: bed material, paths, other watering (rough, practical-choice prices) ----------

export type BedMat = "cedar" | "pine" | "tank" | "ground";

/** Reads a saved choice. Plans saved before stock tanks replaced the steel kit read "steel". */
export const matOf = (m?: string): BedMat => (m === "steel" ? "tank" : m && m in MATS ? (m as BedMat) : "cedar");
export type PathKind = "chips" | "gravel" | "cardboard" | "grass";
export type Water = "drip" | "soaker" | "hand";

/** own: a bed style of its own, built the same way whatever level is picked for wood beds. */
export const MATS: Record<BedMat, { name: string; sub: string; life: string; drawn: boolean; own?: boolean }> = {
  cedar: { name: "Cedar", sub: "Rot-resistant heartwood. Looks the best.", life: "10–15 yrs", drawn: true },
  pine: { name: "Pine", sub: "Cheapest wood. Untreated, so it rots sooner.", life: "3–5 yrs", drawn: true },
  tank: { name: "Stock tank", sub: "Galvanized livestock troughs, 2 per bed. Drill, set on blocks, fill.", life: "2 ft deep, no carpentry", drawn: true, own: true },
  ground: { name: "In the ground", sub: "No frame. Dig, amend and mound the soil.", life: "More weeding", drawn: false },
};
export const PATHS: Record<PathKind, { name: string; sub: string; tag: string }> = {
  chips: { name: "Wood chips", sub: "Often free from tree services. Top up yearly.", tag: "Soft underfoot" },
  gravel: { name: "Pea gravel", sub: "Permanent and tidy, with fabric under it.", tag: "Low upkeep" },
  cardboard: { name: "Cardboard + chips", sub: "Smothers the grass without digging.", tag: "No digging" },
  grass: { name: "Keep the grass", sub: "Mow between the beds.", tag: "Mowing" },
};
export const WATERS: Record<Water, { name: string; sub: string; tag: string }> = {
  drip: { name: "Drip + timer", sub: "Lines under the mulch, on a timer.", tag: "Set and forget" },
  soaker: { name: "Soaker hoses", sub: "Cheaper; you turn them on.", tag: "Low cost" },
  hand: { name: "By hand", sub: "A hose or can, most days in July.", tag: "Daily chore" },
};
