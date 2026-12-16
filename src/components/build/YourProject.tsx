"use client";

import { Fragment, useState, type ReactNode } from "react";
import { ChangeDrawer, type DrawerKind } from "./ChangeDrawer";
import { PlanSvg } from "../BuildPlan";
import { useGarden } from "../garden/context";
import { CRITTER, FENCE_TIERS, MATTERS, type Tier, critterOf, mattersOf, withCritter, withMatters, type Critter, type Matters } from "@/lib/buildOptions";
import { priceOf, SCOPES } from "@/lib/gardenTakeoff";
import { HIRE } from "./optionStats";
import { critterNote, dateShort, MATTERS_NOTE, projectLines, usd2 } from "./words";
import type { Project } from "./useProject";

function Seg<T extends string>({ label, value, options, onPick }: { label: string; value: T | null; options: [T, string][]; onPick: (v: T) => void }) {
  return (
    <div className="m8-seg" role="radiogroup" aria-label={label}>
      {options.map(([v, l]) => <button key={v} role="radio" aria-checked={value === v} onClick={() => onPick(v)}>{l}</button>)}
    </div>
  );
}
const Est = () => <span className="m8-tag">Est.</span>;

const LINE_PIC: Record<string, string> = { beds: "beds", paths: "paths", water: "water", fence: "fence" };

/** Build part 01 (frames F02 to F05, P1): two questions, the cost, time and hours, one line per choice, one total. */
export function YourProject({ p, goLayout, onNext }: { p: Project; goLayout: () => void; onNext: ReactNode }) {
  const [drawer, setDrawer] = useState<DrawerKind | null>(null);
  const { buildC, setBuildC, goals, setGoals, fitAll, wantBeds, area, fit, gardenSite } = useGarden();
  const { b, sched, hours, crew, proposed } = p;
  const lines = projectLines(b, buildC);
  const nAll = fitAll?.beds.length ?? 0, four = Number.isFinite(wantBeds) && !!fit && !!fitAll && fit.beds.length < fitAll.beds.length;
  const delta = buildC.fence !== "none" && buildC.fence !== "excellent" && area && fit
    ? priceOf(gardenSite, area, fit.beds, { ...buildC, fence: "excellent" }, SCOPES.fence) - priceOf(gardenSite, area, fit.beds, buildC, SCOPES.fence) : 0;
  const total = p.buyUsd;
  const lowWk = sched.lowWeekends, wk = sched.weekends.length;
  return (
    <div className="m8-project">
      <section className={`m8-q${drawer ? " m8-dim" : ""}`} aria-label="Your answers" inert={!!drawer}>
        <h2>What matters most to you?</h2>
        <Seg<Matters> label="What matters most to you?" value={mattersOf(buildC)} options={(Object.keys(MATTERS) as Matters[]).map((k) => [k, MATTERS[k].label])} onPick={(m) => setBuildC(withMatters(buildC, m))} />
        <p className="m8-note">{MATTERS_NOTE[mattersOf(buildC)]}</p>
        <h2>What gets into gardens near you?</h2>
        <Seg<Critter> label="Critters, up to" value={["rabbits", "raccoons", "deer"].includes(critterOf(buildC)) ? critterOf(buildC) : null} options={(["rabbits", "raccoons", "deer"] as Critter[]).map((k) => [k, CRITTER[k].label])} onPick={(k) => setBuildC(withCritter(buildC, k))} />
        <Seg<Critter> label="Or not sure" value={["unsure", "none"].includes(critterOf(buildC)) ? critterOf(buildC) : null} options={(["unsure", "none"] as Critter[]).map((k) => [k, CRITTER[k].label])} onPick={(k) => setBuildC(withCritter(buildC, k))} />
        <p className="m8-note">{critterNote(buildC)}</p>
        {nAll > 4 && (
          <>
            <h2>Beds this spring</h2>
            <Seg<"all" | "four"> label="Beds this spring" value={four ? "four" : "all"} options={[["all", `All ${nAll} beds`], ["four", "Start with 4"]]}
              onPick={(v) => setGoals(v === "all" ? { ...goals, fill: true } : { ...goals, fill: false, beds: 4 })} />
            <p className="m8-note">Start with 4 builds the four sunniest beds now and keeps the other {Math.max(nAll - 4, 0)} planned for next year.</p>
          </>
        )}
      </section>

      {drawer && <ChangeDrawer kind={drawer} p={p} onClose={() => setDrawer(null)} goLayout={goLayout} />}
      {!drawer && <section className="m8-main" aria-label="Your project">
        <dl className="m8-stats">
          <div><dt className="num xl">{usd2(total)}</dt><dd>Estimated cost</dd></div>
          <div><dt className="num xl">{wk === lowWk ? wk : `About ${wk}`}</dt><dd>weekends for {crew} {crew === 1 ? "person" : "people"}{proposed ? ", Proposed" : ""}</dd></div>
          <div><dt className="num xl">{Math.round(hours.low)}–{Math.round(hours.high)}</dt><dd>hours of work, all of it</dd></div>
        </dl>
        <ul className="m8-lines">
          {lines.map((l) => (
            <Fragment key={l.key}>
            <li className="m8-line">
              <div className="m8-pic" aria-hidden style={LINE_PIC[l.key] && !(l.key === "fence" && l.title === "No fence") ? { backgroundImage: `url(/build/lines/${LINE_PIC[l.key]}.jpg)` } : undefined} />
              <div className="m8-line-body">
                <div className="m8-kick">{l.kicker}</div>
                <h3>{l.title}{p.hired.some((k) => HIRE[k].groups.includes(l.key === "water" ? "water" : l.key)) && <span className="m8-hired">Hired out</span>}</h3>
                <p>{l.text}</p>
                {l.detail && <div className="num small">{l.detail}</div>}
                {l.badge && <span className="m8-warnbadge">{l.badge}</span>}
              </div>
              <div className="m8-line-price"><span className="num">{usd2(l.price)}</span> <Est /><br />{l.key !== "covers" && <button className="m8-link" onClick={() => setDrawer(l.key as DrawerKind)}>Change</button>}</div>
            </li>
            {l.key === "fence" && delta > 0 && (
              <li className="m8-upgrade"><div><b>Upgrade: Excellent, with pergola</b><p>A 9 ft cedar fence with a beam overhead. Never picked for you. +{usd2(delta)} over {FENCE_TIERS[buildC.fence as Tier].name}.</p></div><button className="m8-link" onClick={() => setBuildC({ ...buildC, fence: "excellent" })}>Add</button></li>
            )}
            {l.key === "fence" && buildC.fence === "excellent" && (
              <li className="m8-upgrade"><div><p>Excellent is your upgrade over {FENCE_TIERS[CRITTER[critterOf(buildC)].fence === "none" ? "good" : (CRITTER[critterOf(buildC)].fence as Tier)].name}. It adds the pergola beam and about 42 to 50 hours on ladders.</p></div><button className="m8-link" onClick={() => setBuildC(withCritter(buildC, critterOf(buildC)))}>Remove the upgrade</button></li>
            )}
            </Fragment>
          ))}
        </ul>
        <div className="m8-who-row"><div><div className="m8-kick">Who builds it</div><b>{p.hired.length ? `A builder does: ${p.hired.map((k) => HIRE[k].label.toLowerCase()).join(", ")}` : "I build it all"}</b></div><button className="m8-link" onClick={() => setDrawer("who")}>Change</button></div>
        <div className="m8-total"><span>Estimated total, this spring</span><span className="num xl">{usd2(total)} <Est /></span></div>
        {p.hiredUsd > 0 && <p className="m8-note">Not in this total: {usd2(p.hiredUsd)} for the parts a builder does. They price it on the bid form.</p>}
        <p className="m8-note">Typical 2026 Connecticut prices. Replace any of them with your store’s price and it shows as Verified.</p>
        <p className="m8-note num">Last build day {dateShort(sched.endDate)}; {wk} {wk === 1 ? "weekend" : "weekends"}, {lowWk} at the low estimate (to {dateShort(sched.lowEndDate)}).</p>
        {onNext}
      </section>}

      {!drawer && <aside className="m8-side" aria-label="Your garden">
        <div className="m8-side-h"><h2>Your garden</h2><span className="num small">A-101</span></div>
        {area && fit && <PlanSvg garden={area} beds={fit.beds} fl={b.fence} kind="site" />}
      </aside>}
    </div>
  );
}
