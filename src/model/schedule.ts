/**
 * Build schedule (M13 part 2): packs the build steps into weekend days for a crew, from the first build day.
 * Ported from the Stage 5 prototype packer with the Dec 15 fill-order rule: lay out, posts, bed strings and the drip
 * main first; then one bed at a time in `bedOrder` (a bed's own first planting date, earliest first); fence frame work
 * after. Days are packed at the HIGH estimate (8 h a person-day, split across the crew up to each step's limit), so
 * most finish early; the LOW estimate gives the "at best" weekend count. The concrete cure is a real wait after the
 * last post (24 h for the standard mix, FOOTING.cureHours): steps that need it start the next weekend day that is
 * at least that many whole days later.
 */
import type { BuildStep } from "./steps.ts";

export const DAY_CAP_HOURS = 8;
/** How many people can work one step at once, and how steps pair or depend per repeat (by step id). */
const META: Record<string, { mx: number; same?: string[]; pair?: string; paired?: boolean }> = {
  lmarks: { mx: 1 }, lfence: { mx: 2 }, lbeds: { mx: 2 }, lsod: { mx: 4, same: ["lbeds"] },
  fhole: { mx: 2, pair: "fset" }, fset: { mx: 2, same: ["fhole"], paired: true },
  ftpost: { mx: 2 }, fmesh: { mx: 2 }, ghang: { mx: 2 }, fline: { mx: 2 }, fbrace: { mx: 2 }, fdeer: { mx: 2 },
  bcut: { mx: 1 }, bbot: { mx: 2, same: ["bcut"] }, btop: { mx: 2, same: ["bbot"] }, bset: { mx: 2, same: ["btop", "lsod"] }, bline: { mx: 2, same: ["bset"] }, bcap: { mx: 2, same: ["bline"] }, bstain: { mx: 2, same: ["bcap"] },
  fbeam: { mx: 3 }, ftail: { mx: 2, same: ["fbeam"] }, fframe: { mx: 2 }, fkick: { mx: 2, same: ["fframe"] }, fcloth: { mx: 2 }, fwire: { mx: 2, same: ["fcloth"] },
  gleaf: { mx: 2 }, ghead: { mx: 2 },
  tpad: { mx: 2, same: ["lbeds"] }, trail: { mx: 2, same: ["tpad"] }, tdrill: { mx: 2, same: ["trail"] }, tset: { mx: 2, same: ["tdrill"] }, gamend: { mx: 2, same: ["lbeds"] },
  wmain: { mx: 1 }, sfill: { mx: 4, same: ["bline", "tset"] }, wemit: { mx: 2, same: ["sfill", "gamend"] }, wtest: { mx: 1 }, pchips: { mx: 3 }, ccover: { mx: 2 },
};
const BED_CHAIN = ["lbeds", "lsod", "bcut", "bbot", "btop", "bset", "bline", "bcap", "bstain", "tpad", "trail", "tdrill", "tset", "gamend", "sfill", "wemit", "wmain"];
const POSTS = ["lmarks", "lfence", "fhole", "fset"];

export type Item = { step: BuildStep; i: number; low: number; high: number };
export type Day = { date: string; items: Item[]; low: number; high: number };
export type Weekend = { sat: string; days: number[] };
export type Schedule = {
  crew: number; days: Day[]; weekends: Weekend[];
  /** ISO date each bed (by index) is filled. */
  fills: Record<number, string>;
  lastDig: string | null; lastPost: string | null; cureEndsAfter: string | null;
  endDate: string; lowWeekends: number; lowEndDate: string;
  hours: { low: number; high: number };
};

const D = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d, 12); };
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const add = (d: Date, n: number) => new Date(d.getTime() + n * 864e5);
const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6;

/** The Saturday on or before an ISO date. */
export function saturdayOnOrBefore(date: string): string { const d = D(date); return iso(add(d, -((d.getDay() + 1) % 7))); }

type Opts = { crew: number; start: string; bedOrder?: number[]; cureHours?: number };

export function packSchedule(steps: BuildStep[], opts: Opts): Schedule {
  const core = packCore(steps, opts);
  // low estimate: same rules with the low hours standing in for the high ones
  const low = packCore(steps.map((x) => ({ ...x, hours: { low: x.hours.low, high: x.hours.low } })), opts);
  return { ...core, lowWeekends: low.weekends.length, lowEndDate: low.endDate };
}

function packCore(steps: BuildStep[], opts: Opts): Omit<Schedule, "lowWeekends" | "lowEndDate"> {
  const crew = Math.max(1, opts.crew), cureDays = Math.ceil((opts.cureHours ?? 0) / 24);
  const st = new Map(steps.map((s) => [s.id, s]));
  const meta = (id: string) => META[id] ?? { mx: 2 };
  const nBeds = Math.max(0, ...steps.filter((s) => s.unit === "bed").map((s) => s.repeat));
  const order = opts.bedOrder ?? [...Array(nBeds).keys()];
  const hrs = (s: BuildStep, k: 0 | 1, rep = 1) => (k === 0 ? s.hours.low : s.hours.high) * rep / Math.min(crew, meta(s.id).mx);
  const inst: Item[] = [];
  steps.forEach((s) => { for (let i = 0; i < s.repeat; i++) inst.push({ step: s, i, low: hrs(s, 0), high: hrs(s, 1) }); });
  const si = new Map(steps.map((s, k) => [s.id, k]));

  // chain weight: longest remaining work after a step, so long chains start first
  const memo = new Map<string, number>();
  const succ = (id: string) => steps.filter((x) => x.needs.includes(id));
  const prio = (id: string): number => {
    if (memo.has(id)) return memo.get(id)!;
    const s = st.get(id)!;
    const v = s.repeat * s.hours.high + (s.needsCureHours ? 16 : 0) + Math.max(0, ...succ(id).map((x) => prio(x.id)));
    memo.set(id, v); return v;
  };
  steps.forEach((s) => prio(s.id));

  const bedRank = (x: Item) => (x.step.id === "wmain" ? 0.5 : order.indexOf(x.i));
  const tier = (x: Item) => (x.step.id === "lbeds" || x.step.id === "wmain" ? 0 : BED_CHAIN.includes(x.step.id) ? 1 : POSTS.includes(x.step.id) ? 0 : 2);
  const placed = new Map<string, number>();
  const key = (x: Item) => `${x.step.id}#${x.i}`;
  const depsOK = (x: Item) => x.step.needs.every((n) => {
    const ns = st.get(n); if (!ns) return true;
    if ((meta(x.step.id).same ?? []).includes(n) && ns.repeat === x.step.repeat) return placed.has(`${n}#${x.i}`);
    for (let j = 0; j < ns.repeat; j++) if (!placed.has(`${n}#${j}`)) return false;
    return true;
  });

  const days: Day[] = [];
  let d = D(opts.start), lastPost: Date | null = null, guard = 0;
  const fsetN = st.get("fset")?.repeat ?? 0;
  while (placed.size < inst.length && guard++ < 400) {
    if (!isWeekend(d)) { d = add(d, 1); continue; }
    const day: Day = { date: iso(d), items: [], low: 0, high: 0 };
    let cap = DAY_CAP_HOURS;
    const cureOK = (x: Item) => !x.step.needsCureHours || (lastPost !== null && d >= add(lastPost, cureDays));
    for (;;) {
      const cand = inst.filter((x) => !placed.has(key(x)) && depsOK(x) && cureOK(x));
      cand.sort((a, b) => tier(a) - tier(b) || (tier(a) === 1 ? bedRank(a) - bedRank(b) || si.get(a.step.id)! - si.get(b.step.id)! : prio(b.step.id) - prio(a.step.id) || si.get(a.step.id)! - si.get(b.step.id)! || a.i - b.i));
      const mate = (x: Item) => { const p = meta(x.step.id).pair; return p ? inst.find((y) => y.step.id === p && y.i === x.i) ?? null : null; };
      const need = (x: Item) => x.high + (mate(x)?.high ?? 0);
      const pick = cand.find((x) => !meta(x.step.id).paired && need(x) <= cap + 1e-9) ?? (cap === DAY_CAP_HOURS ? cand.find((x) => !meta(x.step.id).paired) : undefined);
      if (!pick) break;
      for (const x of [pick, mate(pick)].filter((v): v is Item => !!v)) {
        placed.set(key(x), days.length); day.items.push(x); day.low += x.low; day.high += x.high; cap -= x.high;
        if (x.step.id === "fset" && [...placed.keys()].filter((k) => k.startsWith("fset#")).length === fsetN) lastPost = d;
      }
    }
    if (day.items.length) days.push(day);
    d = add(d, 1);
  }

  const weekends: Weekend[] = [];
  days.forEach((dy, i) => {
    const dd = D(dy.date), sat = iso(dd.getDay() === 6 ? dd : add(dd, -1));
    let w = weekends.find((x) => x.sat === sat); if (!w) { w = { sat, days: [] }; weekends.push(w); }
    w.days.push(i);
  });
  const fills: Record<number, string> = {};
  const fillId = st.has("sfill") ? "sfill" : "gamend";
  for (let i = 0; i < (st.get(fillId)?.repeat ?? 0); i++) { const k = placed.get(`${fillId}#${i}`); if (k != null) fills[i] = days[k].date; }
  const digIdx = steps.filter((s) => s.dig).flatMap((s) => [...Array(s.repeat).keys()].map((i) => placed.get(`${s.id}#${i}`) ?? -1)).filter((v) => v >= 0);
  const hours = inst.reduce((a, x) => ({ low: a.low + x.step.hours.low, high: a.high + x.step.hours.high }), { low: 0, high: 0 });
  return {
    crew, days, weekends, fills,
    lastDig: digIdx.length ? days[Math.max(...digIdx)].date : null,
    lastPost: lastPost ? iso(lastPost) : null,
    cureEndsAfter: lastPost ? iso(add(lastPost, cureDays)) : null,
    endDate: days.length ? days[days.length - 1].date : opts.start,
    hours,
  };
}
