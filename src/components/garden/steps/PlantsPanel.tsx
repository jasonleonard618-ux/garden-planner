"use client";

import { useState } from "react";
import { fmt } from "@/lib/geo";
import type { SiteData } from "@/lib/types";
import { guideFor, type RegionGuide } from "@/data/regions";
import { CROPS, KIND_LABEL, PAIRINGS, plantsPerSquare, SOURCES, SUN_PRACTICAL, type Crop, type Kind } from "@/data/crops";
import { squareKey, type BedCapacity, type Half, type Placements, type Plan } from "@/lib/layout";
import { cropVerdict } from "@/lib/sunfit";
import type { PickFit } from "@/model/plants";
import { LocalNotes } from "../../GrowTools";
import { useGarden } from "../context";
import { Stat, Why } from "../ui";

/** Step 5 (both roads): choose crops, each checked against the sunniest bed and the frost dates. */
export function PlantsPanel() {
  const { setGrowTab, go, picks, setPicks, frost, kindFilter, setKindFilter, plantSuns, siteState, fits, plan, capacity, placements, placeCrop, have, fit } = useGarden();
  const place: Placing = { plan, placements, placeCrop, ends: have ? ["north", "south"] : fit?.ends ?? ["north", "south"] };
  return (
      <PlantsStep onTimeline={() => { setGrowTab("timeline"); go(7); }} picks={picks} setPicks={setPicks} frost={frost} kind={kindFilter} setKind={setKindFilter} bedSuns={plantSuns} state={siteState} fits={fits} place={place} capacity={capacity} />
  );
}

// ---------- step 5: plants ----------

type Placing = { plan: Plan; placements: Placements; placeCrop: (bed: number, half: Half, crop: string | null | undefined) => void; ends: [string, string] };
type Capacity = { beds: BedCapacity[]; full: number; withRoom: number; plants: number };

function PlantsStep({ onTimeline, picks, setPicks, frost, kind, setKind, bedSuns, state, fits, place, capacity }: {
  onTimeline: () => void; picks: string[]; setPicks: (p: string[]) => void; frost: SiteData["frost"] | null;
  kind: Kind | "all"; setKind: (k: Kind | "all") => void; bedSuns: (number | null)[] | null; state: string | null;
  fits: Map<string, PickFit>; place: Placing; capacity: Capacity;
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
      <p className="lede">Each crop is checked against the sun in the bed it lands in{frost ? " and your frost dates" : ""}. Until you add it, we check your sunniest bed. Tap a crop for the details.</p>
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
          const on = picks.includes(c.id);
          const v = cropVerdict(c, fits.get(c.id), frost?.frostFreeDays ?? null);
          const bedsOk = bedSuns ? bedSuns.filter((h) => (h ?? 0) >= c.sun).length : null;
          return (
            <li key={c.id} className={on ? "on" : ""}>
              <div className="crop-row">
                <button className="crop-name" onClick={() => setOpen(open === c.id ? null : c.id)} aria-expanded={open === c.id}>
                  <strong>{c.name}</strong>
                  <span className={`fit fit-${v.verdict}`}>{v.verdict === "works" ? "✓ " : v.verdict === "doesnt-fit" ? "! " : ""}{v.label}</span>
                </button>
                <button className={on ? "btn add on" : "btn add"} onClick={() => toggle(c.id)} aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${c.name}`}>{on ? "Added" : "Add"}</button>
              </div>
              <p className="crop-sun small"><span className="mono">{v.sunLine}</span>
                {[...v.reasons, ...v.notes].map((t) => <span key={t} className="note-chip">{t}</span>)}</p>
              {on && <Placement c={c} place={place} />}
              {open === c.id && <CropFacts c={c} bedsOk={bedsOk} beds={bedSuns?.length ?? 0} frost={frost} guide={guide} />}
            </li>
          );
        })}
      </ul>
      {picks.length > 0 && capacity.beds.length > 0 && <BedTable capacity={capacity} />}
      <p className="muted small">{picks.length ? <>{picks.length} crop{picks.length > 1 ? "s" : ""} picked. <button className="link" onClick={onTimeline}>See when to start each one</button> in Grow tools.</> : "Pick a few crops, then see them laid out in your beds."}</p>
    </>
  );
}

const nameOf = (c: Crop) => c.name.split(" /")[0].replace(" (flower)", "");

/** M12 manual placement: where a picked crop goes, at Extension spacing. "Let the planner choose" undoes it. */
function Placement({ c, place }: { c: Crop; place: Placing }) {
  const sqs = place.plan.beds.flatMap((b) => [b.north, b.south]);
  const mine = sqs.filter((s) => s.crop?.id === c.id);
  const manual = mine.find((s) => s.manual);
  const endOf = (h: Half) => (h === "north" ? place.ends[0] : place.ends[1]);
  if (!sqs.length) return null;
  const value = manual ? squareKey(manual.bed, manual.half) : "auto";
  const beds = [...new Set(mine.map((s) => s.bed))];
  return (
    <p className="crop-place small">
      <span className="mono">{mine.length ? `${mine.reduce((t, s) => t + s.plants, 0)} plants · ${c.spacing[0]}${c.spacing[1] !== c.spacing[0] ? ` × ${c.spacing[1]}` : ""} in apart · bed${beds.length > 1 ? "s" : ""} ${beds.join(", ")}` : "Not placed yet: no room left"}</span>
      <details className="move">
        <summary>{manual ? "Placed by you" : "Move"}</summary>
        <label>
        <span className="sr-only">Where {nameOf(c).toLowerCase()} goes</span>
        <select value={value} onChange={(e) => {
          const k = e.target.value;
          if (k === "auto") { if (manual) place.placeCrop(manual.bed, manual.half, undefined); return; }
          const [bed, half] = k.split("-");
          place.placeCrop(+bed, half as Half, c.id);
        }}>
          <option value="auto">{manual ? "Let the planner choose" : "Planner's pick"}</option>
          {sqs.map((s) => {
            const k = squareKey(s.bed, s.half);
            const other = s.crop && s.crop.id !== c.id ? ` (now ${nameOf(s.crop).toLowerCase()})` : "";
            return <option key={k} value={k}>Bed {s.bed}, {endOf(s.half)} half{s.sun != null ? ` · ${fmt(s.sun, 1)} hrs` : ""}{other}</option>;
          })}
        </select>
        </label>
      </details>
    </p>
  );
}

/** M12 per-bed capacity (Q8): what each bed holds and what room is left, from the bed layout and catalog spacing. */
function BedTable({ capacity }: { capacity: Capacity }) {
  return (
    <section className="bedtable" aria-label="Your beds">
      <h2 className="small">Your {capacity.beds.length} beds <span className="mono muted">{capacity.full} full · {capacity.withRoom} with room</span></h2>
      <table className="small">
        <thead><tr><th>Bed</th><th>Planted</th><th className="num">Hrs</th></tr></thead>
        <tbody>
          {capacity.beds.map((b) => (
            <tr key={b.n}>
              <td className="mono">{b.n}</td>
              <td>{b.crops.length ? b.crops.map(nameOf).join(", ") : <span className="muted">Open</span>}
                {b.room.filter((r) => r.crop).map((r) => <b key={r.half} className="room">Room for {r.more} more {nameOf(r.crop!).toLowerCase()}</b>)}</td>
              <td className="mono num">{b.sun == null ? "–" : fmt(b.sun, 1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="source">{capacity.plants} plants in all, from the bed layout and catalog spacing.</p>
    </section>
  );
}

function CropFacts({ c, bedsOk, beds, frost, guide }: { c: Crop; bedsOk: number | null; beds: number; frost: SiteData["frost"] | null; guide: RegionGuide | null }) {
  const pair = PAIRINGS.find((p) => p.a === c.id || p.b === c.id);
  const partner = pair && CROPS.find((x) => x.id === (pair.a === c.id ? pair.b : pair.a));
  return (
    <div className="facts">
      <p><b>Sun:</b> {c.sun === 6 ? "6+ hours" : c.id === "radish" ? "4 to 6 hours (part shade is OK)" : c.sun === 4 ? "about 4+ hours (part shade is OK)" : "3 to 4 hours is enough"}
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
