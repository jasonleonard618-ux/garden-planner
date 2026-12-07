"use client";

import dynamic from "next/dynamic";
import { ringCenter } from "@/lib/geo";
import { useGarden } from "./context";
import { SEASON_SHORT } from "./constants";
import { clockLabel } from "./helpers";
import { StudyBar } from "./ui";

const MapView = dynamic(() => import("../MapView"), { ssr: false, loading: () => <div className="map map-loading" /> });

/** The map and everything floating over it: imagery switch, sun study bar, legend, drawing tools, toast. */
export function MapArea() {
  const {
    flyTo, imagery, setImagery, garden, setGarden, objects, study, step, studyShot, overlay, overlayVisible, place, mode, setMode,
    onRingComplete, onPoint, draftRef, draftCount, setDraftCount, shape, square, editing, setEditing, editBed, myBeds, setMyBeds,
    beesOpen, hiveSpots, hiveRings, mapSpots, mapBeds, setSunBySeason, win, minute, playing, setPlaying, setStudyMin, season,
    drawing, rectMode, toast,
  } = useGarden();
  return (
    <main className="mapwrap">
      <MapView
        flyTo={flyTo}
        imagery={imagery}
        garden={garden}
        objects={objects}
        overlay={study && step === 1 && studyShot ? studyShot.overlay : overlay}
        overlayVisible={(study && step === 1 && !!studyShot) || (overlayVisible && (step === 1 || step === 3))}
        marker={place && !garden ? [place.lon, place.lat] : null}
        mode={mode}
        onRingComplete={onRingComplete}
        onPoint={onPoint}
        draftRef={draftRef}
        onDraftChange={setDraftCount}
        shape={shape}
        square={square}
        editRing={editing && step <= 1 ? garden : step === 9 && editBed ? myBeds.find((b) => b.id === editBed)?.ring ?? null : null}
        editRigid={step === 9 && !!editBed}
        spots={beesOpen ? hiveSpots : mapSpots}
        rings={beesOpen ? hiveRings : undefined}
        onEditRing={(r) => {
          if (step === 9 && editBed) { setMyBeds((all) => all.map((b) => (b.id === editBed ? { ...b, ring: r, center: ringCenter(r) } : b))); return; }
          setGarden(r); setSunBySeason({});
        }}
        beds={mapBeds}
        showSides={step < 1 || (step === 1 && !mapSpots.length)}
      />
      <div className="map-ui top-right">
        <div className="seg glass">
          <button className={imagery === "usgs" ? "on" : ""} onClick={() => setImagery("usgs")}>USGS aerial</button>
          <button className={imagery === "esri" ? "on" : ""} onClick={() => setImagery("esri")}>Esri satellite</button>
        </div>
      </div>
      {study && step === 1 && studyShot && win && (
        <div className="map-ui study-bar glass"><StudyBar shot={studyShot} minute={minute} span={win.span} setMinute={(m) => { setPlaying(false); setStudyMin(m); }} playing={playing} setPlaying={setPlaying} riseLabel={clockLabel(win.rise, win.lon)} setLabel={clockLabel(win.rise + win.span * 60000, win.lon)} /></div>
      )}
      {overlay && overlayVisible && !(study && step === 1) && (step === 1 || step === 3) && (
        <div className="map-ui bottom-right legend glass">
          <span>Direct sun, {SEASON_SHORT[season].toLowerCase()}</span>
          <div className="ramp" />
          <div className="ramp-labels"><span>0</span><span>2</span><span>4</span><span>6</span><span>8+ hrs</span></div>
        </div>
      )}
      {drawing && (
        <div className="map-ui top-center hint">
          {mode === "pin" ? "Tap your yard" : mode === "hive" ? "Tap where the hive stand would go" : mode === "tree" ? "Tap the centre of the tree" : mode === "bedpoint" ? "Tap the middle of the bed"
            : rectMode ? [mode === "bed" ? "Tap one corner of the bed" : "Tap one corner of the garden", "Tap the next corner along the same side", "Tap the opposite side to set the depth"][Math.min(draftCount, 2)]
            : draftCount < 3 ? "Tap each corner" : "Tap the first point or press Finish to close the shape"}
        </div>
      )}
      {(mode === "garden" || mode === "bed" || mode === "structure" || mode === "clear") && (
        <div className="map-ui draw-bar glass" role="toolbar" aria-label="Drawing tools">
          <button className="btn" disabled={draftCount < 1} onClick={() => draftRef.current?.undo()}>↶ Undo</button>
          <button className="btn" disabled={draftCount < 1} onClick={() => draftRef.current?.clear()}>Erase</button>
          {!rectMode && <button className="btn primary" disabled={draftCount < 3} onClick={() => draftRef.current?.finish()}>Finish</button>}
          <button className="btn ghost" onClick={() => setMode("idle")}>Cancel</button>
        </div>
      )}
      {editing && step <= 1 && (
        <div className="map-ui draw-bar glass" role="toolbar" aria-label="Adjust outline">
          <span className="small">Drag a corner, or drag ✥ to move the whole outline.</span>
          <button className="btn primary" onClick={() => setEditing(false)}>Done</button>
        </div>
      )}
      {toast && <div className="toast" role="status">{toast}</div>}
    </main>
  );
}
