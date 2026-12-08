"use client";

import { BuildStudio } from "../../BuildStudio";
import { useGarden } from "../context";

/** Step 7 (new road): pick materials and levels for beds, fence and water; open the build plan. */
export function BuildPanel() {
  const { area, fit, garden, buildC, setBuildC, setSheets, gardenSite } = useGarden();
  if (!(area && fit)) return null;
  return (
    <BuildStudio site={gardenSite} garden={area} trimmed={area !== garden} beds={fit.beds} choices={buildC} setChoices={setBuildC} onOpen={() => setSheets(true)} />
  );
}
