"use client";

import { useGarden } from "../garden/context";
import { matOf } from "@/lib/buildOptions";
import { HIRE } from "./optionStats";
import type { Project } from "./useProject";
import type { ShelfId } from "./BuildShell";

export const SHELF_WORDS: Record<ShelfId, { title: string; lede: string }> = {
  drawings: { title: "Every drawing for the parts you picked.", lede: "The exploded views for your beds and your fence, as they go together." },
  shopping: { title: "Everything to buy, by aisle.", lede: "The same list the price comes from. Tick a line when it's in the cart or the truck." },
  sheets: { title: "The full drawing set.", lede: "Plans, elevations and details, with the cut lists, as sheets you can print." },
};

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const Check = () => <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden><path d="M5 12.5l4.5 4.5L19 7" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** The shelf (frame F17): reachable from every part, shows one of three things in place of the part. */
export function Shelf({ which, p, onSheets }: { which: ShelfId; p: Project; onSheets: () => void }) {
  const { buildC, setBuildC } = useGarden();
  const mat = matOf(buildC.mat);
  const ticks = new Set(buildC.ticks ?? []);
  const tick = (k: string) => { const n = new Set(ticks); if (n.has(k)) n.delete(k); else n.add(k); setBuildC({ ...buildC, ticks: [...n] }); };
  const fence = buildC.fence;

  if (which === "drawings") {
    const bed = mat === "tank"
      ? { src: "/drawings/bed-tank.svg", cap: "Sheet B-104, plan and section. There is no exploded view for tanks yet.", alt: "Stock tank bed" }
      : mat === "ground" ? null : { src: `/build/bed-${buildC.bed}-b901.svg`, cap: `Sheet B-901, ${buildC.bed} bed, exploded.`, alt: `Exploded view of a ${buildC.bed} bed` };
    const fen = fence === "none" ? null : { src: `/build/fence-${fence}-f901.svg`, cap: `Sheet F-901, ${fence} fence bay with the ground cut open at a post.`, alt: `Exploded view of the ${fence} fence` };
    return (
      <div className="m8-shelf-grid">
        <section aria-label="Beds picked">
          <h2 className="m8-wkh">Beds picked</h2>
          {bed ? <figure><img src={bed.src} alt={bed.alt} /><figcaption className="num small">{bed.cap}</figcaption></figure> : <p className="num">Beds dug into the ground have no frame, so there is nothing to draw.</p>}
        </section>
        <section aria-label="Fence picked">
          <h2 className="m8-wkh">Fence picked</h2>
          {fen ? <figure><img src={fen.src} alt={fen.alt} /><figcaption className="num small">{fen.cap}</figcaption></figure> : <p className="num">You chose no fence. Add one on Your project and its drawing shows here.</p>}
        </section>
      </div>
    );
  }

  if (which === "shopping") {
    const hiredKeys = new Set(p.hired.flatMap((k) => HIRE[k].groups));
    return (
      <div className="m8-shop">
        {p.b.groups.map((g) => {
          const hired = hiredKeys.has(g.key);
          return (
            <section key={g.key} aria-label={g.title}>
              <div className="m8-ready-h"><span>{g.title}</span><span>{hired ? "On the bid" : money(g.subtotal)}</span></div>
              <ul className="m8-tasks">
                {g.lines.map((l) => {
                  const k = `shop:${g.key}:${l.item}`, done = ticks.has(k);
                  return (
                    <li key={k} className={`m8-task${done ? " done" : ""}`}>
                      <button className="m8-box" role="checkbox" aria-checked={done} aria-label={`Got ${l.item}`} onClick={() => tick(k)} disabled={hired}>{done && <Check />}</button>
                      <div><h3>{l.item}</h3>{l.note && <p>{l.note}</p>}</div>
                      <div className="num due">{l.qty} {l.unit}{l.placeholder && <div className="small">Proposed</div>}</div>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        <p className="m8-note">Total {money(p.b.takeoff.cost.totalUsd)}{p.hiredUsd > 0 ? `, of which ${money(p.hiredUsd)} goes on the bid for the parts you hire out` : ""}. Prices are the national listing, Proposed until you check your store.</p>
      </div>
    );
  }

  const bedNo = { good: 1, better: 2, best: 3 }[buildC.bed];
  const fenceNo = fence === "none" ? 0 : { good: 1, better: 2, best: 3, excellent: 4 }[fence];
  const sheets = [
    "G-001 Cover and index",
    mat === "tank" ? "B-104 Stock tank bed" : mat === "ground" ? null : `B-10${bedNo} Bed, ${buildC.bed}`,
    "B-201 Soil",
    mat === "cedar" || mat === "pine" ? "B-901 Bed, exploded" : null,
    fenceNo ? `F-10${fenceNo} Fence, ${fence}` : null,
    fenceNo ? "F-901 Fence bay, exploded" : null,
    buildC.drip ? "D-101 Drip" : null,
  ].filter((x): x is string => !!x);
  return (
    <div>
      <ul className="m8-parts" aria-label="Sheets in your set">{sheets.map((s) => <li key={s}><b>{s}</b></li>)}</ul>
      <p className="m8-note">Every sheet carries the note that it is not engineered. Print the set or save it as a PDF.</p>
      <button className="m8-act" onClick={onSheets}>Open the sheets</button>
    </div>
  );
}
