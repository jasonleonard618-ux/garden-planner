"use client";

import { fmt } from "@/lib/geo";
import type { BedFit } from "@/lib/beds";
import type { planBeds, Square } from "@/lib/layout";
import { ROTATION_YEARS } from "@/data/families";
import { CROPS, SOURCES } from "@/data/crops";
import { useGarden } from "../context";

/** Step 6 (both roads): crops placed bed by bed, half by half, with rotation on the returning road. */
export function LayoutPanel() {
  const { plan, picks, go, have, fit, lastYearByBed, myBeds } = useGarden();
  return (
    <LayoutStep plan={plan} picks={picks} onPick={() => go(4)} ends={have ? ["north", "south"] : fit?.ends ?? ["north", "south"]} lastYear={lastYearByBed} perennials={have ? myBeds.filter((b) => b.kind === "perennial").map((b) => b.n) : []} />
  );
}

// ---------- step 5: layout ----------

function LayoutStep({ plan, picks, onPick, ends, lastYear = null, perennials = [] }: { plan: ReturnType<typeof planBeds>; picks: string[]; onPick: () => void; ends: BedFit["ends"]; lastYear?: Map<number, string> | null; perennials?: number[] }) {
  const [e1, e2] = ends;
  const cap = (w: string) => w[0].toUpperCase() + w.slice(1);
  if (!picks.length) {
    return (
      <>
        <h1 className="title">Lay out each bed</h1>
        <p className="lede">Pick some crops first and they&apos;ll be placed bed by bed, sun lovers in the sunniest spots.</p>
        <button className="btn primary" onClick={onPick}>Choose crops</button>
      </>
    );
  }
  const low = plan.beds.flatMap((b) => [b.north, b.south]).filter((s) => s.crop && s.lowSun);
  const open = plan.beds.flatMap((b) => [b.north, b.south]).filter((s) => !s.crop).length;
  return (
    <>
      <h1 className="title">Lay out each bed</h1>
      <p className="lede">{lastYear
        ? <>Each bed is split into two halves, one crop per half. Tall crops go on the north half so they don&apos;t shade the rest.</>
        : e1 === "north"
        ? <>Each bed is split into a north and a south 4 × 4 ft square. Tall crops sit on the north end so they don&apos;t shade the rest.</>
        : <>Each bed is split into a west and an east 4 × 4 ft square. With east–west beds, put trellised crops along the north side of the garden where you can.</>}</p>
      <div className="bedgrid">
        {plan.beds.map((b) => (
          <figure key={b.n} className="bedcard">
            <figcaption><b>Bed {b.n}</b><span>{b.sun == null ? "" : `${fmt(b.sun, 1)} hrs sun`}</span></figcaption>
            {lastYear && <span className="bed-was">{lastYear.get(b.n) ? `Grew: ${lastYear.get(b.n)}` : "No history yet"}</span>}
            <BedSvg north={b.north} south={b.south} ends={ends} />
            <dl className="bedkey">
              {([[cap(e1)[0], b.north], [cap(e2)[0], b.south]] as const).map(([k, sq]) => (
                <div key={k} className={sq.lowSun ? "low" : ""}>
                  <dt>{k}</dt>
                  <dd>{sq.crop ? <><i style={{ background: dotColor(sq.crop.id) }} />{sq.crop.name.split(" /")[0].replace(" (flower)", "")} ×{sq.plants}</> : <span className="muted">open</span>}</dd>
                </div>
              ))}
            </dl>
          </figure>
        ))}
      </div>
      <p className="muted small">{cap(e1)} end is at the top of each drawing. Dots show plant positions at Extension spacing.</p>
      {lastYear && (
        <p className="small">Each crop goes to a bed its plant family hasn&apos;t grown in for {ROTATION_YEARS} years, where there&apos;s one with enough sun. <a className="why" href={SOURCES.isuRotation.href} target="_blank" rel="noreferrer">Why?</a></p>
      )}
      {(() => {
        const rep = plan.beds.flatMap((b) => [b.north, b.south]).filter((sq) => sq.crop && sq.repeat);
        const seen = new Set<string>();
        const list = rep.filter((sq) => { const k = `${sq.crop!.id}-${sq.bed}`; if (seen.has(k)) return false; seen.add(k); return true; });
        return list.length > 0 && <p className="warn">{list.map((sq) => `${sq.crop!.name} in bed ${sq.bed}`).join(", ")}: every bed with room already grew this plant family recently, so {list.length > 1 ? "these repeat" : "it repeats"}. Pick fewer crops from that family, or accept a smaller harvest risk from soil pests.</p>;
      })()}
      {perennials.length > 0 && <p className="muted small">Bed{perennials.length > 1 ? "s" : ""} {perennials.join(", ")} {perennials.length > 1 ? "are perennial patches and stay" : "is a perennial patch and stays"} as {perennials.length > 1 ? "they are" : "it is"}.</p>}
      {plan.pairs.map((p) => (
        <p key={p.a} className="pair small"><b>Backed by trials:</b> {p.claim} <a className="why" href={p.source.href} target="_blank" rel="noreferrer">Why?</a></p>
      ))}
      {low.length > 0 && <p className="warn">{low.map((s) => `${s.crop!.name} in bed ${s.bed}`).join(", ")} {low.length > 1 ? "get" : "gets"} less sun than {low.length > 1 ? "they need" : "it needs"}. Expect a smaller harvest, or swap for greens.</p>}
      {plan.unplaced.length > 0 && <p className="warn">No room left for {plan.unplaced.map((c) => c.name.toLowerCase()).join(", ")}. Remove a walkway or pick fewer crops.</p>}
      {open > 0 && <p className="muted small">{open} square{open > 1 ? "s are" : " is"} still open. <button className="link" onClick={onPick}>Add more crops</button></p>}
    </>
  );
}

const DOT = ["#FF6F47", "#145049", "#F2B544", "#6FB08A", "#B8401F", "#7A9E3B", "#4F7CAC", "#C98A2B"];
const dotColor = (id: string) => DOT[CROPS.findIndex((c) => c.id === id) % DOT.length];

function BedSvg({ north, south, ends }: { north: Square; south: Square; ends: BedFit["ends"] }) {
  const half = (s: Square, y0: number) => {
    if (!s.crop) return null;
    const [a, b] = s.crop.spacing;
    const nx = Math.max(1, Math.floor(48 / a)), ny = Math.max(1, Math.floor(48 / b));
    const showX = Math.min(nx, 8), showY = Math.min(ny, 8);
    const color = dotColor(s.crop.id);
    const r = Math.max(1.2, Math.min(5, 20 / Math.max(showX, showY)));
    return (
      <>
        {Array.from({ length: showX * showY }, (_, i) => (
          <circle key={i} cx={(48 / showX) * ((i % showX) + 0.5)} cy={y0 + (48 / showY) * (Math.floor(i / showX) + 0.5)} r={r} fill={color} opacity={s.lowSun ? 0.45 : 0.9} />
        ))}
      </>
    );
  };
  return (
    <svg viewBox="-1 -1 50 98" width="100%" role="img" aria-label={`${ends[0]}: ${north.crop?.name ?? "open"}. ${ends[1]}: ${south.crop?.name ?? "open"}.`}>
      <rect x="0" y="0" width="48" height="96" rx="2" fill="#F4EFE6" stroke="#0B3530" strokeWidth="1" />
      <line x1="0" y1="48" x2="48" y2="48" stroke="#0B3530" strokeWidth="0.5" strokeDasharray="2 1.5" />
      {half(north, 0)}
      {half(south, 48)}
    </svg>
  );
}
