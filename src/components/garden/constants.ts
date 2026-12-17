import type { Road, Season, SurfaceGrid } from "@/lib/types";
import type { ToolView } from "../GrowTools";

export type Grid = SurfaceGrid & { fromLidar: boolean };
export type Load<T> = { state: "idle" } | { state: "loading" } | { state: "error"; message: string } | { state: "done"; data: T };

export const TOOL_LABEL: Record<ToolView, string> = { week: "This week", timeline: "Seed to harvest", harvest: "Harvest", problems: "What's wrong?", checklist: "Season checklist", lowsun: "Low sun" };
export const LABEL: Record<number, string> = { 0: "Address", 1: "Sun", 2: "Goals", 3: "Beds", 4: "Plants", 5: "Layout", 6: "Build", 7: "Grow", 8: "Save", 9: "Your beds", 10: "Last year" };
// Two roads: starting fresh (all steps), or already have beds (skips sizing and building; adds Your beds and Last year).
export const ROADS: Record<Road, number[]> = { new: [0, 1, 2, 3, 4, 5, 6, 7, 8], have: [0, 9, 10, 4, 5, 7, 8] };
export const SEASONS: Season[] = ["spring", "summer", "fall"];
export const SEASON_SHORT: Record<Season, string> = { spring: "Spring", summer: "Summer", fall: "Late summer" };
export const YEAR = new Date().getFullYear() + (new Date().getMonth() > 8 ? 1 : 0);

/**
 * The step bar the person sees (M13 frames, "Step n of 7"): Goals folds into Beds and Save folds into Grow.
 * Saved files and the road keep their own step numbers, so nothing already saved moves.
 */
const BAR_LABEL: Record<number, string> = { 2: "Beds", 3: "Beds", 8: "Grow" };
export type BarGroup = { label: string; ids: number[] };
export function barOf(steps: number[]): BarGroup[] {
  const out: BarGroup[] = [];
  for (const id of steps) {
    const label = BAR_LABEL[id] ?? LABEL[id];
    const last = out[out.length - 1];
    if (last && last.label === label) last.ids.push(id); else out.push({ label, ids: [id] });
  }
  return out;
}
