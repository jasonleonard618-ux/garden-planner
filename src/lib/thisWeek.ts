import { CROPS } from "../data/crops.ts";
import { TIMING } from "../data/timing.ts";
import { START, END, type Group } from "../data/checklists.ts";
import { HOWTO, type TaskKind, type Step } from "../data/howto.ts";
import { guideFor } from "../data/regions.ts";
import type { SrcKey } from "../data/sources.ts";
import { cropPlan, mdToDate, type CropPlan } from "./schedule.ts";

/**
 * The This week engine (M14). One function turns the picked crops, the frost dates and a date
 * into a dated task list; the screen and the email digest both read it, so they never disagree.
 * Dates come from `cropPlan` (the same spans the Grow timeline draws).
 */
export type WeekTask = {
  key: string; // stable id for ticks
  kind: TaskKind | "season";
  title: string;
  cropId?: string;
  cropName?: string;
  from: Date;
  to: Date;
  /** "now" = the span covers this week; "start" = it begins this week; "end" = it ends this week. */
  note: "now" | "start" | "end";
  steps: Step[];
  success: Step[];
  tips: { text: string; src: string }[]; // crop-specific; src is a SrcKey, a state-guide key, "packet" or "practical"
  germF?: number;
  sources: SrcKey[];
};
export type Week = { start: Date; end: Date; tasks: WeekTask[]; next: WeekTask[] };

const DAY = 864e5;
const noon = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12);
/** Monday to Sunday week that holds `today`. */
export function weekOf(today: Date): { start: Date; end: Date } {
  const t = noon(today);
  const back = (t.getDay() + 6) % 7;
  const start = new Date(t.getTime() - back * DAY);
  return { start: noon(start), end: noon(new Date(start.getTime() + 6 * DAY)) };
}
const overlaps = (a: Date, b: Date, s: Date, e: Date) => a <= e && b >= s;

function cropTasks(p: CropPlan, state: string | null | undefined): Omit<WeekTask, "note">[] {
  const t = TIMING[p.id];
  const g = guideFor(state ?? null);
  const crop = CROPS.find((c) => c.id === p.id);
  const tips: WeekTask["tips"] = [];
  if (t?.tip) tips.push({ text: t.tip, src: t.src });
  const pe = g?.pests[p.id];
  if (pe) tips.push({ text: `Watch for: ${pe.list}.`, src: pe.src });
  const base = { cropId: p.id, cropName: p.name, tips, germF: t?.germF };
  const mk = (kind: TaskKind, from: Date, to: Date, title: string): Omit<WeekTask, "note"> => ({
    key: `${p.id}:${kind}`, kind, title, from, to, steps: HOWTO[kind].steps, success: HOWTO[kind].success,
    sources: [...new Set([...HOWTO[kind].steps, ...HOWTO[kind].success].map((s) => s.src).filter((s): s is SrcKey => s !== "practical"))],
    ...base,
  });
  const out: Omit<WeekTask, "note">[] = [];
  const n = p.name.toLowerCase();
  if (p.indoors) out.push(mk("seeds-inside", p.indoors.from, p.indoors.to, `Start ${n} seeds inside`));
  if (p.harden) out.push(mk("harden-off", p.harden.from, p.harden.to, `Harden off ${n}`));
  if (p.plantOut && !p.buy) out.push(mk("plant-out", p.plantOut, new Date(p.plantOut.getTime() + 6 * DAY), `Plant ${n} out`));
  if (p.buy) out.push(mk("buy-plants", p.buy, new Date(p.buy.getTime() + 6 * DAY), `Buy and plant ${n}`));
  if (p.sow) out.push(mk("sow-bed", p.sow.from, p.sow.to, crop?.start === "fall" ? `Plant ${n} for next year` : `Sow ${n} in the bed`));
  if (p.harvest) out.push(mk("harvest", p.harvest.from, new Date(p.harvest.from.getTime() + 6 * DAY), `${p.name} starts to be ready`));
  return out;
}

function seasonTasks(frost: { lastSpring: string; firstFall: string }, year: number): Omit<WeekTask, "note">[] {
  const out: Omit<WeekTask, "note">[] = [];
  for (const [list, set] of [[START, "start"], [END, "end"]] as const) {
    for (const g of list as Group[]) {
      const ref = mdToDate(g.when.ref === "lastSpring" ? frost.lastSpring : frost.firstFall, year);
      const from = new Date(ref.getTime() + g.when.fromDays * DAY), to = new Date(ref.getTime() + g.when.toDays * DAY);
      for (const k of g.tasks) {
        out.push({
          key: `${set}:${k.id}`, kind: "season", title: k.title, from, to,
          steps: [{ text: k.detail, src: k.src === "app" ? "practical" : k.src }], success: [], tips: [],
          sources: k.src === "app" || k.src === "practical" ? [] : [k.src as SrcKey],
        });
      }
    }
  }
  return out;
}

export function thisWeek(opts: {
  picks: string[];
  frost: { lastSpring: string; firstFall: string } | null;
  state?: string | null;
  today: Date;
  weeksOverride?: Record<string, [number, number] | undefined>;
}): Week {
  const { start, end } = weekOf(opts.today);
  if (!opts.frost) return { start, end, tasks: [], next: [] };
  const year = start.getFullYear();
  const all: Omit<WeekTask, "note">[] = [];
  for (const id of opts.picks) {
    const p = cropPlan(id, opts.frost.lastSpring, opts.frost.firstFall, year, opts.weeksOverride?.[id]);
    if (p) all.push(...cropTasks(p, opts.state));
  }
  all.push(...seasonTasks(opts.frost, year));
  const nextEnd = noon(new Date(end.getTime() + 14 * DAY));
  const label = (t: Omit<WeekTask, "note">): WeekTask => ({
    ...t, note: t.from >= start && t.from <= end ? "start" : t.to <= end ? "end" : "now",
  });
  const tasks = all.filter((t) => overlaps(t.from, t.to, start, end)).map(label);
  const next = all.filter((t) => t.from > end && t.from <= nextEnd).map(label);
  const order = (a: WeekTask, b: WeekTask) => a.from.getTime() - b.from.getTime() || a.title.localeCompare(b.title);
  return { start, end, tasks: tasks.sort(order), next: next.sort(order) };
}

const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
/** Plain-text digest for the weekly email. The same Week the screen shows. */
export function weekDigest(w: Week): string {
  const head = `This week, ${fmt(w.start)} to ${fmt(w.end)}`;
  if (!w.tasks.length) return `${head}\n\nNothing is due this week.${w.next.length ? `\n\nComing up: ${w.next.map((t) => `${t.title} (${fmt(t.from)})`).join("; ")}.` : ""}`;
  const lines = w.tasks.map((t) => `- ${t.title} (${t.note === "start" ? "starts " + fmt(t.from) : t.note === "end" ? "last day " + fmt(t.to) : "through " + fmt(t.to)})`);
  const up = w.next.length ? `\n\nComing up:\n${w.next.map((t) => `- ${t.title} (${fmt(t.from)})`).join("\n")}` : "";
  return `${head}\n\n${lines.join("\n")}${up}`;
}
