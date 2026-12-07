"use client";

import { YourBedsStep } from "../../HaveSteps";
import { useGarden } from "../context";
import { SEASON_SHORT } from "../constants";

/** Step 2 (returning road): trace or place the beds the person already has. */
export function YourBedsPanel() {
  const { myBeds, setMyBeds, mySuns, sunBusy, grid, season, bedKind, setBedKind, bedSize, setBedSize, mode, setMode, setShape, setRoad, show, editBed, setEditBed, setFlyTo } = useGarden();
  return (
      <YourBedsStep
        beds={myBeds} setBeds={setMyBeds} suns={mySuns} sunBusy={sunBusy || grid.state === "loading"} season={SEASON_SHORT[season]}
        kind={bedKind} setKind={setBedKind} size={bedSize} setSize={setBedSize}
        drawing={mode === "bed" || mode === "bedpoint" ? mode : null}
        onDraw={() => { setShape("rect"); setMode("bed"); }} onPlace={() => setMode("bedpoint")} onCancel={() => setMode("idle")}
        onSwitch={() => { setRoad("new"); show(0); }} gridMissing={grid.state === "done" && !grid.data.fromLidar}
        editing={editBed} setEditing={(id) => {
          setMode("idle"); setEditBed(id);
          // Zoom in on the bed so its handles have room.
          const b = myBeds.find((x) => x.id === id);
          if (b) { const phone = window.innerWidth <= 760; setFlyTo({ center: b.center, zoom: 21, key: Date.now(), padLeft: phone ? 0 : 440, padBottom: phone ? Math.round(window.innerHeight * 0.56) : 0 }); }
        }}
      />
  );
}
