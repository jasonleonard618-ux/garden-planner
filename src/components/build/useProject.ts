"use client";

import { useMemo } from "react";
import { useBuild } from "../BuildPlan";
import { useGarden } from "../garden/context";
import { YEAR } from "../garden/constants";
import { buildSteps, totalHours } from "@/model/steps";
import { packSchedule, saturdayOnOrBefore } from "@/model/schedule";
import { FOOTING } from "@/model/rules";

/** One place the Build page reads its numbers: the takeoff, its steps, and the weekend schedule for the crew. */
export function useProject() {
  const { area, fit, buildC, gardenSite, frost } = useGarden();
  const b = useBuild(gardenSite, area, fit?.beds ?? [], buildC);
  const crew = buildC.crew ?? 2;
  // first build day: the Saturday on or before the last spring frost (sample 2027: Sat Apr 17)
  const lastFrost = frost?.lastSpring ? `${YEAR}-${frost.lastSpring.replace("/", "-")}` : `${YEAR}-04-20`;
  const start = buildC.start ?? saturdayOnOrBefore(lastFrost);
  return useMemo(() => {
    if (!b) return null;
    const steps = buildSteps(b.file, b.takeoff);
    const sched = packSchedule(steps, { crew, start, cureHours: FOOTING.cureHours.value });
    const hours = totalHours(steps);
    const proposed = steps.some((s) => !s.estimated);
    return { b, steps, sched, hours, proposed, crew, start };
  }, [b, crew, start]);
}
export type Project = NonNullable<ReturnType<typeof useProject>>;
