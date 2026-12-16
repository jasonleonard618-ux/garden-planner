import { gardenTakeoff, type GardenSite, type GardenTakeoff } from "@/lib/gardenTakeoff";
import type { BuildChoices } from "@/lib/buildOptions";
import { buildSteps, totalHours, type Phase } from "@/model/steps";
import type { LngLat } from "@/lib/types";

/** Steps and hours attributable to one part of the project, by phase (and a few step ids). */
export const PART_PHASES: Record<"beds" | "fence" | "water" | "paths", { phases: Phase[]; ids?: string[] }> = {
  beds: { phases: ["Bed frames"], ids: ["lbeds", "lsod", "sfill", "tpad", "trail", "tdrill", "tset", "gamend"] },
  fence: { phases: ["Posts in concrete", "Fence frame", "Fence", "Gate", "Covers"], ids: ["lfence"] },
  water: { phases: ["Water"] },
  paths: { phases: ["Paths"] },
};

export type OptionStats = { g: GardenTakeoff; total: number; price: Record<string, number>; hours: { low: number; high: number }; proposed: boolean };

/** One candidate set of choices, evaluated through the same takeoff and steps as the project itself. */
export function evalChoice(site: GardenSite, area: LngLat[], beds: { n: number; ring: LngLat[] }[], c: BuildChoices, part: keyof typeof PART_PHASES): OptionStats {
  const g = gardenTakeoff(site, area, beds, c);
  const steps = buildSteps(g.file, g.takeoff).filter((s) => PART_PHASES[part].phases.includes(s.phase) || (PART_PHASES[part].ids ?? []).includes(s.id));
  const price: Record<string, number> = {};
  for (const x of g.groups) price[x.key] = x.subtotal;
  return { g, total: g.takeoff.cost.totalUsd, price, hours: totalHours(steps), proposed: steps.some((s) => !s.estimated) };
}

/** The parts a person can hire out (F09) and the steps and cost groups each one takes with it. */
export const HIRE: Record<"beds" | "fence" | "soil" | "drip", { label: string; phases: Phase[]; ids: string[]; groups: string[] }> = {
  beds: { label: "Beds and frames", phases: ["Bed frames"], ids: [], groups: ["beds"] },
  fence: { label: "Fence and gate", phases: ["Posts in concrete", "Fence frame", "Fence", "Gate"], ids: ["lfence"], groups: ["fence"] },
  soil: { label: "Soil fill", phases: ["Soil"], ids: [], groups: ["soil"] },
  drip: { label: "Drip", phases: ["Water"], ids: [], groups: ["water"] },
};
