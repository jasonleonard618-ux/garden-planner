"use client";

import { useMemo, useState } from "react";
import { matOf } from "@/lib/buildOptions";
import { useGarden } from "../garden/context";
import { dateLong, dateShort } from "./words";
import { weekendDates, weekendPlans, type Group } from "./buildIt";
import type { Project } from "./useProject";

const hrs = (lo: number, hi: number) => { const f = (n: number) => (Math.round(n * 2) / 2).toString(); return f(lo) === f(hi) ? `${f(hi)} h` : `${f(lo)}–${f(hi)} h`; };
const wd = (iso: string) => dateShort(iso).split(" ")[0];

/** Build part 03 (frames F14 to F16, P3): the weekends the scheduler packed, the steps for each day, and the picture of the step. */
export function BuildIt({ p }: { p: Project }) {
  const { buildC, setBuildC } = useGarden();
  const plans = useMemo(() => weekendPlans(p.sched, p.steps, p.b.takeoff.beds?.length ?? 0), [p.sched, p.steps, p.b.takeoff]);
  const [sel, setSel] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const mat = matOf(buildC.mat);
  const ticks = new Set(buildC.ticks ?? []);
  const tick = (k: string) => { const n = new Set(ticks); if (n.has(k)) n.delete(k); else n.add(k); setBuildC({ ...buildC, ticks: [...n] }); };
  if (!plans.length) return <p className="num">Nothing to build yet. Pick a bed or fence level on Your project.</p>;
  const w = plans[Math.min(sel, plans.length - 1)];
  const all = w.days.flatMap((d) => d.groups);
  const cur = all.find((g) => g.key === pick) ?? all.find((g) => imageFor(g, buildC.fence, buildC.bed, mat)) ?? all[0];
  const total = p.sched.weekends.length;
  const cureAfter = p.sched.cureEndsAfter;
  const cover = p.steps.find((s) => s.id === "ccover");
  const coverDay = cover ? p.sched.days.find((d) => d.items.some((i) => i.step.id === "ccover")) : null;
  const firstFill = Object.values(p.sched.fills).sort()[0];
  const img = imageFor(cur, buildC.fence, buildC.bed, mat);
  const partsKey = ["Bed frames"].includes(cur.step.phase) ? "beds" : ["Posts in concrete", "Fence frame", "Fence", "Gate"].includes(cur.step.phase) ? "fence" : null;
  const parts = partsKey ? (p.b.groups.find((g) => g.key === partsKey)?.lines ?? []).slice(0, 4) : [];

  const row = (g: Group) => {
    const done = ticks.has(g.key);
    return (
      <li key={g.key} className={`m8-task${done ? " done" : ""}${cur.key === g.key ? " on" : ""}`}>
        <button className="m8-box" role="checkbox" aria-checked={done} aria-label={g.step.title} onClick={() => tick(g.key)}>{done && <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}</button>
        <div>
          <h3><button className="m8-stepbtn" onClick={() => setPick(g.key)}><span className="num">{String(g.no).padStart(2, "0")}</span> {g.step.title}</button></h3>
          {g.label && <div className="num small">{g.label}</div>}
          <p>{g.step.text}</p>
          {g.step.needsCureHours ? <p className="m8-note">Posts need {g.step.needsCureHours} hours to set first, so this waits for the day after they go in.</p> : null}
          {g.step.source && <div className="num small">{g.step.source}</div>}
        </div>
        <div className="num due">{hrs(g.low, g.high)}{!g.step.estimated && <div className="small">Proposed</div>}</div>
      </li>
    );
  };

  return (
    <div className="m8-buildit">
      <nav aria-label="Weekends" className="m8-wk">
        <div className="m8-ready-h"><span>{total} weekend{total === 1 ? "" : "s"}, {p.crew} {p.crew === 1 ? "person" : "people"}</span><span>{p.sched.days.length} days</span></div>
        <ul>
          {plans.map((x, i) => (
            <li key={x.sat}>
              <button className={i === sel ? "on" : ""} aria-current={i === sel} onClick={() => { setSel(i); setPick(null); }}>
                <span className="num">Weekend {x.n}</span><span className="num small">{weekendDates(x)}</span>
                <span className="blurb">{x.blurb}</span>
              </button>
            </li>
          ))}
        </ul>
        {cureAfter && <p className="m8-note">After the last post goes in on {dateLong(cureAfter)}, the concrete (Quikrete 80 lb mix) needs 24 hours before it takes load. Nothing on the fence starts until the next day.</p>}
        <p className="m8-note">Packed at the high estimate, beds in planting order. At the low estimate this is {p.sched.lowWeekends} weekends, done {dateLong(p.sched.lowEndDate)}.</p>
        {cover && coverDay && firstFill && firstFill < coverDay.date && (
          <div className="m8-callout"><div className="num small">Our advice, Proposed</div>
            <p>The first bed is filled on {dateLong(firstFill)}, before the gate hangs on {dateLong(p.sched.endDate)}. The covers task is on {dateLong(coverDay.date)}. Covers are only needed until the gate is hung.</p>
            <button className="m8-link" onClick={() => { const i = plans.findIndex((x) => x.days.some((d) => d.date === coverDay.date)); if (i >= 0) { setSel(i); setPick(null); } }}>Show the covers task</button>
          </div>)}
      </nav>
      <section aria-label={`Weekend ${w.n}`}>
        <h2 className="m8-wkh">Weekend {w.n}: {w.days.length === 1 ? wd(w.days[0].date) + " " + dateShort(w.days[0].date).split(" ").slice(1).join(" ") : `${dateShort(w.days[0].date)} and ${dateShort(w.days[1].date)}`}</h2>
        <p className="num small">{hrs(w.low, w.high)} of work</p>
        <p className="m8-wkblurb">{w.blurb}</p>
        {w.days.map((d) => (
          <div key={d.date}>
            <div className="m8-ready-h"><span>{dateLong(d.date)}</span><span>{hrs(d.low, d.high)}</span></div>
            <ul className="m8-tasks">{d.groups.map(row)}</ul>
          </div>
        ))}
        <div className="m8-foot">
          <button className="m8-quiet" disabled={sel === 0} onClick={() => { setSel(sel - 1); setPick(null); }}>Weekend {Math.max(1, w.n - 1)}</button>
          {sel < plans.length - 1 && <button className="m8-act" onClick={() => { setSel(sel + 1); setPick(null); }}>Weekend {w.n + 1}</button>}
        </div>
      </section>
      <aside aria-label="Step drawing" className="m8-stepfig">
        <div className="num small">Step {String(cur.no).padStart(2, "0")}: {cur.step.title}</div>
        {img ? <img src={img.src} alt={img.alt} /> : <p className="num small">No drawing for this step. It is described in the text.</p>}
        {img && <div className="num small">{img.cap}</div>}
        {img && parts.length > 0 && (
          <ul className="m8-parts" aria-label="Parts in this drawing">
            {parts.map((l) => <li key={l.item}><b>{l.item}</b><span className="num small">{l.qty} {l.unit}{l.placeholder ? ", Proposed price" : ""}</span></li>)}
          </ul>
        )}
      </aside>
    </div>
  );
}

function imageFor(g: Group, fence: string, bed: string, mat = "cedar"): { src: string; alt: string; cap: string } | null {
  const bedPhase = ["Bed frames"].includes(g.step.phase);
  const fencePhase = ["Posts in concrete", "Fence frame", "Fence", "Gate"].includes(g.step.phase);
  if (bedPhase && mat === "tank") return { src: "/drawings/bed-tank.svg", alt: "Stock tank bed, plan and section", cap: "Sheet B-104 (plan and section; no exploded view for tanks yet)" };
  if (bedPhase) return { src: `/build/bed-${bed}-b901.svg`, alt: `Exploded view of a ${bed} bed`, cap: "Sheet B-901" };
  if (fencePhase && fence !== "none") return { src: `/build/fence-${fence}-f901.svg`, alt: `Exploded view of the ${fence} fence`, cap: "Sheet F-901" };
  return null;
}
