import { cropPlan, mdToDate } from "./schedule.ts";
import { CROPS } from "../data/crops.ts";

/**
 * Last day each crop can still go in, as days after the last spring frost. Proposed (Jason 12/15): UConn and the Experiment
 * Station give Connecticut START dates only, so the ends come from Cornell's New York table (lettuce, carrots, beans,
 * cucumbers, tomatoes, peppers), UConn's strawberry sheet (into June with dormant plants) and our own reading for the rest.
 * A crop that isn't listed has no known end and never triggers a warning. Offsets were read from the sample's last frost,
 * Apr 20: May 15 = 25, Jun 20 = 61, Jun 30 = 71, Jul 11 = 82, Jul 15 = 86.
 */
export const WINDOW_END_DAYS: Record<string, number> = {
  "lettuce-leaf": 25, "lettuce-head": 25, arugula: 25,
  carrot: 82, "pole-bean": 86, "bush-bean": 86, cucumber: 86,
  tomato: 61, pepper: 61, basil: 61,
  kale: 71, thyme: 71, alyssum: 71, marigold: 71, strawberry: 71,
};

const DAY = 864e5;
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export type BedWindow = { bed: number; first: string | null; crops: { id: string; start: string | null; end: string | null }[] };

/** Per bed: the first day any of its crops can go in, and the last day each crop with a known end can. */
export function bedWindows(plantings: { crop: string; bed: number }[], nBeds: number, lastSpring: string, firstFall: string, year: number): BedWindow[] {
  const last = mdToDate(lastSpring, year);
  const out: BedWindow[] = [];
  for (let bed = 1; bed <= nBeds; bed++) {
    const ids = [...new Set(plantings.filter((p) => p.bed === bed).map((p) => p.crop))];
    const crops = ids.map((id) => {
      const plan = cropPlan(id, lastSpring, firstFall, year);
      const from = plan ? (plan.sow?.from ?? plan.plantOut ?? null) : null;
      const e = WINDOW_END_DAYS[id];
      return { id, start: from ? iso(from) : null, end: e == null || !CROPS.some((c) => c.id === id) ? null : iso(new Date(last.getTime() + e * DAY)) };
    });
    const starts = crops.map((c) => c.start).filter((s): s is string => !!s).sort();
    out.push({ bed, first: starts[0] ?? null, crops });
  }
  return out;
}

/** Fill order: each bed by its own first planting date, earliest first; beds with no date go last, by number. */
export function bedOrderOf(w: BedWindow[]): number[] {
  return [...w].sort((a, b) => (a.first ?? "9999").localeCompare(b.first ?? "9999") || a.bed - b.bed).map((x) => x.bed - 1);
}

/** Beds that fill after the last day a crop of theirs can still go in. fills: bed index → ISO fill date. */
export function lateBeds(w: BedWindow[], fills: Record<number, string>): { bed: number; crop: string; end: string; fill: string }[] {
  const out: { bed: number; crop: string; end: string; fill: string }[] = [];
  for (const b of w) {
    const f = fills[b.bed - 1];
    if (!f) continue;
    for (const c of b.crops) if (c.end && f > c.end) out.push({ bed: b.bed, crop: c.id, end: c.end, fill: f });
  }
  return out;
}
