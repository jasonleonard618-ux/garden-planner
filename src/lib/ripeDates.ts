import { RIPE } from "../data/ripe.ts";
import { cropPlan } from "./schedule.ts";

/**
 * When to start checking a crop: the day it goes in the ground (plant-out or sowing date from the
 * same plan the Grow timeline draws) plus the low end of the Iowa State days to maturity. The ripe
 * guide decides when it is actually ready. Null when the guide has no days for the crop.
 */
export function startChecking(id: string, frost: { lastSpring: string; firstFall: string }, year: number): Date | null {
  const days = RIPE[id]?.days;
  const low = days ? Number(days.match(/\d+/)?.[0]) : NaN;
  if (!Number.isFinite(low)) return null;
  const p = cropPlan(id, frost.lastSpring, frost.firstFall, year);
  const base = p?.plantOut ?? p?.sow?.from ?? p?.buy ?? null;
  if (!base) return null;
  return new Date(base.getTime() + low * 864e5);
}
