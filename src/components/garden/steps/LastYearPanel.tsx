"use client";

import { LastYearStep } from "../../HaveSteps";
import { useGarden } from "../context";
import { YEAR } from "../constants";

/** Step 3 (returning road): what grew in each bed in past years, for rotation. */
export function LastYearPanel() {
  const { myBeds, setMyBeds } = useGarden();
  return (
    <LastYearStep beds={myBeds} setBeds={setMyBeds} year={YEAR} />
  );
}
