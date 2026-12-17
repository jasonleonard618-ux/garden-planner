/**
 * Harvest log and field notes (M15). Saved inside the garden file as `harvest`, so it travels with
 * the plan (browser, account, downloaded file). No imports beyond types, so the file reader can use it.
 *
 * Counts are the default. Crops whose size varies a lot can be weighed instead, or counted as small,
 * medium or large. We keep exactly what the person entered and never turn a size into a weight
 * (no source for those numbers yet, so none are invented).
 */
export type Size = "S" | "M" | "L";

export type Pick = {
  id: string;
  /** Day picked, YYYY-MM-DD. */
  date: string;
  crop: string;
  /** Bed number, if the person said where it came from. */
  bed?: number;
  count?: number;
  lb?: number;
  size?: Size;
  note?: string;
};

export type FieldNotes = { garden: string; beds: Record<string, string> };
export type HarvestRecord = { log: Pick[]; notes: FieldNotes };

/** Crops where one fruit is a different size every time, so a bare count says little. */
export const VARIABLE_SIZE = new Set(["tomato", "pepper", "eggplant", "zucchini", "winter-squash", "pumpkin", "cantaloupe", "watermelon", "potato"]);

export const emptyHarvest = (): HarvestRecord => ({ log: [], notes: { garden: "", beds: {} } });
export const hasHarvest = (h: HarvestRecord) => h.log.length > 0 || !!h.notes.garden.trim() || Object.values(h.notes.beds).some((t) => t.trim());

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const isDay = (s: unknown): s is string => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s + "T12:00:00"));
const pos = (n: unknown) => (typeof n === "number" && Number.isFinite(n) && n > 0 ? n : undefined);

/** Read a saved record, keeping what is well-formed and dropping the rest (never throws). */
export function cleanHarvest(raw: unknown): HarvestRecord {
  const out = emptyHarvest();
  if (!isObj(raw)) return out;
  if (Array.isArray(raw.log)) {
    for (const r of raw.log) {
      if (!isObj(r) || typeof r.id !== "string" || typeof r.crop !== "string" || !isDay(r.date)) continue;
      const count = pos(r.count), lb = pos(r.lb);
      if (!count && !lb) continue;
      const e: Pick = { id: r.id, date: r.date, crop: r.crop };
      if (count) e.count = count;
      if (lb) e.lb = lb;
      if (r.size === "S" || r.size === "M" || r.size === "L") e.size = r.size;
      if (typeof r.bed === "number" && Number.isInteger(r.bed) && r.bed > 0) e.bed = r.bed;
      if (typeof r.note === "string" && r.note.trim()) e.note = r.note.slice(0, 500);
      out.log.push(e);
    }
  }
  if (isObj(raw.notes)) {
    if (typeof raw.notes.garden === "string") out.notes.garden = raw.notes.garden.slice(0, 5000);
    if (isObj(raw.notes.beds)) {
      for (const [k, v] of Object.entries(raw.notes.beds)) if (/^\d+$/.test(k) && typeof v === "string" && v.trim()) out.notes.beds[k] = v.slice(0, 2000);
    }
  }
  return out;
}

/** Why an entry can't be saved yet, in words; null when it is fine. */
export function pickProblem(p: { date: string; crop: string; count?: number; lb?: number }): string | null {
  if (!p.crop) return "Pick which crop you harvested.";
  if (!isDay(p.date)) return "Pick the day you harvested it.";
  if (!pos(p.count) && !pos(p.lb)) return "Enter how many, or how many pounds.";
  return null;
}

export const addPick = (h: HarvestRecord, p: Pick): HarvestRecord => ({ ...h, log: [...h.log, p] });
export const removePick = (h: HarvestRecord, id: string): HarvestRecord => ({ ...h, log: h.log.filter((x) => x.id !== id) });
export const setGardenNote = (h: HarvestRecord, text: string): HarvestRecord => ({ ...h, notes: { ...h.notes, garden: text } });
export function setBedNote(h: HarvestRecord, bed: number, text: string): HarvestRecord {
  const beds = { ...h.notes.beds };
  if (text.trim()) beds[String(bed)] = text; else delete beds[String(bed)];
  return { ...h, notes: { ...h.notes, beds } };
}

export type CropTotal = { crop: string; picks: number; count: number; lb: number; bySize: Record<Size, number> };

/** Totals per crop for one year (or all years when `year` is omitted), most-picked first. */
export function totals(h: HarvestRecord, year?: number): CropTotal[] {
  const m = new Map<string, CropTotal>();
  for (const p of h.log) {
    if (year !== undefined && Number(p.date.slice(0, 4)) !== year) continue;
    const t = m.get(p.crop) ?? { crop: p.crop, picks: 0, count: 0, lb: 0, bySize: { S: 0, M: 0, L: 0 } };
    t.picks += 1;
    t.count += p.count ?? 0;
    t.lb += p.lb ?? 0;
    if (p.size && p.count) t.bySize[p.size] += p.count;
    m.set(p.crop, t);
  }
  return [...m.values()].map((t) => ({ ...t, lb: Math.round(t.lb * 100) / 100 })).sort((a, b) => b.count + b.lb - (a.count + a.lb));
}

/** A plain-text copy of the log, newest first, for pasting into an email or a notebook. */
export function logAsText(h: HarvestRecord, nameOf: (crop: string) => string): string {
  const rows = [...h.log].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const lines = rows.map((p) => {
    const qty = [p.count ? `${p.count}${p.size ? ` ${{ S: "small", M: "medium", L: "large" }[p.size]}` : ""}` : "", p.lb ? `${p.lb} lb` : ""].filter(Boolean).join(", ");
    return `${p.date}  ${nameOf(p.crop)}: ${qty}${p.bed ? ` (bed ${p.bed})` : ""}${p.note ? ` - ${p.note}` : ""}`;
  });
  return lines.join("\n");
}
