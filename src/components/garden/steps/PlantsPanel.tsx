"use client";

import { useState } from "react";
import { fmt } from "@/lib/geo";
import type { SiteData } from "@/lib/types";
import { guideFor, type RegionGuide } from "@/data/regions";
import { CROPS, cropFit, KIND_LABEL, PAIRINGS, plantsPerSquare, SOURCES, SUN_PRACTICAL, type Crop, type FitTag, type Kind } from "@/data/crops";
import { LocalNotes } from "../../GrowTools";
import { useGarden } from "../context";
import { Stat, Why } from "../ui";

/** Step 5 (both roads): choose crops, each checked against the sunniest bed and the frost dates. */
export function PlantsPanel() {
  const { setGrowTab, go, picks, setPicks, plantBest, frost, kindFilter, setKindFilter, plantSuns, siteState } = useGarden();
  return (
      <PlantsStep onTimeline={() => { setGrowTab("timeline"); go(7); }} picks={picks} setPicks={setPicks} bestSun={plantBest} frost={frost} kind={kindFilter} setKind={setKindFilter} bedSuns={plantSuns} state={siteState} />
  );
}

// ---------- step 5: plants ----------

const FIT_LABEL: Record<FitTag, string> = { fits: "Fits", "needs-sun": "Needs more sun", "season-short": "Season too short", fall: "Plant in fall", perennial: "Comes back yearly" };

function PlantsStep({ onTimeline, picks, setPicks, bestSun, frost, kind, setKind, bedSuns, state }: {
  onTimeline: () => void; picks: string[]; setPicks: (p: string[]) => void; bestSun: number | null; frost: SiteData["frost"] | null;
  kind: Kind | "all"; setKind: (k: Kind | "all") => void; bedSuns: (number | null)[] | null; state: string | null;
}) {
  const guide = guideFor(state);
  const [open, setOpen] = useState<string | null>(null);
  const kinds = Object.keys(KIND_LABEL) as Kind[];
  const list = CROPS.filter((c) => kind === "all" || c.kind === kind);
  const toggle = (id: string) => setPicks(picks.includes(id) ? picks.filter((x) => x !== id) : [...picks, id]);
  const fmtMD = (md: string) => new Date(`2021-${md.replace("/", "-")}T12:00:00`).toLocaleDateString(undefined, { month: "short", day: "numeric" });
  return (
    <>
      <h1 className="title">Choose what to grow</h1>
      <p className="lede">Each crop is checked against the sun on your sunniest bed{frost ? " and your frost dates" : ""}. Tap a crop for the details.</p>
      {frost ? (
        <div className="stats">
          <Stat label="Last spring frost" value={fmtMD(frost.lastSpring)} />
          <Stat label="First fall frost" value={fmtMD(frost.firstFall)} />
          <Stat label="Frost-free days" value={`${frost.frostFreeDays}`} />
        </div>
      ) : (
        <p className="warn">We couldn&apos;t find frost dates near you, so season length isn&apos;t checked.</p>
      )}
      {frost && <p className="source">{frost.source}. {frost.stationName}, {fmt(frost.distanceMiles, 0)} mi away. Half of years have a frost after the spring date or before the fall one.</p>}
      {guide && <p className="source">Varieties and pests to watch come from {guide.extension}.</p>}
      <div className="chips" role="group" aria-label="Filter by type">
        <button className={kind === "all" ? "chip on" : "chip"} aria-pressed={kind === "all"} onClick={() => setKind("all")}>All</button>
        {kinds.map((k) => <button key={k} className={kind === k ? "chip on" : "chip"} aria-pressed={kind === k} onClick={() => setKind(k)}>{KIND_LABEL[k]}</button>)}
      </div>
      <ul className="croplist">
        {list.map((c) => {
          const tag = cropFit(c, bestSun, frost?.frostFreeDays ?? null);
          const on = picks.includes(c.id);
          const bedsOk = bedSuns ? bedSuns.filter((h) => (h ?? 0) >= c.sun).length : null;
          return (
            <li key={c.id} className={on ? "on" : ""}>
              <div className="crop-row">
                <button className="crop-name" onClick={() => setOpen(open === c.id ? null : c.id)} aria-expanded={open === c.id}>
                  <strong>{c.name}</strong>
                  <span className={`fit fit-${tag}`}>{tag === "fits" ? "✓ " : tag === "needs-sun" || tag === "season-short" ? "! " : ""}{FIT_LABEL[tag]}</span>
                </button>
                <button className={on ? "btn add on" : "btn add"} onClick={() => toggle(c.id)} aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${c.name}`}>{on ? "Added" : "Add"}</button>
              </div>
              {open === c.id && <CropFacts c={c} bedsOk={bedsOk} beds={bedSuns?.length ?? 0} frost={frost} guide={guide} />}
            </li>
          );
        })}
      </ul>
      <p className="muted small">{picks.length ? <>{picks.length} crop{picks.length > 1 ? "s" : ""} picked. <button className="link" onClick={onTimeline}>See when to start each one</button> in Grow tools.</> : "Pick a few crops, then see them laid out in your beds."}</p>
    </>
  );
}

function CropFacts({ c, bedsOk, beds, frost, guide }: { c: Crop; bedsOk: number | null; beds: number; frost: SiteData["frost"] | null; guide: RegionGuide | null }) {
  const pair = PAIRINGS.find((p) => p.a === c.id || p.b === c.id);
  const partner = pair && CROPS.find((x) => x.id === (pair.a === c.id ? pair.b : pair.a));
  return (
    <div className="facts">
      <p><b>Sun:</b> {c.sun === 6 ? "6+ hours" : c.sun === 4 ? "about 4+ hours (part shade is OK)" : "3 to 4 hours is enough"}
        {bedsOk != null && beds > 0 && <> · fits {bedsOk} of your {beds} beds</>}
        {SUN_PRACTICAL.has(c.id) || c.sunSource === "practical" ? <span className="label-pc">practical choice</span> : <> <Why href={(c.sunSource === "ref" && c.ref ? SOURCES[c.ref] : SOURCES.isu).href} /></>}</p>
      <p><b>Spacing:</b> {c.spacing[0]} in{c.spacing[1] !== c.spacing[0] ? ` × ${c.spacing[1]} in` : " apart"} · about {plantsPerSquare(c)} per 4 × 4 ft square
        {c.spacingSource === "practical" ? <span className="label-pc">practical choice</span> : <> <Why href={(c.spacingSource === "ref" && c.ref ? SOURCES[c.ref] : c.spacingSource === "mu" ? SOURCES.mu : SOURCES.csu).href} /></>}</p>
      <p><b>Harvest:</b> {c.perennial ? c.firstHarvest ?? "the year after planting" : c.start === "fall" ? "next summer" : `about ${c.days} days ${c.start === "transplant" ? "after planting out" : "after sowing"}`}{c.firstHarvest ? <> <Why href={(c.ref ? SOURCES[c.ref] : SOURCES.mu).href} /></> : <span className="label-pc">packet guidance</span>}</p>
      <p><b>Goes in:</b> {c.warm ? `after your last frost${frost ? ` (${frost.lastSpring})` : ""}; it can't take frost` : c.start === "fall" ? "in fall" : "early, as a cool-season crop"}{c.start === "transplant" ? ", as plants" : c.start === "sets" ? ", from sets" : c.start === "seed" ? ", sown as seed" : ""}.</p>
      {c.note && <p>{c.note}</p>}
      {pair && partner && <p className="pair"><b>Pairs with {partner.name.toLowerCase()}:</b> {pair.claim} <a className="why" href={pair.source.href} target="_blank" rel="noreferrer">Why?</a></p>}
      <LocalNotes g={guide} id={c.id} />
    </div>
  );
}
