"use client";

import { useMemo } from "react";
import { useBuild } from "../BuildPlan";
import { useGarden } from "../garden/context";
import { YEAR } from "../garden/constants";
import { buildSteps, totalHours } from "@/model/steps";
import { packSchedule, saturdayOnOrBefore } from "@/model/schedule";
import { FOOTING } from "@/model/rules";
import { HIRE } from "./optionStats";
import { bedOrderOf, bedWindows, lateBeds } from "@/lib/plantingWindows";

/** One place the Build page reads its numbers: the takeoff, its steps, and the weekend schedule for the crew. */
export function useProject() {
  const { area, fit, buildC, gardenSite, frost, place } = useGarden();
  const b = useBuild(gardenSite, area, fit?.beds ?? [], buildC);
  const crew = buildC.crew ?? 2;
  // first build day: the Saturday on or before the last spring frost (sample 2027: Sat Apr 17)
  const lastFrost = frost?.lastSpring ? `${YEAR}-${frost.lastSpring.replace("/", "-")}` : `${YEAR}-04-20`;
  const start = buildC.start ?? saturdayOnOrBefore(lastFrost);
  return useMemo(() => {
    if (!b) return null;
    const hired = (buildC.hired ?? []).filter((k) => k !== "fence" || b.file.fence);
    const all = buildSteps(b.file, b.takeoff);
    const gone = (id: string, phase: string) => hired.some((k) => HIRE[k].phases.includes(phase as never) || HIRE[k].ids.includes(id));
    const steps = all.filter((s) => !gone(s.id, s.phase));
    const hiredSteps = all.filter((s) => gone(s.id, s.phase));
    const hiredUsd = hired.reduce((a, k) => a + b.groups.filter((g) => HIRE[k].groups.includes(g.key)).reduce((x, g) => x + g.subtotal, 0), 0);
    const hiredHours = totalHours(hiredSteps);
    const plantings = gardenSite.plants?.plantings ?? [];
    const windows = bedWindows(plantings, b.file.beds.length, frost?.lastSpring ?? "04/20", frost?.firstFall ?? "10/12", YEAR);
    const bedOrder = plantings.length ? bedOrderOf(windows) : undefined;
    const sched = packSchedule(steps, { crew, start, cureHours: FOOTING.cureHours.value, bedOrder });
    const late = lateBeds(windows, sched.fills);
    const hours = totalHours(steps);
    const proposed = steps.some((s) => !s.estimated);
    return { b, steps, sched, hours, proposed, crew, start, windows, late, town: place?.label?.match(/,\s*([^,]+),\s*[A-Z]{2}\b/)?.[1] ?? null, hired, hiredUsd, hiredHours, buyUsd: b.takeoff.cost.totalUsd - hiredUsd };
  }, [b, crew, start, buildC.hired, gardenSite, frost, place]);
}
export type Project = NonNullable<ReturnType<typeof useProject>>;
