"use client";

import { useGarden } from "../garden/context";
import { getReadyTasks, dueLabel } from "./getReady";
import { dateLong, dateShort } from "./words";
import type { Project } from "./useProject";
import type { ShelfId } from "./BuildShell";

const CREW = [1, 2, 3, 4] as const;
const NAMES: Record<string, string> = { "lettuce-leaf": "leaf lettuce", "lettuce-head": "head lettuce", arugula: "arugula", carrot: "carrots", "pole-bean": "pole beans", "bush-bean": "bush beans", cucumber: "cucumbers", tomato: "tomatoes", pepper: "peppers", basil: "basil", kale: "kale", thyme: "thyme", alyssum: "alyssum", marigold: "marigolds", strawberry: "strawberries" };

/** Build part 02 (frames F11 to F13, P2): what to do before the first build day, and the crew and day it all works back from. */
export function GetReady({ p, onShelf, onNext }: { p: Project; onShelf: (s: ShelfId) => void; onNext: () => void }) {
  const { buildC, setBuildC } = useGarden();
  const tasks = getReadyTasks(p);
  const ticks = new Set(buildC.ticks ?? []);
  const tick = (id: string) => { const n = new Set(ticks); if (n.has(id)) n.delete(id); else n.add(id); setBuildC({ ...buildC, ticks: [...n] }); };
  const wk = p.sched.weekends.length;
  const first = p.sched.days[0]?.date ?? p.start;
  const hiredFence = p.hired.includes("fence");
  const bidOnly = hiredFence && p.steps.length < 12;
  const late = p.late;
  const lateBeds = [...new Set(late.map((x) => x.bed))];
  return (
    <div className="m8-ready">
      <section aria-label="Before the first build day">
        <div className="m8-ready-h"><span>Before the first build day</span><span>Do it by</span></div>
        <ul className="m8-tasks">
          {tasks.map((t) => {
            const done = t.note === "Done" || ticks.has(t.id);
            return (
              <li key={t.id} className={`m8-task${done ? " done" : ""}`}>
                <button className="m8-box" role="checkbox" aria-checked={done} aria-label={t.title} disabled={t.note === "Done"} onClick={() => tick(t.id)}>{done && <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}</button>
                <div>
                  <h3>{t.flag && <span className="m8-flag" aria-label="Needs attention">!</span>}{t.title}</h3>
                  <p>{t.text}</p>
                  {t.town && (
                    <div className="m8-seg" role="radiogroup" aria-label="What the town said">
                      {([["allowed", "Allowed"], ["permit", "Needs a permit"], ["no", "Not allowed"]] as const).map(([v, l]) => <button key={v} role="radio" aria-checked={buildC.town === v} onClick={() => setBuildC({ ...buildC, town: buildC.town === v ? undefined : v })}>{l}</button>)}
                    </div>
                  )}
                  {buildC.town === "no" && t.town && <p className="m8-note">Pick a lower fence on Your project, then this list changes.</p>}
                  {t.action && <button className="m8-link" onClick={() => onShelf(t.action!.to === "shopping" ? "shopping" : "sheets")}>{t.action.label}</button>}
                  {t.source && <div className="num small">{t.source}</div>}
                </div>
                <div className="num due">{t.note ?? dueLabel(t.due)}</div>
              </li>
            );
          })}
        </ul>
        <div className="m8-foot"><span className="m8-note">Nothing is locked. You can start a step with a task still open; it warns you once.</span><button className="m8-act" onClick={onNext}>Go to Build it</button></div>
      </section>
      <aside aria-label="First build day and crew" className="m8-crew">
        <h2>First build day and crew</h2>
        <label className="m8-date"><span className="small">First build day</span>
          <input type="date" value={p.start} onChange={(e) => e.target.value && setBuildC({ ...buildC, start: e.target.value })} />
        </label>
        <div className="m8-seg-row"><div className="m8-seg" role="radiogroup" aria-label="Crew size">{CREW.map((n) => <button key={n} role="radio" aria-checked={p.crew === n} onClick={() => setBuildC({ ...buildC, crew: n })}>{n}</button>)}</div><span className="small">people</span></div>
        {bidOnly ? <p className="m8-note">Your part: about {wk} weekends. The fence happens on your builder’s dates.</p> : (
          <p className="m8-note"><b>{wk} weekends, {dateShort(first)} to {dateShort(p.sched.endDate)}.</b> At the low estimate, {p.sched.lowWeekends} weekends, to {dateShort(p.sched.lowEndDate)}.</p>
        )}
        <p className="m8-note">{hiredFence ? "Hours shown are yours only." : "Days are packed at the high estimate, so most finish early. Hours are hours of work for one person."}</p>
        {lateBeds.length === 0 && p.windows.some((w) => w.crops.some((c) => c.end)) ? (
          <div className="m8-callout ok"><b>Every bed fills inside its crops’ planting window.</b> <span className="m8-tag">Proposed</span>
            <p>The beds fill in planting order, from {dateLong(Object.values(p.sched.fills).sort()[0] ?? first)} to {dateLong(Object.values(p.sched.fills).sort().at(-1) ?? first)}. The last days are Proposed: Connecticut’s Extension gives start dates only, so they come from Cornell’s New York table, UConn’s strawberry sheet and our own reading.</p></div>
        ) : lateBeds.length > 0 ? (
          <div className="m8-callout warn"><b><span className="m8-flag">!</span>{lateBeds.length === 1 ? `Bed ${lateBeds[0]} fills` : `Beds ${lateBeds.join(" and ")} fill`} after {late.length === 1 ? "a crop’s" : "their crops’"} last planting day.</b> <span className="m8-tag">Proposed</span>
            <p>{late.slice(0, 3).map((x) => `Bed ${x.bed} fills ${dateLong(x.fill)}, and ${dateShort(x.end)} is the last day for ${NAMES[x.crop] ?? x.crop}.`).join(" ")} {p.crew < 4 ? "A second person fills every bed sooner, or start earlier." : "Start earlier."}</p>
            {p.crew < 4 && <button className="m8-link" onClick={() => setBuildC({ ...buildC, crew: Math.min(4, p.crew + 1) as 1 | 2 | 3 | 4 })}>Add a person</button>}</div>
        ) : null}
      </aside>
    </div>
  );
}
