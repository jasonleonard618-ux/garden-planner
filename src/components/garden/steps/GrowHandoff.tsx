"use client";

import { CROPS } from "@/data/crops";
import { useGarden } from "../context";

const name = (id: string) => (CROPS.find((c) => c.id === id)?.name ?? id).split(" /")[0].replace(" (flower)", "").toLowerCase();
const list = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);

/**
 * Frame F20: when only the sunniest beds are built ("Start with 4"), Grow says which beds are planted this spring
 * and which stay on the plan for next year. It reads the same plantings the timeline uses.
 */
export function GrowHandoff() {
  const { fit, fitAll, plantings, picks } = useGarden();
  if (!fit || !fitAll || fit.beds.length >= fitAll.beds.length || !fit.beds.length) return null;
  const built = fit.beds.length, later = fitAll.beds.length - built;
  const planted = new Set(plantings.map((p) => p.crop));
  const left = picks.filter((id) => !planted.has(id));
  const by = new Map<number, Map<string, number>>();
  for (const p of plantings) { const m = by.get(p.bed) ?? new Map<string, number>(); m.set(p.crop, (m.get(p.crop) ?? 0) + p.plants); by.set(p.bed, m); }
  return (
    <section className="m8-handoff" aria-label="Beds this spring and next year" style={{ margin: "0 0 24px", borderBottom: "1px solid var(--rule, #d8d2c4)", paddingBottom: 16 }}>
      <h3>{`${built} bed${built === 1 ? "" : "s"} this spring`}</h3>
      <p>You built the {built === 1 ? "sunniest bed" : `${built} sunniest beds`} first. Beds {built + 1}{later > 1 ? ` to ${fitAll.beds.length}` : ""} stay on the plan for next year.</p>
      <ul>
        {fit.beds.map((b) => {
          const m = by.get(b.n);
          return <li key={b.n}>Bed {b.n}: {m && m.size ? [...m].map(([id, n]) => `${n} ${name(id)}`).join(", ") : "nothing planted yet"}</li>;
        })}
      </ul>
      <p><b>Next year.</b> {left.length ? `${list(left.map(name))} wait for beds ${built + 1}${later > 1 ? ` to ${fitAll.beds.length}` : ""}. ` : ""}When you build them, Build picks up from Your project with only those {later === 1 ? "bed" : `${later} beds`}.</p>
    </section>
  );
}
