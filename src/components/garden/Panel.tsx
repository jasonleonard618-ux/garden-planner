"use client";

import { readSiteFile } from "@/lib/storage";
import { Checklist, Problems, ThisWeek, Timeline } from "../GrowTools";
import { BeesPanel } from "../BeesPanel";
import "../../styles/m8-planner.css";
import { Harvest } from "../HarvestTab";
import { useGarden } from "./context";
import { LABEL, TOOL_LABEL, barOf } from "./constants";
import { LowSun } from "../LowSun";
import { AddressPanel } from "./steps/AddressPanel";
import { SunPanel } from "./steps/SunPanel";
import { GoalsPanel } from "./steps/GoalsPanel";
import { BedsPanel } from "./steps/BedsPanel";
import { PlantsPanel } from "./steps/PlantsPanel";
import { LayoutPanel } from "./steps/LayoutPanel";
import { BuildPanel } from "./steps/BuildPanel";
import { GrowPanel } from "./steps/GrowPanel";
import { SavePanel } from "./steps/SavePanel";
import { YourBedsPanel } from "./steps/YourBedsPanel";
import { LastYearPanel } from "./steps/LastYearPanel";

/** The side panel (bottom sheet on phones): Bees, a Grow tool, or the current step with Back and Next. */
export function Panel() {
  const {
    beesOpen, setBeesOpen, view, setView, step, collapsed, setCollapsed, panelRef, beeTab, setBeeTab, bees, setBees, picks, siteState, site,
    hiveSun, sunBusy, place, mode, setMode, flyToHive, setBeeSheet, area, fit, pos, frost, go, garden, fileInput, onOpen, setToast,
    steps, nextStep, road, nextOk, myBeds, fitOf } = useGarden();
  return (
    <aside className={`panel glass${beesOpen || view || step === 7 ? " wide" : ""}${collapsed ? " collapsed" : ""}`} ref={panelRef}>
      <button className="sheet-handle" aria-expanded={!collapsed} aria-label={collapsed ? "Show the panel" : "Hide the panel to see more map"} onClick={() => setCollapsed((c) => !c)}>
        <span aria-hidden /> {collapsed ? "Show" : "Hide"}
      </button>
      {beesOpen ? (
        <>
          <BeesPanel tab={beeTab} setTab={(t) => { setBeeTab(t); panelRef.current?.scrollTo({ top: 0 }); }} bees={bees} setBees={setBees} picks={picks} state={siteState}
            wind={site.state === "done" ? site.data.wind?.prevailing ?? null : null} sun={hiveSun} sunBusy={sunBusy} hasPlace={!!place}
            placing={mode === "hive"} onPlace={() => { setMode("hive"); flyToHive(); }} onCancelPlace={() => setMode("idle")} onSheet={() => setBeeSheet(true)} hasBuild={!!(area && fit)} />
          <div className="stepnav">
            <button className="btn ghost" onClick={() => { setBeesOpen(false); if (mode === "hive") setMode("idle"); }}>Back to step {pos + 1}: {LABEL[step]}</button>
            <span />
          </div>
        </>
      ) : view ? (
        <>
          <p className="eyebrow">Grow tools · {TOOL_LABEL[view]}</p>
          {view === "week" && <ThisWeek picks={picks} frost={frost} state={siteState} onPick={() => go(garden ? 4 : 0)} />}
          {view === "timeline" && <Timeline picks={picks} frost={frost} state={siteState} onPick={() => go(garden ? 4 : 0)} fitOf={fitOf} />}
          {view === "problems" && <Problems />}
          {view === "harvest" && <Harvest />}
          {view === "checklist" && <Checklist frost={frost} />}
          {view === "lowsun" && <LowSun />}
          <div className="stepnav">
            <button className="btn ghost" onClick={() => setView(null)}>Back to step {pos + 1}: {LABEL[step]}</button>
            <span />
          </div>
        </>
      ) : (<>
      <p className="eyebrow">Step {Math.max(0, barOf(steps).findIndex((g) => g.ids.includes(step))) + 1} of {barOf(steps).length}: {LABEL[step]}</p>

      {step === 0 && <AddressPanel />}

      {step === 1 && <SunPanel />}

      {step === 2 && <GoalsPanel />}
      {step === 3 && <BedsPanel />}
      {step === 9 && <YourBedsPanel />}
      {step === 10 && <LastYearPanel />}
      {step === 4 && <PlantsPanel />}
      {step === 5 && <LayoutPanel />}
      {step === 6 && <BuildPanel />}

      {step === 7 && <GrowPanel />}

      {step === 8 && <SavePanel />}

      <input ref={fileInput} type="file" accept="application/json,.json" hidden onChange={async (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        try { onOpen(await readSiteFile(f)); } catch (err) { setToast(String((err as Error).message)); }
        e.target.value = "";
      }} />

      <div className="stepnav">
        {pos > 0 ? <button className="btn ghost" onClick={() => go(steps[pos - 1])}>Back</button> : <span />}
        {nextStep != null && (step !== 0 || road) && (
          <button className="btn primary pill" onClick={() => go(nextStep)} disabled={!nextOk}>
            {step === 10 && !myBeds.some((b) => Object.keys(b.history).length) ? "Skip" : "Next"}: {LABEL[nextStep]}
          </button>
        )}
      </div>
      </>)}
    </aside>
  );
}
