/**
 * Crop sun fit (M12): does each picked crop get the sun it needs where it's planted? This is the I-PICKS
 * check in validate(), and the Plants and Grow screens read the same answer, so a badge and the Build
 * screen's warning can never disagree. Sun only; the screens add the season (frost-free days) on top (Q5).
 */
import { SUN_NEED, cropSunHours, cropSunLabel } from "./rules.ts";
import type { Planting } from "./types.ts";

export type PickVerdict = "works" | "doesnt-fit" | "unknown";
export type PickFit = {
  crop: string;
  /** Hours of direct sun the crop needs; null = no sun need on file (an I-PICKS warning). */
  needHours: number | null;
  /** The beds it's planted in, with their sun. Empty = not placed yet. */
  beds: { bed: number; hours: number | null }[];
  verdict: PickVerdict;
  /** The bed sun the verdict was judged on: the shadiest bed it's in, or the sunniest bed when it isn't placed. */
  judged: { bed: number | null; hours: number } | null;
};

/** Sun hours are shown to one decimal, so they're compared at one decimal too (5.96 shows as 6.0 and fits 6+). */
const r1 = (h: number) => Math.round(h * 10) / 10;

/** "6+ hrs" for full sun, "3–4 hrs" for leafy greens, "4+ hrs" for the part-shade list (practical), "4–6 hrs" for radish.
 *  Pass the crop id to get its own label; hours alone give the generic one. */
export function sunNeedLabel(hours: number | null, crop?: string): string {
  if (hours == null) return "sun need not on file";
  const own = crop ? cropSunLabel(crop) : null;
  if (own) return own;
  if (hours >= SUN_NEED.full.value) return `${SUN_NEED.full.value}+ hrs`;
  if (hours <= SUN_NEED.leafy.value) return `${SUN_NEED.leafy.value}–${SUN_NEED.partial.value} hrs`;
  return `${hours}+ hrs`;
}

export function pickFit(picks: string[], plantings: Planting[], bedSun: { bed: number; hours: number | null }[]): PickFit[] {
  const sunOf = new Map(bedSun.map((b) => [b.bed, b.hours]));
  const known = bedSun.filter((b) => b.hours != null) as { bed: number; hours: number }[];
  const sunniest = known.length ? known.reduce((m, b) => (b.hours > m.hours ? b : m)) : null;
  return picks.map((crop) => {
    const needHours = cropSunHours(crop);
    const beds = [...new Set(plantings.filter((p) => p.crop === crop).map((p) => p.bed))].sort((a, b) => a - b).map((bed) => ({ bed, hours: sunOf.get(bed) ?? null }));
    const placedKnown = beds.filter((b) => b.hours != null) as { bed: number; hours: number }[];
    const judged = placedKnown.length
      ? placedKnown.reduce((m, b) => (b.hours < m.hours ? b : m))
      : beds.length ? null : sunniest;
    const verdict: PickVerdict = needHours == null || !judged ? "unknown" : r1(judged.hours) >= needHours ? "works" : "doesnt-fit";
    return { crop, needHours, beds, verdict, judged: judged ? { bed: placedKnown.length ? judged.bed : null, hours: judged.hours } : null };
  });
}
