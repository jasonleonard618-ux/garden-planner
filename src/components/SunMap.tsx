"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { fmt } from "@/lib/geo";
import { sunnyPatches } from "@/lib/sunnypatch";
import { cardText, headline, townOf } from "@/lib/sunmap";
import { drawSunCard } from "@/lib/sunCard";
import { track } from "@/lib/supabase";
import "../styles/m8-planner.css";
import "../styles/m8-topbar.css";
import { GardenContext } from "./garden/context";
import { useGardenState } from "./garden/useGardenState";
import { AddressSearch } from "./garden/AddressSearch";
import { MapArea } from "./garden/MapArea";
import { SEASONS, SEASON_SHORT } from "./garden/constants";
import { SEASON_DATES } from "@/lib/shade";
import { Busy } from "./garden/ui";
import { uid } from "@/lib/geo";

/**
 * The free sun map for strangers (M16 part 2). One screen: an address, a season, the sun heat map, the best open spot and a card to share.
 * It uses the planner's own sun engine, with no outline to draw and nothing saved. The planner is one tap away.
 */
export default function SunMap({ initialQuery, source }: { initialQuery?: string; source?: string }) {
  const garden = useGardenState(initialQuery);
  const { place, grid, sun, sunBusy, season, setSeason, objects, setStep, choosePlace, setProfileId, setMode, mode, overlayVisible, setOverlayVisible, overlay, site } = garden;
  const sunKey = grid.state === "done" ? `${grid.data.bounds.join()}|${season}|${JSON.stringify(objects)}` : "";
  useEffect(() => { setStep(1); }, [setStep]);
  useEffect(() => { track("sun_map_opened", source ?? "direct"); }, [source]);
  useEffect(() => { if (place) track("sun_map_address", source ?? "direct"); }, [place, source]);

  // Open patches around the pin, at least 5 hours. The pin stands in for the garden outline the planner would use.
  const patches = useMemo(() => {
    if (!sun || !place || grid.state !== "done" || sun.key !== sunKey) return null;
    const [x, y] = [place.lon, place.lat], d = 0.00001;
    const pin: [number, number][] = [[x - d, y - d], [x + d, y - d], [x + d, y + d], [x - d, y + d]];
    return sunnyPatches(grid.data, objects, place.lat, place.lon, sun.hours, pin, { radiusM: 40, max: 3 });
  }, [sun, place, grid, sunKey, objects]);
  const patchSpots = useMemo(() => (patches ?? []).map((p) => ({ id: p.id, ring: p.ring, center: p.center, label: `${p.id} · ${fmt(p.hours, 1)} hrs` })), [patches]);
  const head = headline(patches);
  const town = place ? townOf(place.label, place.state ?? (site.state === "done" ? site.data.state : undefined)) : null;
  const text = cardText(head.hours, SEASON_SHORT[season], town);
  const [withMap, setWithMap] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function makeCard(copy: boolean) {
    const c = await drawSunCard(text, { mapUrl: withMap ? overlay?.url : null });
    if (copy) {
      await navigator.clipboard?.writeText("https://lightloam.com/sun?s=share").then(() => setNote("Link copied."), () => setNote("Couldn't copy. The link is lightloam.com/sun?s=share"));
      track("sun_card", "copy");
      return;
    }
    const a = document.createElement("a");
    a.download = "my-sun.png"; a.href = c.toDataURL("image/png"); a.click();
    setNote("Card saved. It shows your town, not your street.");
    track("sun_card", "download");
  }

  const value = useMemo(() => ({ ...garden, patchSpots, step: 1 }), [garden, patchSpots]);
  return (
    <GardenContext.Provider value={value}>
      <div className="app">
        <header className="topbar">
          <Link className="brand" href="/?intro=0" aria-label="Hortara home">
            <span className="brand-hortara">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/hortara-mark.svg" width={28} height={28} alt="" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/brand/hortara-wordmark.svg" style={{ height: 34, width: "auto" }} alt="Hortara" />
            </span>
          </Link>
          <span className="step-l" style={{ marginLeft: "auto" }}>Free sun map</span>
        </header>
        <MapArea />
        <aside className="panel glass">
          <h1 className="title">{!place ? "How much sun does your yard get?" : "Your sun"}</h1>
          <p className="lede">{!place ? "Type an address. We read the government height survey for trees and roofs, then trace the sun across the day." : place.label.split(",").slice(0, 3).join(",")}</p>
          <AddressSearch initial={place ? undefined : initialQuery} onPick={(p) => { setProfileId(uid()); choosePlace(p); }} onDropPin={() => setMode("pin")} />
          {mode === "pin" && <div className="draw-help"><p>Tap your yard on the map. Zoom in first if you need to.</p><button className="btn ghost" onClick={() => setMode("idle")}>Cancel</button></div>}
          {place && (
            <>
              <div className="tabs" role="tablist" aria-label="Season">
                {SEASONS.map((k) => (
                  <button key={k} role="tab" aria-selected={season === k} className={season === k ? "tab on" : "tab"} onClick={() => setSeason(k)}>{SEASON_SHORT[k]}</button>
                ))}
              </div>
              <p className="muted small">{SEASON_DATES[season].label}</p>
            </>
          )}
          {place && grid.state === "loading" && <Busy text="Measuring trees and buildings near you…" />}
          {place && grid.state === "error" && <p className="warn">Couldn&apos;t load height data ({grid.message}). Try a nearby address.</p>}
          {place && grid.state === "done" && !grid.data.fromLidar && <p className="warn">No height survey covers this spot yet, so trees and buildings aren&apos;t counted and the numbers will read too sunny. The planner lets you add them by hand.</p>}
          {place && grid.state === "done" && sunBusy && <Busy text="Tracing the sun across your yard…" />}
          {place && grid.state === "done" && !sunBusy && patches && (
            <>
              <p><strong className="big">{head.hours != null ? `${fmt(head.hours, 1)} hrs` : "Under 5 hrs"}</strong></p>
              <p className="small">{head.text}</p>
              <label className="check"><input type="checkbox" checked={overlayVisible} onChange={(e) => setOverlayVisible(e.target.checked)} /> Show sun map</label>
              <p className="muted small">Dashed boxes are open patches (no roof or tree over 3 ft). We don&apos;t know your property lines, so check each one is yours to use.</p>
              <section className="spots">
                <h3>Share your sun</h3>
                <p className="muted small">Makes a picture with your number and your town. No street, no house number.</p>
                <label className="check"><input type="checkbox" checked={withMap} onChange={(e) => setWithMap(e.target.checked)} /> Include the sun map picture</label>
                <div className="row">
                  <button className="btn primary" onClick={() => makeCard(false)}>Download card</button>
                  <button className="btn" onClick={() => makeCard(true)}>Copy link</button>
                </div>
                {note && <p className="muted small" role="status">{note}</p>}
              </section>
              <div className="row" style={{ marginTop: 12 }}>
                <Link className="btn primary pill" href={`/plan?q=${encodeURIComponent(place.label)}`}>Plan a garden here</Link>
              </div>
            </>
          )}
          <p className="source">Heights from USGS 3DEP lidar where a survey covers the area. Sun path from SunCalc. Sun hours are direct sun on a typical day of the season shown, an estimate.</p>
        </aside>
      </div>
    </GardenContext.Provider>
  );
}
