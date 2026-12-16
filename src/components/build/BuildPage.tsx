"use client";

import { useState } from "react";
import { YourProject } from "./YourProject";
import { GetReady } from "./GetReady";
import { BuildIt } from "./BuildIt";
import { Finish } from "./Finish";
import { useProject } from "./useProject";
import { dateLong, FENCE_FT, headline, lede, readyWords } from "./words";
import { useGarden } from "../garden/context";
import { barOf } from "../garden/constants";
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
  const w = section === "project" ? { title: headline(buildC, fit.beds.length), lede: lede(buildC) } : section === "ready" ? readyWords(proj.hired.includes("fence"), townCheck, dateLong(proj.start)) : WORDS[section];
  const nav = [
    { label: "Site", onClick: () => go(0) },
    { label: "Grow", onClick: () => go(7) },
    { label: "Build", onClick: () => {}, current: true },
    { label: "My gardens", onClick: () => go(8) },
  ];
  return (
    <div className="m8" role="dialog" aria-label="Build">
      <HortaraHeader nav={nav} stepNo={barOf(steps).findIndex((g) => g.ids.includes(6)) + 1} stepName="Build" stepCount={barOf(steps).length} onHome={() => go(0)} />
      <BuildShell section={section} shelf={shelf} onSection={setSection} onShelf={(s) => { setShelf(s); if (s === "sheets") setSheets(true); }} title={shelf ? SECTIONS.find((x) => x.id === section)!.label : w.title} lede={w.lede}>
        {errors.length > 0 && (
          <div className="m8-callout" role="alert" style={{ marginBottom: 24 }}>
            <div className="num small">{errors.length === 1 ? "One problem" : `${errors.length} problems`} with this layout</div>
            <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>{errors.map((e) => <li key={e.code + e.message}>{e.message}</li>)}</ul>
            <p>Nothing you entered is lost. Fix it on Layout and the drawings and bid form come back. The steps and shopping list stay open meanwhile.</p>
            <button className="m8-link" onClick={() => go(5)}>Go to Layout</button>
          </div>
        )}
        {section === "project" && !shelf ? (
          <YourProject p={proj} goLayout={() => go(5)} onNext={<button className="m8-act" style={{ marginTop: 24 }} onClick={() => setSection("ready")}>Go to Get ready</button>} />
        ) : section === "ready" && !shelf ? (
          <GetReady p={proj} onShelf={(s) => { setShelf(s); if (s === "sheets") setSheets(true); }} onNext={() => setSection("build")} />
        ) : section === "build" && !shelf ? (
          <BuildIt p={proj} />
        ) : section === "finish" && !shelf ? (
          <Finish p={proj} onGrow={() => go(7)} onSheets={() => setSheets(true)} onBack={() => setSection("build")} />
        ) : <p className="num">Stage in progress.</p>}
        {section !== "project" && section !== "ready" && section !== "finish" && <div className="m8-foot">
          <button className="m8-quiet" onClick={() => go(5)}>Back to Layout</button>
          <button className="m8-act" onClick={() => go(7)}>Go to Grow</button>
        </div>}
      </BuildShell>
    </div>
  );
}
