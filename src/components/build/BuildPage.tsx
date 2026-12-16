"use client";

import { useState } from "react";
import { YourProject } from "./YourProject";
import { GetReady } from "./GetReady";
import { BuildIt } from "./BuildIt";
import { Finish } from "./Finish";
import { useProject } from "./useProject";
import { matOf } from "@/lib/buildOptions";
import { dateLong, FENCE_FT, headline, lede, readyWords } from "./words";
import { useGarden } from "../garden/context";
import { barOf } from "../garden/constants";
import { Shelf, SHELF_WORDS } from "./Shelf";
import { HortaraHeader } from "./HortaraHeader";
import { BuildShell, SECTIONS, type SectionId, type ShelfId } from "./BuildShell";
import "@fontsource/libre-caslon-text/400.css";
import "@fontsource/libre-franklin/400.css";
import "@fontsource/libre-franklin/500.css";
import "@fontsource/libre-franklin/600.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "../../styles/m8-build.css";

const WORDS: Record<SectionId, { title: string; lede: string }> = {
  project: { title: "Your project", lede: "We started you on a plan. Change any answer and every line follows." },
  ready: { title: "Get ready", lede: "Calls to make and things to gather before the first weekend." },
  build: { title: "Build it", lede: "One weekend at a time, in the order the parts need each other." },
  finish: { title: "Finish and plant", lede: "Close out the last items, then plant." },
};

/**
 * The Build step as the M8 Build frames lay it out (storyboard page "buildframes"): a full page over the planner with
 * four parts and a shelf. Part contents arrive stage by stage; until then Your project holds the earlier studio.
 */
export function BuildPage() {
  const { area, fit, buildC, setSheets, go, steps, pos } = useGarden();
  const [section, setSection] = useState<SectionId>("project");
  const [shelf, setShelf] = useState<ShelfId | null>(null);
  const proj = useProject();
  if (!(area && fit) || !proj) return null;
  const errors = proj.b.findings.filter((f) => f.severity === "error");
  const townCheck = buildC.fence !== "none" && FENCE_FT[buildC.fence] > 6;
  const w = section === "build" ? buildWords(proj, buildC.fence, matOf(buildC.mat)) : section === "project" ? { title: headline(buildC, fit.beds.length), lede: lede(buildC) } : section === "ready" ? readyWords(proj.hired.includes("fence"), townCheck, dateLong(proj.start)) : WORDS[section];
  const nav = [
    { label: "Site", onClick: () => go(0) },
    { label: "Grow", onClick: () => go(7) },
    { label: "Build", onClick: () => {}, current: true },
    { label: "My gardens", onClick: () => go(8) },
  ];
  return (
    <div className="m8" role="dialog" aria-label="Build">
      <HortaraHeader nav={nav} stepNo={barOf(steps).findIndex((g) => g.ids.includes(6)) + 1} stepName="Build" stepCount={barOf(steps).length} onHome={() => go(0)} />
      <BuildShell section={section} shelf={shelf} onSection={setSection} onShelf={(s) => { setShelf(s); if (s === "sheets") setSheets(true); }} title={shelf ? SHELF_WORDS[shelf].title : w.title} lede={shelf ? SHELF_WORDS[shelf].lede : w.lede}>
        {errors.length > 0 && (
          <div className="m8-callout" role="alert" style={{ marginBottom: 24 }}>
            <div className="num small">{errors.length === 1 ? "One problem" : `${errors.length} problems`} with this layout</div>
            <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>{errors.map((e) => <li key={e.code + e.message}>{e.message}</li>)}</ul>
            <p>Nothing you entered is lost. Fix it on Layout and the drawings and bid form come back. The steps and shopping list stay open meanwhile.</p>
            <button className="m8-link" onClick={() => go(5)}>Go to Layout</button>
          </div>
        )}
        {shelf ? (
          <Shelf which={shelf} p={proj} onSheets={() => setSheets(true)} />
        ) : section === "project" ? (
          <YourProject p={proj} goLayout={() => go(3)} onNext={<button className="m8-act" style={{ marginTop: 24 }} onClick={() => setSection("ready")}>Go to Get ready</button>} />
        ) : section === "ready" ? (
          <GetReady p={proj} onShelf={(s) => { setShelf(s); if (s === "sheets") setSheets(true); }} onNext={() => setSection("build")} />
        ) : section === "build" ? (
          <BuildIt p={proj} />
        ) : section === "finish" ? (
          <Finish p={proj} onGrow={() => go(7)} onSheets={() => setSheets(true)} onBack={() => setSection("build")} />
        ) : null}
        {!shelf && section !== "project" && section !== "ready" && section !== "finish" && <div className="m8-foot">
          <button className="m8-quiet" onClick={() => go(5)}>Back to Layout</button>
          <button className="m8-act" onClick={() => go(7)}>Go to Grow</button>
        </div>}
      </BuildShell>
    </div>
  );
}

const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
/** Build it headings (frames F14 to F16): the plain lines stay unless a Good fence or a tank bed changes the story. */
function buildWords(p: NonNullable<ReturnType<typeof useProject>>, fence: string, mat: string): { title: string; lede: string } {
  const base = WORDS.build;
  if (mat === "tank") return { title: "Stock tanks swap carpentry for blocks and a drill.", lede: "The bed weekends become pads, rails, drilling and filling." };
  if (fence === "good" && p.sched.weekends.length > 1) {
    const fenceDays = new Set(p.sched.days.map((d, k) => (d.items.some((i) => i.step.phase === "Fence" || i.step.phase === "Posts in concrete") ? k : -1)).filter((k) => k >= 0));
    if (fenceDays.size === 1) {
      const rest = p.sched.weekends.length - 1;
      return { title: `The fence goes up in a day. The beds take the next ${NUM[rest] ?? rest} weekend${rest === 1 ? "" : "s"}.`, lede: "A Good fence is steel posts and mesh, so there's no cure break except for the gate posts." };
    }
  }
  return base;
}
