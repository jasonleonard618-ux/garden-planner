"use client";

import { GoalsStep } from "../../GoalsStep";
import { useGarden } from "../context";

/** Step 3 (new road): household and harvest goals, which size the garden. */
export function GoalsPanel() {
  const { goals, setGoals, picks, setPicks, size, fitAll, fit } = useGarden();
  if (!(fitAll)) return null;
  return (
    <GoalsStep goals={goals} setGoals={setGoals} picks={picks} setPicks={setPicks} size={size} fits={fitAll.beds.length} using={fit?.beds.length ?? 0} />
  );
}
