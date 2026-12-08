"use client";

import { BuildPlanSheets, CdSheet } from "../BuildPlan";
import { useGarden } from "./context";

/** Full-screen sheet viewers: the hive stand sheet and the build plan set. */
export function Dialogs() {
  const { beeSheet, setBeeSheet, profileName, place, sheets, setSheets, area, fit, garden, plan, buildC, gardenSite } = useGarden();
  return (
    <>
      {beeSheet && (
        <div className="sheets" role="dialog" aria-label="Hive stand sheet">
          <div className="sheets-bar no-print">
            <strong>Hive stand · {profileName.trim() || place?.label.split(",")[0] || "My garden"}</strong>
            <span>
              <button className="btn pill" onClick={() => window.print()}>Print or save as PDF</button>
              <button className="btn" onClick={() => setBeeSheet(false)}>Close</button>
            </span>
          </div>
          <CdSheet no="H-101" name={profileName.trim() || place?.label.split(",")[0] || "My garden"} index={[["H-101", "Hive stand, apiary"]]} />
        </div>
      )}
      {sheets && area && fit && (
        <BuildPlanSheets site={gardenSite} name={profileName.trim() || place?.label.split(",")[0] || "My garden"} garden={area} beds={fit.beds} ends={fit.ends} plan={plan} trimmed={area !== garden} choices={buildC} onClose={() => setSheets(false)} />
      )}
    </>
  );
}
