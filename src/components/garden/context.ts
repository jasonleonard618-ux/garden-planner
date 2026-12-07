"use client";

import { createContext, useContext } from "react";
import type { GardenState } from "./useGardenState";

export const GardenContext = createContext<GardenState | null>(null);

/** The planner's shared state, for any step or piece inside GardenApp. */
export function useGarden(): GardenState {
  const g = useContext(GardenContext);
  if (!g) throw new Error("useGarden must be used inside GardenApp");
  return g;
}
