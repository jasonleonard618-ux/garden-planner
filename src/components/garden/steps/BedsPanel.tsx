"use client";

import { fmt } from "@/lib/geo";
import type { BedOptions, fitBeds } from "@/lib/beds";
import { SOURCES } from "@/data/crops";
import { useGarden } from "../context";
import { SEASON_SHORT } from "../constants";
import { Busy, Stat, Why } from "../ui";
import { BedStyle } from "./BedStyle";

/** Step 4 (new road): fit raised beds into the outline, with direction, path width, walkways and sun per bed. */
export function BedsPanel() {
  const { fit, fitAll, go, allCols, bedOpts, setBedOpts, bedSuns, season, sunBusy, grid } = useGarden();
  if (!(fit && fitAll)) return null;
  return (
      <BedsStep
        total={fitAll.beds.length} onGoals={() => go(2)}
        fit={fit} cols={allCols?.cols ?? 0} opts={bedOpts} setOpts={setBedOpts} suns={bedSuns}
        season={SEASON_SHORT[season]} sunBusy={sunBusy || grid.state === "loading"}
      />
  );
}

// ---------- step 4: beds ----------

const DIRS = [
  { id: "auto", label: "Best fit" },
  { id: "ns", label: "North–south" },
  { id: "outline", label: "Along outline" },
  { id: "ew", label: "East–west" },
] as const;
const DIR_NAME = { ns: "north–south", outline: "the outline's direction", ew: "east–west" } as const;

function BedsStep({ total, onGoals, fit, cols, opts, setOpts, suns, season, sunBusy }: {
  total: number; onGoals: () => void;
  fit: ReturnType<typeof fitBeds>; cols: number; opts: BedOptions; setOpts: (o: BedOptions) => void;
  suns: (number | null)[] | null; season: string; sunBusy: boolean;
}) {
  const n = fit.beds.length;
  const full = suns ? suns.filter((h) => h != null && h >= 6).length : null;
  const toggleWalk = (c: number) => setOpts({ ...opts, walkways: opts.walkways.includes(c) ? opts.walkways.filter((x) => x !== c) : [...opts.walkways, c] });
  return (
    <>
      <h1 className="title">Fit your raised beds</h1>
      <p className="lede">4 × 8 ft beds with paths between them, kept 1½ ft inside your outline so you can walk around the edge.</p>
      <h3>Bed direction</h3>
      <div className="tabs dir-tabs" role="radiogroup" aria-label="Bed direction">
        {DIRS.filter((d) => d.id !== "outline" || fit.counts.outline != null).map((d) => {
          const on = (opts.orient ?? "auto") === d.id;
          const count = d.id === "auto" ? Math.max(fit.counts.ns, fit.counts.ew, fit.counts.outline ?? 0) : fit.counts[d.id];
          return (
            <button key={d.id} role="radio" aria-checked={on} className={on ? "tab on" : "tab"} onClick={() => setOpts({ ...opts, orient: d.id, walkways: [] })}>
              {d.label}<small>{count} bed{count === 1 ? "" : "s"}</small>
            </button>
          );
        })}
      </div>
      <p className="muted small">
        {(opts.orient ?? "auto") === "auto" ? `Using ${DIR_NAME[fit.orient]}, which fits the most beds. ` : ""}
        North–south beds shade each other least, so pick it when the count is close (practical choice).
      </p>
      {n === 0 ? (
        <p className="warn">No 4 × 8 ft bed fits inside this outline with {opts.pathFt} ft paths. Try narrower paths or redraw a larger area.</p>
      ) : (
        <div className="stats">
          <Stat label="Beds" value={n < total ? `${n} of ${total}` : `${n}`} />
          <Stat label="Growing area" value={`${n * opts.widthFt * opts.lengthFt} sq ft`} />
          <Stat label={`Full sun, ${season.toLowerCase()}`} value={full == null ? "…" : `${full} of ${n}`} />
        </div>
      )}
      {n > 0 && n < total && <p className="muted small">Using {n} of the {total} beds that fit, grouped in the sunniest part of your outline, from your goals. The rest stays lawn for now. <button className="link" onClick={onGoals}>Change goals</button></p>}
      {sunBusy && <Busy text="Measuring sun on each bed…" />}
      <h3>Path width</h3>
      <div className="tabs" role="radiogroup" aria-label="Path width">
        {[2, 3, 4].map((w) => (
          <button key={w} role="radio" aria-checked={opts.pathFt === w} className={opts.pathFt === w ? "tab on" : "tab"} onClick={() => setOpts({ ...opts, pathFt: w, walkways: [] })}>
            {w} ft{w === 3 ? " · wheelbarrow" : ""}
          </button>
        ))}
      </div>
      <BedStyle />
      {cols > 1 && (
        <>
          <h3>Walkway</h3>
          <p className="muted small">Turn a column of beds into a wide front-to-back path. Columns are counted from the {fit.colsFrom}.</p>
          <div className="chips">
            {Array.from({ length: cols }, (_, c) => (
              <button key={c} className={opts.walkways.includes(c) ? "chip on" : "chip"} aria-pressed={opts.walkways.includes(c)} onClick={() => toggleWalk(c)}>
                Column {String.fromCharCode(65 + c)}
              </button>
            ))}
          </div>
        </>
      )}
      {suns && n > 0 && full === 0 && (
        <div className="notice">
          <p><b>None of these beds gets 6 hours of sun.</b> Plan on leafy greens, roots and herbs here, and grow tomatoes or peppers in large pots in your sunniest spot.</p>
        </div>
      )}
      {suns && n > 0 && (
        <>
          <h3>Sun on each bed, {season.toLowerCase()}</h3>
          <ul className="bedlist">
            {fit.beds.map((b, i) => {
              const h = suns[i];
              return (
                <li key={b.id}>
                  <span className="bed-n">{b.n}</span>
                  <span className="bed-bar"><i style={{ width: `${Math.min(100, ((h ?? 0) / 12) * 100)}%`, background: (h ?? 0) >= 6 ? "#F2B544" : (h ?? 0) >= 4 ? "#6FB08A" : "#46608F" }} /></span>
                  <span className="bed-h">{h == null ? "–" : `${fmt(h, 1)} hrs`}</span>
                  <span className="bed-tag">{h == null ? "" : h >= 6 ? "Fruiting crops" : h >= 3 ? "Greens, roots" : "Too shady"}</span>
                </li>
              );
            })}
          </ul>
          <p className="small muted">Fruiting crops need 6+ hours of direct sun; leafy greens manage with 3 to 4. <Why href={SOURCES.isu.href} /></p>
        </>
      )}
    </>
  );
}
