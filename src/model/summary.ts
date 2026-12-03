/**
 * Build summary for one garden (UX2: the summary card that opens every build screen): difficulty, estimated hours and
 * tools for each build in the plan, from BUILD_SUMMARY in rules.ts scaled by this garden's takeoff. Practical estimates.
 */
import { BUILD_SUMMARY, type BuildType, type Difficulty } from "./rules.ts";
import type { GardenFile, Takeoff } from "./types.ts";

export type SummaryItem = { type: BuildType; sheet: string; units: number; per: string; difficulty: Difficulty; hours: { low: number; high: number }; tools: string[] };

export function buildSummary(file: GardenFile, t: Takeoff): { items: SummaryItem[]; hours: { low: number; high: number }; difficulty: Difficulty; tools: string[] } {
  const items: SummaryItem[] = [];
  const push = (type: BuildType, units: number) => {
    if (units <= 0) return;
    const b = BUILD_SUMMARY[type];
    items.push({ type, sheet: b.sheet, units, per: b.estimatedHours.per, difficulty: b.difficulty,
      hours: { low: Math.round(b.estimatedHours.low * units), high: Math.round(b.estimatedHours.high * units) }, tools: b.toolsRequired });
  };
  for (const tier of ["good", "better", "best"] as const)
    push(`bed-${tier}`, file.beds.filter((b) => (b.type.kind === "wood" || b.type.kind === "lowSun") && b.type.tier === tier).length);
  push("tank", t.beds.reduce((s, b) => s + (b.tanks?.count ?? 0), 0));
  if (file.fence && t.fence) {
    push(`fence-${file.fence.tier}`, t.fence.fenceLengthIn / 12 / 100);
    push(`gate-${file.fence.tier}`, 1);
  }
  const rank: Difficulty[] = ["easy", "moderate", "hard"];
  return {
    items,
    hours: { low: items.reduce((s, i) => s + i.hours.low, 0), high: items.reduce((s, i) => s + i.hours.high, 0) },
    difficulty: rank[Math.max(0, ...items.map((i) => rank.indexOf(i.difficulty)))],
    tools: [...new Set(items.flatMap((i) => i.tools))],
  };
}
