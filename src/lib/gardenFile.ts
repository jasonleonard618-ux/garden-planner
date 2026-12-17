/**
 * Saved garden file, version 2 (M10).
 *
 * Version 1 is the `SiteProfile` the planner has saved since launch: no version number, no record of where
 * the person stopped. Version 2 keeps every v1 field exactly where it was and adds three things:
 *   - `schemaVersion: 2`, so a reader knows what it has (and refuses a file from a newer planner);
 *   - `createdAt`, when the garden was first saved;
 *   - `progress`, the step the person was working on and whether they have been through the whole flow.
 *
 * Keeping the v1 fields in place means the live site (which reads v1) can still open a v2 file, and the
 * construction model's migrator (`fromSiteProfileV1` in src/model on PR #7) can turn a v2 file into the
 * model's `GardenFile` in M11 without a second converter.
 *
 * Only `import type` here, so `node --experimental-strip-types` can run the checks in scripts/.
 */
import type { Road, SiteProfile } from "./types";
import { cleanHarvest, hasHarvest } from "./harvest.ts";

export const GARDEN_FILE_VERSION = 2 as const;

/** Step names as saved. Index = the planner's internal step id (see LABEL in components/garden/constants.ts). */
export const STEP_NAMES = ["address", "sun", "goals", "beds", "plants", "layout", "build", "grow", "save", "yourbeds", "lastyear"] as const;
export type StepName = (typeof STEP_NAMES)[number];

/** The planner's two roads, as step ids (same as ROADS in components/garden/constants.ts). */
const ROAD_STEPS: Record<Road, number[]> = { new: [0, 1, 2, 3, 4, 5, 6, 7, 8], have: [0, 9, 10, 4, 5, 7, 8] };
/** Grow is the last working step before Save on both roads: reaching it means the flow is done. */
export const LAST_WORK_STEP = 7;

export type Progress = {
  /** The step the person was last working on (never "save": saving is not where they stopped). */
  step: StepName;
  /** True once they have been through to Grow. A finished garden opens where it always has. */
  finished: boolean;
};

export type GardenFileV2 = SiteProfile & {
  schemaVersion: typeof GARDEN_FILE_VERSION;
  createdAt: string;
  progress: Progress;
};

export class GardenFileError extends Error {}

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

/** Where an older plan would have opened: the same rule the planner used before progress was saved. */
function defaultStep(p: SiteProfile): StepName {
  if (p.road === "have") return "yourbeds";
  return p.garden ? "sun" : "address";
}

/** A v1 plan counts as finished when it has what the end of its road needs: an outline (or traced beds) and crops. */
function v1Finished(p: SiteProfile): boolean {
  const hasGround = p.road === "have" ? !!p.myBeds?.length : !!p.garden;
  return hasGround && !!p.picks?.length;
}

/** Fill the fields every reader expects, whatever version the plan came from. */
function normalize(p: SiteProfile): SiteProfile {
  const out: SiteProfile = {
    ...p,
    name: typeof p.name === "string" && p.name.trim() ? p.name : p.place.label.split(",")[0],
    savedAt: typeof p.savedAt === "string" ? p.savedAt : new Date(0).toISOString(),
    garden: Array.isArray(p.garden) && p.garden.length >= 3 ? p.garden : null,
    objects: Array.isArray(p.objects) ? p.objects : [],
    imagery: p.imagery === "esri" ? "esri" : "usgs",
    summary: isObj(p.summary) ? p.summary : {},
  };
  // Plans saved before stock tanks replaced the steel kit read "steel" (matOf in lib/build.ts reads it the same way).
  const b = out.build as (SiteProfile["build"] & { mat?: string }) | undefined;
  if (b?.mat === "steel") out.build = { ...b, mat: "tank" } as SiteProfile["build"];
  if (out.road !== "new" && out.road !== "have") delete out.road;
  // M12: keep only well-formed hand placements ("3-north": "tomato" or null).
  if (out.placements !== undefined) {
    const ok = isObj(out.placements) ? Object.entries(out.placements).filter(([k, v]) => /^\d+-(north|south)$/.test(k) && (v === null || typeof v === "string")) : [];
    if (ok.length) out.placements = Object.fromEntries(ok); else delete out.placements;
  }
  // M15: keep a well-formed harvest log and notes; drop an empty record.
  if (out.harvest !== undefined) { const h = cleanHarvest(out.harvest); if (hasHarvest(h)) out.harvest = h; else delete out.harvest; }
  return out;
}

/**
 * Read any saved plan (browser, account, or downloaded file) and return it as version 2.
 * Throws GardenFileError with a sentence the person can read when the plan can't be opened.
 */
export function migrateGardenFile(raw: unknown): GardenFileV2 {
  if (!isObj(raw) || typeof raw.id !== "string" || !isObj(raw.place)) throw new GardenFileError("This file isn't a saved garden.");
  const v = raw.schemaVersion ?? 1;
  if (typeof v !== "number" || !Number.isInteger(v) || v < 1) throw new GardenFileError("This saved garden has a version number the planner doesn't recognise.");
  if (v > GARDEN_FILE_VERSION) throw new GardenFileError("This garden was saved by a newer version of the planner. Reload the page to update, then open it again.");
  const p = normalize(raw as unknown as SiteProfile);
  if (v === 1) {
    return { ...p, schemaVersion: GARDEN_FILE_VERSION, createdAt: p.savedAt, progress: { step: defaultStep(p), finished: v1Finished(p) } };
  }
  const r = raw as Partial<GardenFileV2>;
  const pr = isObj(r.progress) ? r.progress : null;
  const step = pr && (STEP_NAMES as readonly string[]).includes(pr.step as string) && pr.step !== "save" ? (pr.step as StepName) : defaultStep(p);
  return {
    ...p,
    schemaVersion: GARDEN_FILE_VERSION,
    createdAt: typeof r.createdAt === "string" ? r.createdAt : p.savedAt,
    progress: { step, finished: pr ? pr.finished === true : v1Finished(p) },
  };
}

/** Read a list of saved plans, keeping the ones that open and skipping (not deleting) any that don't. */
export function migrateAll(raw: unknown): GardenFileV2[] {
  if (!Array.isArray(raw)) return [];
  const out: GardenFileV2[] = [];
  for (const r of raw) {
    try { out.push(migrateGardenFile(r)); } catch { /* unreadable entry: left in storage, not shown */ }
  }
  return out;
}

/**
 * The step id to open a saved garden at. A finished garden opens where it always has (Sun, or Your beds);
 * an unfinished one opens at the step the person stopped on, or the furthest earlier step it still has
 * what it needs for (no outline means Address; no traced beds means Your beds).
 */
export function openStepId(f: GardenFileV2): number {
  const road: Road = f.road ?? "new";
  const want = f.progress.finished ? defaultStep(f) : f.progress.step;
  const id = STEP_NAMES.indexOf(want);
  const steps = ROAD_STEPS[road];
  if (!steps.includes(id)) return STEP_NAMES.indexOf(defaultStep(f));
  if (road === "have") {
    if ([10, 4, 5].includes(id) && !f.myBeds?.length) return 9;
    return id;
  }
  if (id >= 1 && id <= 6 && !f.garden) return 0;
  return id;
}

/** "Layout" etc. for the step a garden stopped at; null when it's finished. */
export function stoppedAt(f: GardenFileV2, labels: Record<number, string>): string | null {
  return f.progress.finished ? null : labels[openStepId(f)] ?? null;
}
