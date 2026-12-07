"use client";

import { fmt, ringCenter, slopeAdvice } from "@/lib/geo";
import { SEASON_DATES } from "@/lib/shade";
import WindRose from "../../WindRose";
import { useGarden } from "../context";
import { SEASONS, SEASON_SHORT } from "../constants";
import { cap, clockLabel, soilAdvice, sunAdvice } from "../helpers";
import { Busy, Stat, StudyBar, SunBar, Why } from "../ui";

/** Step 2 (new road): sun hours by season, the sun study, sunnier spots, fixes to the data, and slope, climate, wind and soil. */
export function SunPanel() {
  const { season, setSeason, grid, win, study, setStudy, studyShot, minute, playing, setPlaying, setStudyMin, sunBusy, place, loadGrid, garden, sunStats, go, overlay, overlayVisible, setOverlayVisible, editing, setEditing, spotResult, setGarden, setSunBySeason, objects, setObjects, mode, setMode, treeForm, setTreeForm, structForm, setStructForm, terrain, tStats, site, s, mainSoil } = useGarden();
  return (
    <>
      <h1 className="title">How much sun it gets</h1>
      <p className="lede">Trees and buildings around you are measured from a government height survey, then we trace the sun across a whole day.</p>
      <div className="tabs" role="tablist" aria-label="Season">
        {SEASONS.map((k) => (
          <button key={k} role="tab" aria-selected={season === k} className={season === k ? "tab on" : "tab"} onClick={() => setSeason(k)}>
            {SEASON_SHORT[k]}
          </button>
        ))}
      </div>
      <p className="muted small">{SEASON_DATES[season].label}</p>
      {grid.state === "done" && win && (
        <div className={study ? "study-card on" : "study-card"}>
          <div className="study-head">
            <span><b>Sun study</b><small>Watch the shadows move across your yard, hour by hour.</small></span>
            <button className={study ? "btn" : "btn primary"} onClick={() => { setStudy((v) => !v); setPlaying(!study); }}>{study ? "Show sun hours" : "▶ Watch the light move"}</button>
          </div>
          {study && studyShot && <div className="study-inline"><StudyBar shot={studyShot} minute={minute} span={win.span} setMinute={(m) => { setPlaying(false); setStudyMin(m); }} playing={playing} setPlaying={setPlaying} riseLabel={clockLabel(win.rise, win.lon)} setLabel={clockLabel(win.rise + win.span * 60000, win.lon)} /></div>}
          {study && <p className="muted small">Shadows come from the measured height of every roof and tree. Times are clock time with daylight saving.</p>}
        </div>
      )}
      {grid.state === "loading" && <Busy text="Measuring trees and buildings near you…" />}
      {(grid.state === "loading" || (grid.state === "done" && sunBusy)) && <p className="muted small">This takes 10 to 30 seconds. We read the government height survey for your block, then trace the sun every few minutes from sunrise to sunset.</p>}
      {grid.state === "error" && <p className="warn">Couldn&apos;t load height data ({grid.message}). <button className="link" onClick={() => place && loadGrid(garden ? ringCenter(garden) : [place.lon, place.lat])}>Try again</button></p>}
      {grid.state === "done" && sunBusy && <Busy text="Tracing the sun across your yard…" />}
      {grid.state === "done" && !grid.data.fromLidar && (
        <p className="warn">No height survey covers this spot yet, so trees and buildings aren&apos;t included automatically. Add them under &ldquo;Fix what the data missed&rdquo; and the map will update.</p>
      )}
      {sunStats && (
        <>
          <div className="stats">
            <Stat label="Average direct sun" value={`${fmt(sunStats.avgHours, 1)} hrs/day`} />
          </div>
          <SunBar stats={sunStats} />
          <p className="small">{sunAdvice(sunStats)} <Why href="https://yardandgarden.extension.iastate.edu/faq/which-vegetables-will-grow-partial-shade" /></p>
          {sunStats.full < 3 && (
            <div className="notice">
              <p><b>No part of this outline gets 6 hours of sun{season === "summer" ? "" : ` in ${SEASON_SHORT[season].toLowerCase()}`}.</b> Tomatoes, peppers and squash won&apos;t do well here. You can:</p>
              <ul>
                <li>Grow leafy greens, which manage with 3 to 4 hours.</li>
                <li>Put fruiting crops in large pots in your sunniest spot.</li>
                <li><button className="link" onClick={() => go(0)}>Outline a different spot</button> and compare.</li>
              </ul>
            </div>
          )}
        </>
      )}
      {overlay && (
        <label className="check">
          <input type="checkbox" checked={overlayVisible} onChange={(e) => setOverlayVisible(e.target.checked)} /> Show sun map
        </label>
      )}
      {garden && (
        <div className="row">
          <button className={editing ? "btn primary" : "btn"} onClick={() => setEditing((e) => !e)}>{editing ? "Done adjusting" : "Move or adjust the outline"}</button>
        </div>
      )}
      {spotResult && !editing && (
        spotResult.spots.length > 0 ? (
          <section className="spots">
            <h3>Sunnier spots nearby</h3>
            <p className="muted small">The same shape, shifted a short way onto open ground (no buildings or trees), gets more sun here. Your outline now: {fmt(spotResult.current, 1)} hrs.</p>
            <ul>
              {spotResult.spots.map((sp) => (
                <li key={sp.id}>
                  <span className="spot-id">{sp.id}</span>
                  <span><b>{fmt(sp.avg, 1)} hrs</b> <span className="muted small">(+{fmt(sp.gain, 1)}) · {Math.round(sp.metres * 3.28084)} ft {sp.dir}</span></span>
                  <button className="btn" onClick={() => { setGarden(sp.ring); setSunBySeason({}); }}>Move here</button>
                </li>
              ))}
            </ul>
            <p className="muted small">Check it&apos;s inside your yard and not a driveway, patio or septic field. The photo can&apos;t tell lawn from pavement or show property lines.</p>
          </section>
        ) : (
          <p className="muted small">{spotResult.fullSun ? "Your outline already gets full sun, so there's no need to move it." : "No sunnier open spot nearby: your outline is already in one of the sunniest clear areas around."}</p>
        )
      )}

      <details className="sub">
        <summary>Fix what the data missed ({objects.length})</summary>
        <p className="muted small">Add a tree, shed or fence that&apos;s new or missing, or mark something that&apos;s been removed. Sun hours update automatically.</p>
        {mode === "tree" ? (
          <div className="draw-help">
            <p>Tap the centre of the tree on the map.</p>
            <button className="btn ghost" onClick={() => setMode("idle")}>Cancel</button>
          </div>
        ) : mode === "structure" || mode === "clear" ? (
          <p className="muted small">Tap the corners of {mode === "clear" ? "the removed area" : "its outline"} on the map. Use the buttons on the map to undo, erase or finish.</p>
        ) : (
          <div className="obj-forms">
            <fieldset>
              <legend>Tree</legend>
              <label>Height <input type="number" min={3} max={150} value={treeForm.heightFt} onChange={(e) => setTreeForm({ ...treeForm, heightFt: +e.target.value })} /> ft</label>
              <label>Width <input type="number" min={2} max={100} value={treeForm.widthFt} onChange={(e) => setTreeForm({ ...treeForm, widthFt: +e.target.value })} /> ft</label>
              <select aria-label="Leaf type" value={treeForm.leaves} onChange={(e) => setTreeForm({ ...treeForm, leaves: e.target.value as "deciduous" | "evergreen" })}>
                <option value="deciduous">Loses leaves in winter</option>
                <option value="evergreen">Evergreen</option>
              </select>
              <button className="btn" onClick={() => setMode("tree")}>Place tree</button>
            </fieldset>
            <fieldset>
              <legend>Building, shed or fence</legend>
              <label>Name <input value={structForm.label} onChange={(e) => setStructForm({ ...structForm, label: e.target.value })} /></label>
              <label>Height <input type="number" min={1} max={80} value={structForm.heightFt} onChange={(e) => setStructForm({ ...structForm, heightFt: +e.target.value })} /> ft</label>
              <button className="btn" onClick={() => setMode("structure")}>Draw outline</button>
            </fieldset>
            <button className="btn ghost" onClick={() => setMode("clear")}>Mark something as removed</button>
          </div>
        )}
        {objects.length > 0 && (
          <ul className="obj-list">
            {objects.map((o) => (
              <li key={o.id}>
                <span>{o.type === "tree" ? `Tree, ${o.heightFt} ft tall, ${o.leaves}` : o.type === "structure" ? `${o.label}, ${o.heightFt} ft` : "Removed area"}</span>
                <button className="link" onClick={() => setObjects((all) => all.filter((x) => x.id !== o.id))}>Remove</button>
              </li>
            ))}
          </ul>
        )}
      </details>

      <details className="sub">
        <summary>Slope, climate, wind and soil</summary>
        {terrain.state === "loading" && <Busy text="Checking the ground…" />}
        {terrain.state === "error" && <p className="warn">Couldn&apos;t load elevation: {terrain.message}</p>}
        {tStats && (
          <>
            <h3>Slope</h3>
            <div className="stats">
              <Stat label="Average slope" value={`${fmt(tStats.avgSlopePct, 1)}%`} />
              <Stat label="Height change" value={`${fmt(tStats.maxFt - tStats.minFt, 1)} ft`} />
              <Stat label="Faces" value={tStats.facing ? cap(tStats.facing) : "Level"} />
            </div>
            <p className="muted small">{slopeAdvice(tStats.avgSlopePct)}{tStats.facing && ["south", "southeast", "southwest"].includes(tStats.facing) ? " A south-leaning slope warms up early in spring, which is a plus." : ""}</p>
            <p className="source">Bare-earth elevation from USGS 3DEP. Ground about {fmt(tStats.minFt)}–{fmt(tStats.maxFt)} ft above sea level.</p>
          </>
        )}
        {site.state === "loading" && <Busy text="Looking up climate, wind and soil…" />}
        {site.state === "error" && <p className="warn">Couldn&apos;t load site facts: {site.message}</p>}
        {s && (
          <>
            <h3>Hardiness zone</h3>
            {s.zone ? (
              <p><strong className="big">Zone {s.zone.zone}</strong> <span className="muted">· coldest winter nights average {s.zone.tempRangeF} °F</span></p>
            ) : (
              <p className="muted small">Not available for this spot.</p>
            )}
            <h3>Wind (growing season)</h3>
            {s.wind ? (
              <div className="wind">
                <WindRose wind={s.wind} />
                <div>
                  <p>Mostly from the <strong>{s.wind.prevailing}</strong>. Strongest from the <strong>{s.wind.strongest}</strong>.</p>
                  <p className="muted small">Calm {fmt(s.wind.calmPercent)}% of the time. A fence, hedge or trellis on the {s.wind.strongest} side shelters tall crops like tomatoes, corn and beans.</p>
                  <p className="source">{s.wind.stationName} weather station ({s.wind.station}), {fmt(s.wind.distanceMiles, 1)} mi away, {s.wind.period}. Dark = 10 mph and up.</p>
                </div>
              </div>
            ) : (
              <p className="muted small">No nearby weather station found.</p>
            )}
            <h3>Soil</h3>
            {s.soil && mainSoil ? (
              <>
                <p><strong>{cap(mainSoil.texture ?? mainSoil.name)}</strong>{mainSoil.drainage ? `, ${mainSoil.drainage.toLowerCase()}` : ""}</p>
                <p className="muted small">{soilAdvice(mainSoil)}</p>
                <p className="source">USDA NRCS soil survey: {s.soil.mapUnit}. Yards are often regraded, so a soil test from your county Extension office is worth doing before planting.</p>
              </>
            ) : (
              <p className="muted small">No soil survey data for this spot.</p>
            )}
          </>
        )}
      </details>
      {grid.state === "done" && grid.data.fromLidar && (
        <p className="source">Heights from USGS 3DEP lidar ({grid.data.project.replace(/_/g, " ")}, {grid.data.year || "date unknown"}). Sun path from SunCalc.</p>
      )}
    </>
  );
}
