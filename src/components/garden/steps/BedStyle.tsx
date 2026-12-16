"use client";

import { useMemo } from "react";
import { gardenTakeoff } from "@/lib/gardenTakeoff";
import { MATS, matOf, type BedMat } from "@/lib/buildOptions";
import { useGarden } from "../context";

const ORDER: BedMat[] = ["cedar", "tank", "ground"];
const TITLE: Record<BedMat, string> = { cedar: "Wood bed", pine: "Wood bed", tank: "Stock tank bed", ground: "In the ground" };
const SUB: Record<BedMat, string> = {
  cedar: "Good, Better or Best comes from your Build answers. Cedar, sheets B-101 to B-103.",
  pine: "",
  tank: "Two galvanized 2 × 8 ft tanks side by side, 24 in deep, on block rails. Sheet B-104.",
  ground: "No frame. 3 in of compost dug into each bed. No sheet, and no estimate of hours yet.",
};

/** Frame F10: the bed style, picked beside bed size. Every price is the whole garden's takeoff with only the style swapped. */
export function BedStyle() {
  const { buildC, setBuildC, gardenSite, area, fit } = useGarden();
  const mat = matOf(buildC.mat);
  const sel: BedMat = mat === "pine" ? "cedar" : mat;
  const beds = fit?.beds;
  const totals = useMemo(() => {
    if (!area || !beds?.length) return null;
    return Object.fromEntries(ORDER.map((k) => [k, gardenTakeoff(gardenSite, area, beds, { ...buildC, mat: k }).total])) as Record<BedMat, number>;
  }, [gardenSite, area, beds, buildC]);
  if (!beds?.length) return null;
  return (
    <>
      <h3>Bed style</h3>
      <div className="opt-grid" style={{ gridTemplateColumns: "1fr" }} role="radiogroup" aria-label="Bed style">
        {ORDER.map((k) => (
          <button key={k} role="radio" aria-checked={sel === k} className={sel === k ? "opt on" : "opt"} onClick={() => setBuildC({ ...buildC, mat: k === "cedar" && mat === "pine" ? "pine" : k })}>
            <span className={`opt-sw sw-mat-${k}`} aria-hidden />
            <span className="opt-b">
              <span className="opt-t"><b>{TITLE[k]}</b><span className="mono">{totals ? `$${Math.round(totals[k]).toLocaleString("en-US")}` : ""}</span></span>
              <small>{SUB[k]}</small>
              <em>{MATS[k].life}</em>
            </span>
          </button>
        ))}
      </div>
      {sel === "tank" && <p className="muted small">A tank bed keeps the 4 × 8 ft footprint, so your crops stay where they are. Tanks fill with half soilless mix and half compost, and get two drip runs each.</p>}
      {sel === "ground" && <p className="muted small">Beds dug into the ground keep the same footprint. They drain slowly in clay, so test the soil first.</p>}
      <p className="muted small">Prices are the whole garden with this style, fence and watering as you have them now.</p>
    </>
  );
}
