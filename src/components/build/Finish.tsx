"use client";

import { useGarden } from "../garden/context";
import { dateLong } from "./words";
import type { Project } from "./useProject";

type Check = { id: string; title: string; text: string; src: string };

const ft = (inches: number) => { const f = Math.floor(inches / 12), i = Math.round(inches - f * 12); return i ? `${f} ft ${i} in` : `${f} ft`; };

/** The ten checks, in the order you'd walk the garden. Checks for parts you hired out or left off are dropped. */
export function finishChecks(p: Project): Check[] {
  const t = p.b.takeoff, n = t.beds?.length ?? 0, hasFence = !!p.b.file.fence && !p.hired.includes("fence");
  const hasGate = hasFence && !!t.gate;
  const drip = p.steps.some((s) => s.id === "wemit");
  const chips = p.steps.some((s) => s.id === "pchips");
  const hiredBeds = p.hired.includes("beds");
  const out: Check[] = [];
  if (!hiredBeds) out.push(
    { id: "level", title: "Beds level", text: `Along each side and across each end of ${n === 1 ? "the bed" : `all ${n} beds`}.`, src: "B-102 note 5" },
    { id: "square", title: "Beds square", text: "Diagonals equal for each bed.", src: "A-101" });
  if (hasFence) out.push(
    { id: "plumb", title: "Posts plumb, rails tight", text: "Push each bay; nothing moves.", src: "F-100, F-104" },
    { id: "critter", title: "Critter barrier closed", text: "Cloth to grade in every bay and on the gate, apron pinned, no gap under the gate.", src: "A2; F-104" });
  if (hasGate) {
    const path = t.gate ? Math.round(t.gate.clearIn + 6) : 0;
    out.push(
      { id: "swing", title: "Gate swings a full 90°", text: `A loaded wheelbarrow rolls through the ${ft(path)} path.`, src: "Your gate rule" },
      { id: "latch", title: "Latch catches from both sides", text: "Close it ten times, from inside and outside.", src: "F-501 hardware" });
  }
  if (drip) out.push({ id: "drip", title: "Drip test", text: "A wet spot at every emitter, no leaks, line ends flushed.", src: "Clemson HGIC" });
  if (!hiredBeds || p.steps.some((s) => s.id === "sfill" || s.id === "gamend")) out.push({ id: "soil", title: "Soil filled and settled", text: p.steps.some((s) => s.id === "tset") ? "After the first deep watering, top up to 3 in below the rim." : "After the first deep watering, top up to 1 in below the boards.", src: p.steps.some((s) => s.id === "tset") ? "B-104" : "B-201" });
  out.push({ id: "test", title: "Soil test sent", text: "A sample to the UConn Soil Nutrient Analysis Lab.", src: "B-201 note 4" });
  if (chips) out.push({ id: "paths", title: "Paths", text: `${t.path.surface === "gravel" ? "Gravel" : "Chips"} ${t.path.depthIn ?? 3} in deep on every path.`, src: "Takeoff" });
  return out;
}

/** Build part 04 (frames F18 and F19): walk the ten checks, then plant. Open checks carry on to My gardens and This week. */
export function Finish({ p, onGrow, onSheets, onBack }: { p: Project; onGrow: () => void; onSheets: () => void; onBack: () => void }) {
  const { buildC, setBuildC } = useGarden();
  const checks = finishChecks(p);
  const ticks = new Set(buildC.ticks ?? []);
  const key = (c: Check) => `chk-${c.id}`;
  const tick = (c: Check) => { const n = new Set(ticks); if (n.has(key(c))) n.delete(key(c)); else n.add(key(c)); setBuildC({ ...buildC, ticks: [...n] }); };
  const open = checks.filter((c) => !ticks.has(key(c)));
  const all = open.length === 0;
  const coverNote = p.steps.some((s) => s.id === "ccover");
  return (
    <div className="m8-finish">
      <h2 className="m8-wkh">{all ? "Walk it once more, then plant." : open.length === checks.length ? "Walk the garden once, then plant." : `${open.length === 1 ? "One thing is" : `${open.length} things are`} still open, and Grow can start anyway.`}</h2>
      <p className="m8-wkblurb">{all ? `${checks.length} checks passed. That is the build done.` : `${checks.length - open.length} of ${checks.length} checks passed.${open.length ? ` ${open.map((c) => `“${c.title}”`).join(" and ")} go on the open-items list.` : ""}`}</p>
      <div className="m8-ready-h"><span>{checks.length} checks, in the order you’d walk the garden</span><span /></div>
      <ul className="m8-tasks">
        {checks.map((c, i) => {
          const done = ticks.has(key(c));
          return (
            <li key={c.id} className={`m8-task${done ? " done" : ""}`}>
              <button className="m8-box" role="checkbox" aria-checked={done} aria-label={c.title} onClick={() => tick(c)}>{done && <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>}</button>
              <div>
                <h3><span className="num">{String(i + 1).padStart(2, "0")}</span> {c.title}</h3>
                <p>{c.text}</p>
                <div className="num small">{c.src}</div>
              </div>
              <div className="num due">{done ? "Passed" : ""}</div>
            </li>
          );
        })}
      </ul>
      <div className="m8-finish-end">
        <h3>{all ? "The gate is hung and every bed is planted." : `${open.length} open item${open.length === 1 ? "" : "s"}`}</h3>
        {all ? (
          <p>Grow keeps the planting dates for each bed. The build stays on My gardens with every sheet, list and check, in case you add beds next year.</p>
        ) : (
          <p>{open.map((c) => `“${c.title}”`).join(" and ")} stay on My gardens and in This week until you tick {open.length === 1 ? "it" : "them"}. You can plant now and fix {open.length === 1 ? "it" : "these"} after. Your garden saves as Built, with open items. Nothing in Grow waits on {open.length === 1 ? "it" : "them"}.</p>
        )}
        {coverNote && <p className="m8-note">The gate closes the fence, so the netting can come off the beds once it is hung ({dateLong(p.sched.endDate)} on this schedule).</p>}
        <div className="m8-foot">
          <button className="m8-quiet" onClick={all ? onSheets : onBack}>{all ? "Open the sheets" : "Back to Build it"}</button>
          <button className="m8-act" onClick={onGrow}>{all ? "Open Grow" : "Plant, keep the list"}</button>
        </div>
      </div>
    </div>
  );
}
