"use client";

import { useState } from "react";
import { BANDS, BAND_SOURCES, E101_ACK, E101_LIMITS, E101_NOTICE_ID, ELECTRICIAN_LIST, HOUR_STEPS, electricalFacts, LIGHT_CROPS, OPEN_SUN_DLI, PPFD_STEPS, bandFor, dli, lightVerdict } from "@/data/lowsun";
import { roomFor } from "@/lib/sunnypatch";
import { CdSheet } from "./BuildPlan";
import { useGarden } from "./garden/context";

const ACK_PREFIX = `ack:${E101_NOTICE_ID}:`;

/** Low-sun path (M16, frames LS-00 to LS-05): shows in Grow when no bed spot reaches 6 hours of direct sun. */
export function LowSun() {
  const { bestSun, buildC, setBuildC, patches, garden, siteState } = useGarden();
  const elec = electricalFacts(siteState);
  const [band, setBand] = useState(() => Math.max(0, bandFor(bestSun)));
  const [p, setP] = useState(2), [h, setH] = useState(2), [c, setC] = useState(0);
  const [tick, setTick] = useState(false);
  const acked = (buildC.ticks ?? []).find((t) => t.startsWith(ACK_PREFIX));
  const best6 = patches?.find((x) => x.reaches6);
  const hrs = bestSun == null ? null : Math.round(bestSun * 10) / 10;
  const b = BANDS[band];
  const crop = LIGHT_CROPS[c];
  const d = dli(PPFD_STEPS[p], HOUR_STEPS[h]);
  const v = lightVerdict(d, crop);
  const confirm = () => setBuildC({ ...buildC, ticks: [...(buildC.ticks ?? []), `${ACK_PREFIX}${new Date().toISOString().slice(0, 10)}`] });
  const pct = (x: number) => `${Math.min(100, (x / 45) * 100)}%`;

  return (
    <section className="lowsun" aria-label="Low sun">
      <h3>Not much direct sun? Here is your path.</h3>
      {hrs != null && <p className="lede">Your sunniest bed spot gets <b>{hrs} hours</b> of direct sun. UConn calls 6 to 8 hours full sun, and most vegetables need at least 6. This does not stop the plan. Three steps, cheapest first.</p>}

      <h4>1. Grow what your hours allow (free)</h4>
      <div className="opt-grid" style={{ gridTemplateColumns: "repeat(2, 1fr)" }} role="radiogroup" aria-label="Hours of direct sun">
        {BANDS.map((x, i) => (
          <button key={x.key} role="radio" aria-checked={band === i} className={band === i ? "opt on" : "opt"} onClick={() => setBand(i)}>
            <span className="opt-b"><span className="opt-t"><b>{x.title}</b><span className="muted small">{x.sub}</span></span></span>
          </button>
        ))}
      </div>
      <p><b>{b.head}</b></p>
      <dl className="lowsun-groups">
        {b.groups.map((g) => (
          <div key={g.k}><dt className={g.tone === "no" ? "muted" : ""}>{g.k}</dt><dd>{g.v}</dd></div>
        ))}
      </dl>
      <p className="muted small"><b>{b.tipK}{b.tipK.endsWith("?") ? "" : "."}</b> {b.tip}</p>
      <p className="muted small">Sources: {BAND_SOURCES.join("; ")}.</p>

      <h4>2. Find a sunny patch (stock tank or pots)</h4>
      <p>We search the area around your garden for open spots with 6 hours of direct sun. Hard surfaces count: a stock tank or pots do not need lawn under them. Iowa State: grow fruiting crops in a container placed in full sun.</p>
      {!patches ? (
        <p className="muted small">{garden ? "The patch search runs once your sun study has finished. Give it a moment." : "The patch search needs your garden outline and sun study. Draw the outline on the Address step first."}</p>
      ) : patches.length === 0 ? (
        <p className="muted small">We found no open spot within about 130 ft of your garden with 5 or more hours. Look at your sun map for a spot we missed, such as a roof, a neighbour&apos;s yard you have permission to use, or a community garden.</p>
      ) : (
        <>
          <ul className="lowsun-patches">
            {patches.map((x) => {
              const room = roomFor(x.areaSqFt);
              return (
                <li key={x.id}>
                  <b>Patch {x.id}: {x.hours.toFixed(1)} hrs</b>, about {x.lFt} × {x.wFt} ft, {Math.round(x.metres * 3.28084)} ft {x.dir} of your garden.{" "}
                  {x.reaches6
                    ? room.tanks > 0 ? `Room for about ${room.tanks} stock tank${room.tanks > 1 ? "s" : ""} (2 × 8 ft), or ${room.pots} pots of 15 gal. Tomatoes and peppers can move here.` : `Room for about ${room.pots} pots of 15 gal.`
                    : "Short of 6 hours. Good for herbs, lettuce, peas and beans in pots."}
                </li>
              );
            })}
          </ul>
          {best6 && (
            <p><b>Your plan, split.</b> Shade beds at {hrs ?? "your"} hours: lettuce, kale, chard, spinach, peas, parsley, mint. Patch {best6.id} at {best6.hours.toFixed(1)} hours: fruiting crops such as tomatoes, peppers and basil in tanks or pots.</p>
          )}
          <p className="muted small">The patches are dashed outlines on the map. We do not know where your property lines are, so confirm each patch is on land you can use. Room for tanks and pots is our estimate, counting a foot of reach around each. Patch hours are for the season shown on your sun map.</p>
        </>
      )}
      <p><b>Stock tank.</b> Sheet B-104: 24 in of root depth, no carpentry, and it sits fine on paving. A full 2 × 8 tank is about a ton wet (our estimate, on B-104), so check a deck before placing one there.</p>
      <p><b>Containers.</b> 12 to 18 in of mix for tomatoes, peppers and squash; smaller pots for herbs and greens. A drip line (sheet D-101) keeps them from drying out. Source: UW-Madison XHT1278.</p>

      <h4>3. Add grow lights as a boost (sheet E-101)</h4>
      <p>Plants count light per day: brightness times hours. Full sun is about 2,000 µmol/m²/s; a typical LED over a bed gives 100 to 250. Move the settings to see what lights add against what a crop needs.</p>
      <div className="lowsun-calc">
        <fieldset><legend>Light at the leaves (µmol/m²/s)</legend>
          {PPFD_STEPS.map((x, i) => <button key={x} className={p === i ? "tab on" : "tab"} aria-pressed={p === i} onClick={() => setP(i)}>{x}</button>)}</fieldset>
        <fieldset><legend>Hours on, by timer</legend>
          {HOUR_STEPS.map((x, i) => <button key={x} className={h === i ? "tab on" : "tab"} aria-pressed={h === i} onClick={() => setH(i)}>{x} hrs</button>)}</fieldset>
        <fieldset><legend>Crop</legend>
          {LIGHT_CROPS.map((x, i) => <button key={x.name} className={c === i ? "tab on" : "tab"} aria-pressed={c === i} onClick={() => setC(i)}>{x.name}</button>)}</fieldset>
      </div>
      <div className="lowsun-bars" aria-label="Daily light, mol per square meter per day">
        <div className="muted small">Your lights add</div>
        <div className="ls-bar" style={{ width: "100%", height: 10, background: "rgba(0,0,0,.1)", margin: "4px 0" }}><span style={{ width: pct(d), background: "#2F5D3A", display: "block", height: 10 }} /></div>
        <b className="mono">{d.toFixed(1)} mol/m²/day</b>
        <div className="muted small">{crop.name} needs {crop.lo} to {crop.hi}. Open sun in a Virginia July: {OPEN_SUN_DLI.lo} to {OPEN_SUN_DLI.hi}.</div>
      </div>
      <p><b>{v.head}</b> {v.why}</p>
      <p className="muted small">DLI = light × hours × 3,600 ÷ 1,000,000. 200 for 16 hours = 11.5 (Virginia Tech worked example). The bed&apos;s own sun counts too, but the sun map gives hours of direct sun, not light per day, so we do not convert one to the other. Lowering lights raises the light at the leaves but makes it less even (our choice, not from a source). Sources: Virginia Tech SPES-720 (2025); Purdue HO-238.</p>

      <h4>Before any wiring: talk to a licensed electrician</h4>
      <p>Water, soil and electricity together can kill. Hortara draws the frame, not the wiring. Sheet E-101 shows where the outlet and cords go so you can plan the bed. Every circuit, outlet, fixture choice and connection must be designed, installed and checked by a licensed electrician under a permit, then inspected by your town. Don&apos;t plug outdoor lights into an indoor outlet or an indoor extension cord.</p>
      <p><b>Ask your electrician for</b></p>
      <ul>{ELECTRICIAN_LIST.map((x) => <li key={x}>{x}</li>)}</ul>
      <p><b>{elec.name}</b></p>
      <ul>{elec.lines.map((x) => <li key={x}>{x}</li>)}</ul>
      <p><b>What we don&apos;t do</b></p>
      <ul>{E101_LIMITS.map((x) => <li key={x}>{x}</li>)}</ul>
      <p className="muted small">Sources: Leviton on NEC 406.9; call811.com{elec.sources.length ? `; ${elec.sources.join("; ")}` : ""}. Our own wording where marked; this is not legal advice.</p>

      {acked ? (
        <>
          <p className="muted small">You confirmed this notice ({E101_NOTICE_ID}) on {acked.slice(ACK_PREFIX.length)}.</p>
          <CdSheet no="E-101" name="" index={[["E-101", "Grow-light frame"]]} />
        </>
      ) : (
        <div className="notice">
          <label><input type="checkbox" checked={tick} onChange={(e) => setTick(e.target.checked)} /> {E101_ACK}</label>
          <button className="btn" disabled={!tick} onClick={confirm}>Show sheet E-101</button>
          <p className="muted small">Notice {E101_NOTICE_ID}. Your confirmation is saved with your garden.</p>
        </div>
      )}
    </section>
  );
}
