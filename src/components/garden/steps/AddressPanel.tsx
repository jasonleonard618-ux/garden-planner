"use client";

import { fmt, uid } from "@/lib/geo";
import { deleteSite, listSites } from "@/lib/storage";
import { stoppedAt } from "@/lib/gardenFile";
import { RoadQuestion } from "../../HaveSteps";
import { AddressSearch } from "../AddressSearch";
import { useGarden } from "../context";
import { LABEL } from "../constants";
import { ShapePicker, Stat } from "../ui";

/** Step 1 (both roads): find the yard, pick a road, outline the garden, or reopen a saved plan. */
export function AddressPanel() {
  const { place, road, have, initialQuery, setProfileId, setRoad, setMyBeds, choosePlace, mode, setMode, garden, pickRoad, toBeds, shape, setShape, draftRef, square, setSquare, measured, editing, setEditing, setGarden, setTerrain, saved, setSaved, onOpen, fileInput } = useGarden();
  return (
    <>
      <h1 className="title">{!place ? "Find your yard" : road === "new" ? "Outline your garden" : have ? "Your yard is found" : "Found it"}</h1>
      <p className="lede">
        {place
          ? road === "new" ? "Trace the area you want to plant. Tap each corner on the map." : have ? "Next you'll trace the beds you already grow in." : "We're pulling up the sun and soil for this spot while you answer."
          : "Type your address. We'll pull up a photo of your yard from above and measure the sun it gets."}
      </p>
      <AddressSearch initial={place ? undefined : initialQuery} onPick={(p) => { setProfileId(uid()); setRoad(null); setMyBeds([]); choosePlace(p); }} onDropPin={() => setMode("pin")} />
      {mode === "pin" && <div className="draw-help"><p>Tap your yard on the map. Zoom in first if you need to.</p><button className="btn ghost" onClick={() => setMode("idle")}>Cancel</button></div>}
      {place && <p className="muted small place">{place.label}</p>}
      {place && !garden && !road && mode !== "pin" && <RoadQuestion onPick={pickRoad} />}
      {place && have && (
        <div className="road-note">
          <p className="small">You already grow here, so we&apos;ll skip sizing and building. Next, trace the beds you have.</p>
          <div className="row">
            <button className="btn primary" onClick={toBeds}>Trace my beds</button>
            <button className="link" onClick={() => setRoad("new")}>Switch to starting fresh</button>
          </div>
        </div>
      )}
      {place && !garden && road === "new" && mode !== "garden" && (
        <>
          <button className="btn primary" onClick={() => setMode("garden")}>Draw garden outline</button>
          <p className="muted small">Already have beds? <button className="link" onClick={() => pickRoad("have")}>Plan the beds you have</button></p>
        </>
      )}
      {mode === "garden" && <ShapePicker shape={shape} setShape={(v) => { setShape(v); draftRef.current?.clear(); }} square={square} setSquare={setSquare} />}
      {garden && measured && mode !== "garden" && (
        <>
          <div className="stats">
            <Stat label="Area" value={`${fmt(measured.areaSqFt)} sq ft`} />
            <Stat label="Edge length" value={`${fmt(measured.perimeterFt)} ft`} />
          </div>
          <p className="muted small">Side lengths are shown on the map.</p>
          <div className="row">
            <button className={editing ? "btn primary" : "btn"} onClick={() => setEditing((e) => !e)}>{editing ? "Done adjusting" : "Adjust shape"}</button>
            <button className="btn" onClick={() => { setEditing(false); setMode("garden"); }}>Redraw</button>
            <button className="btn ghost" onClick={() => { setEditing(false); setGarden(null); setTerrain({ state: "idle" }); }}>Delete outline</button>
          </div>
        </>
      )}
      {!place && saved.length > 0 && (
        <section className="saved">
          <h2>Pick up where you left off</h2>
          <ul>
            {saved.map((p) => (
              <li key={p.id}>
                <button className="link strong" onClick={() => onOpen(p)}>{p.name}</button>
                <span className="muted small">{new Date(p.savedAt).toLocaleDateString()}{stoppedAt(p, LABEL) ? ` · stopped at ${stoppedAt(p, LABEL)}` : ""}</span>
                <button className="link" onClick={() => { deleteSite(p.id); setSaved(listSites()); }}>Delete</button>
              </li>
            ))}
          </ul>
        </section>
      )}
      {!place && (
        <div className="footer-actions">
          <button className="link" onClick={() => fileInput.current?.click()}>Open a downloaded plan file</button>
        </div>
      )}
    </>
  );
}
