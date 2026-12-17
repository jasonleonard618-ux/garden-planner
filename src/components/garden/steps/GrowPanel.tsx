"use client";

import { Checklist, Problems, ThisWeek, Timeline, type ToolView } from "../../GrowTools";
import { useGarden } from "../context";
import { TOOL_LABEL } from "../constants";
import { Harvest } from "../../HarvestTab";
import { LowSun } from "../../LowSun";
import { FULL_SUN_HRS } from "@/data/lowsun";
import { GrowHandoff } from "./GrowHandoff";

/** Grow step: seed-to-harvest timeline, problems and season checklist for the picked crops. */
export function GrowPanel() {
  const { have, growTab, setGrowTab, picks, frost, siteState, go, garden, fitOf, bestSun } = useGarden();
  const lowSun = bestSun != null && bestSun < FULL_SUN_HRS;   // M16: the low-sun path shows only when no bed spot reaches 6 hours
  return (
    <>
      <p className="lede">{have ? "These tools follow your crops and frost dates through the season." : "Your plan doesn't stop at the build. These tools follow your crops and frost dates through the season."}</p>
      <GrowHandoff />
      {have && <div className="notice"><p><b>Season planner, free for your first year.</b> Save your plan and next year we&apos;ll suggest a new rotated layout from what you grew this year.</p></div>}
      <div className="tabs grow-tabs" role="tablist" aria-label="Grow tools">
        {(Object.keys(TOOL_LABEL) as ToolView[]).filter((k) => k !== "lowsun" || lowSun || growTab === "lowsun").map((k) => (
          <button key={k} role="tab" aria-selected={growTab === k} className={growTab === k ? "tab on" : "tab"} onClick={() => setGrowTab(k)}>{TOOL_LABEL[k]}</button>
        ))}
      </div>
      {growTab === "week" && <ThisWeek picks={picks} frost={frost} state={siteState} onPick={() => go(garden ? 4 : 0)} />}
      {growTab === "timeline" && <Timeline picks={picks} frost={frost} state={siteState} onPick={() => go(garden ? 4 : 0)} fitOf={fitOf} />}
      {growTab === "harvest" && <Harvest />}
      {growTab === "problems" && <Problems />}
      {growTab === "checklist" && <Checklist frost={frost} />}
      {growTab === "lowsun" && <LowSun />}
    </>
  );
}
