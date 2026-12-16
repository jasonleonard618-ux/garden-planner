import type { BuildStep } from "@/model/steps";
import type { Day, Item, Schedule } from "@/model/schedule";
import { dateShort } from "./words";

/** "1 to 3 and 5" from a list of numbers. */
export function rangeWords(ns: number[]): string {
  const s = [...ns].sort((a, b) => a - b), runs: [number, number][] = [];
  for (const n of s) { const r = runs.at(-1); if (r && n === r[1] + 1) r[1] = n; else runs.push([n, n]); }
  const parts = runs.map(([a, b]) => (a === b ? `${a}` : b === a + 1 ? `${a} and ${b}` : `${a} to ${b}`));
  return parts.length <= 1 ? parts[0] ?? "" : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
}

const SHORT: Record<string, string> = {
  lmarks: "check the 811 marks", lfence: "stake the fence", lbeds: "string the beds", fbeam: "bolt on the beam", ftail: "rafter tails", fframe: "panel frames",
  fkick: "kickboards and panels", fcloth: "cloth and apron", fwire: "deer wires", gleaf: "gate leaf", ghead: "gate header", ghang: "hang the gate", wmain: "drip head and main",
  wemit: "emitter lines", wtest: "test the drip", pchips: "paths", ccover: "cover the beds", ftpost: "T-posts", fmesh: "mesh and apron", fline: "line posts", fbrace: "H-braces", fdeer: "deer fence",
};
const BED_STEPS = new Set(["lsod", "bcut", "bbot", "btop", "bset", "bline", "bcap", "bstain", "sfill", "wemit", "tpad", "trail", "tdrill", "tset", "gamend"]);

export type Group = { step: BuildStep; no: number; idx: number[]; low: number; high: number; label: string; key: string };
export type DayPlan = { date: string; groups: Group[]; low: number; high: number };
export type WeekendPlan = { n: number; sat: string; days: DayPlan[]; low: number; high: number; blurb: string };

/** One list entry per step per day: repeats that fall on the same day merge ("Beds 7 and 8", "P19 and P20"). */
function groupsOf(day: Day, steps: BuildStep[], total: Record<string, number>): Group[] {
  const by = new Map<string, Item[]>();
  for (const it of day.items) { const a = by.get(it.step.id) ?? []; a.push(it); by.set(it.step.id, a); }
  const out: Group[] = [];
  for (const [id, its] of by) {
    const step = its[0].step, idx = its.map((x) => x.i + 1);
    const label = step.repeat <= 1 ? "" : step.unit === "bed" ? `Bed${idx.length > 1 ? "s" : ""} ${rangeWords(idx)}` : step.unit === "post" ? `${idx.length === 1 ? "P" : "P"}${rangeWords(idx).replace(/(\d+)/g, (m) => m)}${total[id] ? `, ${idx.length} of ${step.repeat}` : ""}` : `${idx.length} of ${step.repeat} ${step.unit ?? "units"}`;
    out.push({ step, no: steps.indexOf(step) + 1, idx, low: step.hours.low * its.length, high: step.hours.high * its.length, label, key: `${id}@${day.date}` });
  }
  return out.sort((a, b) => a.no - b.no);
}

function blurbOf(groups: Group[], nBedsBuilt: number): string {
  const bits: string[] = [];
  const fset = groups.find((g) => g.step.id === "fset");
  if (fset) bits.push(`${groups.some((g) => g.step.id === "fhole") ? "dig and set" : "set"} posts ${rangeWords(fset.idx)}`);
  const fills = groups.find((g) => g.step.id === "sfill");
  const builds = groups.some((g) => g.step.id === "bbot" || g.step.id === "tpad");
  if (fills) bits.push(`${builds ? "build and fill" : "fill"} Bed${fills.idx.length > 1 ? "s" : ""} ${rangeWords(fills.idx)}`);
  else if (builds) { const b = groups.find((g) => g.step.id === "bbot" || g.step.id === "tpad")!; bits.push(`${b.step.id === "tpad" ? "set up tank" : "build"} Bed${b.idx.length > 1 ? "s" : ""} ${rangeWords(b.idx)}`); }
  for (const g of groups) {
    if (["fset", "fhole", "sfill"].includes(g.step.id) || (BED_STEPS.has(g.step.id) && g.step.id !== "wemit") || g.step.id === "lbeds" && nBedsBuilt === 0) continue;
    if (g.step.id === "lbeds") { bits.push(`string ${g.idx.length >= nBedsBuilt ? "all " + nBedsBuilt : rangeWords(g.idx)} beds`); continue; }
    const w = SHORT[g.step.id]; if (w && !bits.includes(w)) bits.push(w);
  }
  const s = bits.join(", ");
  return s ? s[0].toUpperCase() + s.slice(1) + "." : "Finish up.";
}

export function weekendPlans(sched: Schedule, steps: BuildStep[], nBeds: number): WeekendPlan[] {
  const total: Record<string, number> = {};
  steps.forEach((s) => { total[s.id] = s.repeat; });
  return sched.weekends.map((w, k) => {
    const days = w.days.map((di) => { const d = sched.days[di]; const groups = groupsOf(d, steps, total); return { date: d.date, groups, low: groups.reduce((a, g) => a + g.low, 0), high: groups.reduce((a, g) => a + g.high, 0) }; });
    const all = days.flatMap((d) => d.groups);
    return { n: k + 1, sat: w.sat, days, low: days.reduce((a, d) => a + d.low, 0), high: days.reduce((a, d) => a + d.high, 0), blurb: blurbOf(all, nBeds) };
  });
}

export const weekendDates = (w: WeekendPlan) => { const d = new Date(`${w.sat}T12:00:00`); const sun = new Date(d.getTime() + 864e5); const last = w.days.at(-1)!.date; const onlySat = w.days.length === 1 && w.days[0].date === w.sat; const onlySun = w.days.length === 1 && !onlySat; return onlySat ? dateShort(w.sat) : onlySun ? dateShort(last) : `${dateShort(w.sat)}–${String(sun.getDate())}`; };
