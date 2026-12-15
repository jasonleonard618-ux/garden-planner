"use client";

import { useState } from "react";
import { BuildStudio } from "../BuildStudio";
import { YourProject } from "./YourProject";
import { useProject } from "./useProject";
import { headline, lede } from "./words";
import { useGarden } from "../garden/context";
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
  const { area, fit, garden, buildC, setBuildC, setSheets, gardenSite, go, steps, pos } = useGarden();
  const [section, setSection] = useState<SectionId>("project");
  const [shelf, setShelf] = useState<ShelfId | null>(null);
  const [legacy, setLegacy] = useState(false);
  const proj = useProject();
  if (!(area && fit) || !proj) return null;
  const w = section === "project" ? { title: headline(buildC, fit.beds.length), lede: lede(buildC) } : WORDS[section];
  const nav = [
    { label: "Site", onClick: () => go(0) },
    { label: "Grow", onClick: () => go(7) },
    { label: "Build", onClick: () => {}, current: true },
    { label: "My gardens", onClick: () => go(8) },
  ];
  return (
    <div className="m8" role="dialog" aria-label="Build">
      <HortaraHeader nav={nav} stepNo={pos + 1} stepName="Build" stepCount={steps.length} onHome={() => go(0)} />
      <BuildShell section={section} shelf={shelf} onSection={setSection} onShelf={(s) => { setShelf(s); if (s === "sheets") setSheets(true); }} title={shelf ? SECTIONS.find((x) => x.id === section)!.label : w.title} lede={w.lede}>
        {section === "project" && !shelf ? (
          legacy ? (
            <>
              <button className="m8-link" onClick={() => setLegacy(false)}>Back to your project</button>
              <BuildStudio site={gardenSite} garden={area} trimmed={area !== garden} beds={fit.beds} choices={buildC} setChoices={setBuildC} onOpen={() => setSheets(true)} />
            </>
          ) : (
            <YourProject p={proj} onChange={() => setLegacy(true)} onNext={<button className="m8-act" style={{ marginTop: 24 }} onClick={() => setSection("ready")}>Go to Get ready</button>} />
          )
        ) : <p className="num">Stage in progress.</p>}
        <div className="m8-foot">
          <button className="m8-quiet" onClick={() => go(5)}>Back to Layout</button>
          <button className="m8-act" onClick={() => go(7)}>Go to Grow</button>
        </div>
      </BuildShell>
    </div>
  );
}
