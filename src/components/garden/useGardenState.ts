"use client";

import { sunnyPatches } from "@/lib/sunnypatch";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { fmt, measure, ringBbox, ringCenter, terrainStats, toMerc, uid } from "@/lib/geo";
import { clockOffsetHours, dayWindow, gridCorners, lightAt, pointSunSplit, prepare, SEASON_DATES, sunColor } from "@/lib/shade";
import { listSites, saveSite } from "@/lib/storage";
import { GARDEN_FILE_VERSION, LAST_WORK_STEP, openStepId, STEP_NAMES, type GardenFileV2 } from "@/lib/gardenFile";
import { cleanHarvest, emptyHarvest, hasHarvest, type HarvestRecord } from "../../lib/harvest";
import type { BedKind, LngLat, MyBed, Place, Road, Season, SiteData, SiteObject, SunStats, Terrain, TerrainStats, SurfaceGrid } from "@/lib/types";
import { rectAt } from "../HaveSteps";
import { familyOf, FAMILY_LABEL, ROTATION_YEARS } from "@/data/families";
import type { DraftApi, DrawMode } from "../MapView";
import type { ToolView } from "../GrowTools";
import { matOf, type BuildChoices } from "@/lib/buildOptions";
import type { GardenSite } from "@/lib/gardenTakeoff";
import { DEFAULT_BEES, type BeeState, type BeeTab } from "../BeesPanel";
import { DEFAULT_GOALS, type Goals } from "../GoalsStep";
import { sizeGarden } from "@/lib/sizing";
import { listAccountPlans, saveToAccount, useSession } from "../Account";
import { track } from "@/lib/supabase";
import { sunnierSpots } from "@/lib/bestspot";
import { bedsArea, bedSun, DEFAULT_BEDS, fitBeds, type BedOptions } from "@/lib/beds";
import { SITE } from "@/model/rules";
import { bedCapacity, planBeds, plantingsOf, squareKey, type Half, type Placements } from "@/lib/layout";
import { pickFit } from "@/model/plants";
import { cropVerdict } from "@/lib/sunfit";
import { CROPS, type Kind } from "@/data/crops";
import { LABEL, ROADS, SEASON_SHORT, YEAR, type Grid, type Load } from "./constants";
import { getJson, gridCenter, groundOnlyGrid, pickBeds, pointInPoly, ringInsideGrid } from "./helpers";

/**
 * All of the planner's shared state: what the person has entered, what has loaded, and what is
 * worked out from it. GardenApp calls this once and hands the result to every step through context.
 */
export function useGardenState(initialQuery?: string) {
  // ---------- core state ----------
  const [place, setPlace] = useState<Place | null>(null);
  const [flyTo, setFlyTo] = useState<{ center: LngLat; zoom: number; key: number; padLeft?: number; padBottom?: number } | null>(null);
  const [garden, setGarden] = useState<LngLat[] | null>(null);
  const [objects, setObjects] = useState<SiteObject[]>([]);
  const [imagery, setImagery] = useState<"usgs" | "esri">("usgs");
  const [mode, setMode] = useState<DrawMode>("idle");
  const [draftCount, setDraftCount] = useState(0);
  const draftRef = useRef<DraftApi | null>(null);
  const [shape, setShape] = useState<"rect" | "free">("rect");
  const [square, setSquare] = useState(true);
  const [editing, setEditing] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const [site, setSite] = useState<Load<SiteData>>({ state: "idle" });
  const [grid, setGrid] = useState<Load<Grid>>({ state: "idle" });
  const [terrain, setTerrain] = useState<Load<Terrain>>({ state: "idle" });
  const [season, setSeason] = useState<Season>("summer");
  const [sun, setSun] = useState<{ key: string; hours: Float32Array } | null>(null);
  const [sunBusy, setSunBusy] = useState(false);
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [sunBySeason, setSunBySeason] = useState<Partial<Record<Season, SunStats>>>({});

  const [profileId, setProfileId] = useState<string>(uid());
  const [profileName, setProfileName] = useState("");
  const [saved, setSaved] = useState<GardenFileV2[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [step, setStep] = useState(0);
  const [road, setRoad] = useState<Road | null>(null);
  const [myBeds, setMyBeds] = useState<MyBed[]>([]);
  const [bedKind, setBedKind] = useState<BedKind>("raised");
  const [bedSize, setBedSize] = useState({ w: 4, l: 8 });
  const [editBed, setEditBed] = useState<string | null>(null);
  const [bedOpts, setBedOpts] = useState<BedOptions>(DEFAULT_BEDS);
  const [picks, setPicks] = useState<string[]>([]);
  /** M12: halves the owner placed by hand (crop id) or kept open (null), keyed `${bed}-${half}`. */
  const [placements, setPlacements] = useState<Placements>({});
  const [goals, setGoals] = useState<Goals>(DEFAULT_GOALS);
  const [growTab, setGrowTab] = useState<ToolView>("week");
  const [view, setView] = useState<ToolView | null>(null);
  const [build, setBuild] = useState<BuildChoices>({ bed: "better", fence: "better", drip: true });
  const [sheets, setSheets] = useState(false);
  const [beesOpen, setBeesOpen] = useState(false);
  const [beeTab, setBeeTab] = useState<BeeTab>("flowers");
  const [bees, setBees] = useState<BeeState>(DEFAULT_BEES);
  const [harvest, setHarvest] = useState<HarvestRecord>(emptyHarvest);
  const [beeSheet, setBeeSheet] = useState(false);
  // The hive stand joins the build plan only when the person asks for it (Bees tab or Build step).
  const buildC = useMemo<BuildChoices>(() => ({ ...build, hives: bees.stand ? bees.hives || 1 : 0 }), [build, bees.stand, bees.hives]);
  const setBuildC = (c: BuildChoices) => { setBuild(c); if (!!c.hives !== !!bees.stand) setBees((b) => ({ ...b, stand: !!c.hives })); };
  useEffect(() => { if (beesOpen) track("tool_opened", "bees:" + beeTab); }, [beesOpen, beeTab]);
  const session = useSession();
  const [cloud, setCloud] = useState<GardenFileV2[]>([]);
  useEffect(() => { if (session) listAccountPlans().then(setCloud).catch(() => {}); else setCloud([]); }, [session]);
  useEffect(() => { track("step_reached", String(step + 1)); }, [step]);
  useEffect(() => { if (view) track("tool_opened", view); }, [view]);
  useEffect(() => { if (sheets) track("build_plan_opened"); }, [sheets]);
  const [kindFilter, setKindFilter] = useState<Kind | "all">("all");
  const panelRef = useRef<HTMLElement>(null);

  const [treeForm, setTreeForm] = useState({ heightFt: 30, widthFt: 20, leaves: "deciduous" as "deciduous" | "evergreen" });
  const [structForm, setStructForm] = useState({ heightFt: 6, label: "Fence" });

  useEffect(() => setSaved(listSites()), []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // ---------- choosing a location ----------
  const choosePlace = useCallback((p: Place, keep?: { garden: LngLat[] | null; objects: SiteObject[] }) => {
    setPlace(p);
    setFlyTo({ center: keep?.garden ? ringCenter(keep.garden) : [p.lon, p.lat], zoom: 19, key: Date.now() });
    setGarden(keep?.garden ?? null);
    setObjects(keep?.objects ?? []);
    setSun(null);
    setSunBySeason({});
    setTerrain({ state: "idle" });
    setMode("idle");
    setProfileName((n) => (keep ? n : p.label.split(",")[0]));
    setSite({ state: "loading" });
    getJson<SiteData>(`/api/site?lat=${p.lat}&lon=${p.lon}`)
      .then((d) => setSite({ state: "done", data: d }))
      .catch((e) => setSite({ state: "error", message: String(e.message ?? e) }));
    loadGrid(keep?.garden ? ringCenter(keep.garden) : [p.lon, p.lat]);
  }, []);  

  const gridReq = useRef(0);
  function loadGrid(center: LngLat) {
    const req = ++gridReq.current;
    setGrid({ state: "loading" });
    setSun(null);
    getJson<SurfaceGrid | { available: false }>(`/api/surface?lat=${center[1]}&lon=${center[0]}`)
      .then(async (d) => (d.available ? ({ ...d, fromLidar: true } as Grid) : await groundOnlyGrid(center)))
      .then((g) => req === gridReq.current && setGrid({ state: "done", data: g }))
      .catch((e) => req === gridReq.current && setGrid({ state: "error", message: String(e.message ?? e) }));
  }

  // ---------- drawing ----------
  const onRingComplete = (ring: LngLat[]) => {
    if (mode === "bed") {
      setMyBeds((b) => [...b, { id: uid(), n: b.length + 1, ring, center: ringCenter(ring), kind: bedKind, history: {} }]);
    } else if (mode === "garden") {
      setGarden(ring);
      setSunBySeason({});
    } else if (mode === "structure") {
      setObjects((o) => [...o, { id: uid(), type: "structure", ring, heightFt: structForm.heightFt, label: structForm.label || "Structure" }]);
    } else if (mode === "clear") {
      setObjects((o) => [...o, { id: uid(), type: "clear", ring }]);
    }
    setMode("idle");
  };
  const onPoint = (p: LngLat) => {
    if (mode === "pin") {
      setProfileId(uid());
      choosePlace({ label: `Dropped pin, ${p[1].toFixed(5)}, ${p[0].toFixed(5)}`, lat: p[1], lon: p[0] });
      return;
    }
    if (mode === "hive") {
      setBees((b) => ({ ...b, hive: p }));
      setMode("idle");
      return;
    }
    if (mode === "bedpoint") {
      const ring = rectAt(p, bedSize.w, bedSize.l);
      setMyBeds((b) => [...b, { id: uid(), n: b.length + 1, ring, center: p, kind: bedKind, history: {} }]);
      setMode("idle");
      return;
    }
    if (mode !== "tree") return;
    setObjects((o) => [...o, { id: uid(), type: "tree", at: p, ...treeForm }]);
    setMode("idle");
  };

  const measured = useMemo(() => (garden ? measure(garden) : null), [garden]);

  // Garden drawn: get terrain for it, and re-centre the shade grid if needed.
  useEffect(() => {
    if (!garden) return;
    setTerrain({ state: "loading" });
    getJson<Terrain>(`/api/terrain?bbox=${ringBbox(garden).join(",")}`)
      .then((t) => setTerrain({ state: "done", data: t }))
      .catch((e) => setTerrain({ state: "error", message: String(e.message ?? e) }));
    if (grid.state === "done" && !ringInsideGrid(garden, grid.data)) loadGrid(ringCenter(garden));
  }, [garden]); // eslint-disable-line react-hooks/exhaustive-deps

  const tStats: TerrainStats | null = useMemo(
    () => (garden && terrain.state === "done" ? terrainStats(terrain.data, garden) : null),
    [garden, terrain],
  );

  // ---------- sun hours (web worker) ----------
  const worker = useRef<Worker | null>(null);
  const jobId = useRef(0);
  useEffect(() => {
    worker.current = new Worker(new URL("../../lib/shade.worker.ts", import.meta.url));
    return () => worker.current?.terminate();
  }, []);

  const sunKey = grid.state === "done" ? `${grid.data.bounds.join()}|${season}|${JSON.stringify(objects)}` : "";
  useEffect(() => {
    if (grid.state !== "done" || !worker.current || !place) return;
    const id = ++jobId.current;
    setSunBusy(true);
    const g = grid.data;
    const c = gridCenter(g);
    worker.current.onmessage = (e: MessageEvent<{ id: number; hours?: Float32Array; error?: string }>) => {
      if (e.data.id !== jobId.current) return;
      setSunBusy(false);
      if (e.data.hours) setSun({ key: sunKey, hours: e.data.hours });
      else setToast("Couldn't work out sun hours: " + e.data.error);
    };
    worker.current.postMessage({
      id,
      input: {
        grid: { cols: g.cols, rows: g.rows, bounds: g.bounds, cell: g.cell, surface: g.surface, ground: g.ground, kind: g.kind },
        objects, lat: c[1], lon: c[0], season, year: YEAR,
      },
    });
  }, [sunKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const overlay = useMemo(() => {
    if (!sun || grid.state !== "done") return null;
    const g = grid.data;
    const canvas = document.createElement("canvas");
    canvas.width = g.cols;
    canvas.height = g.rows;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(g.cols, g.rows);
    sun.hours.forEach((h, i) => img.data.set(sunColor(h), i * 4));
    ctx.putImageData(img, 0, 0);
    return { url: canvas.toDataURL(), corners: gridCorners(g.bounds) };
  }, [sun, grid]);

  // ---------- sun study: shadows at one moment, with a time slider ----------
  const [study, setStudy] = useState(false);
  const [studyMin, setStudyMin] = useState<number | null>(null); // minutes after sunrise
  const [playing, setPlaying] = useState(false);
  const prepared = useMemo(() => {
    if (!study || grid.state !== "done") return null;
    const g = grid.data;
    return prepare({ grid: { cols: g.cols, rows: g.rows, bounds: g.bounds, cell: g.cell, surface: g.surface, ground: g.ground, kind: g.kind }, objects });
  }, [study, grid, objects]);
  const win = useMemo(() => {
    if (grid.state !== "done") return null;
    const c = gridCenter(grid.data);
    const w = dayWindow(season, YEAR, c[1], c[0]);
    if (!w.rise || !w.set) return null;
    return { rise: w.rise.getTime(), span: Math.round((w.set.getTime() - w.rise.getTime()) / 60000), lat: c[1], lon: c[0] };
  }, [grid, season]);
  const minute = win ? Math.min(win.span, studyMin ?? Math.round(win.span * 0.62)) : 0;
  useEffect(() => {
    if (!playing || !win) return;
    const t = setInterval(() => setStudyMin((m) => { const v = (m ?? Math.round(win.span * 0.62)) + 8; return v > win.span ? 0 : v; }), 110);
    return () => clearInterval(t);
  }, [playing, win]);
  const studyShot = useMemo(() => {
    if (!study || !prepared || !win || grid.state !== "done") return null;
    const g = grid.data;
    const light = lightAt(prepared, new Date(win.rise + minute * 60000), win.lat, win.lon, SEASON_DATES[season].leafOff);
    const canvas = document.createElement("canvas");
    canvas.width = g.cols; canvas.height = g.rows;
    const ctx = canvas.getContext("2d")!;
    const img = ctx.createImageData(g.cols, g.rows);
    let lit = 0, n = 0;
    const poly = garden ? garden.map(toMerc) : null;
    const step = (g.bounds[2] - g.bounds[0]) / g.cols;
    for (let i = 0; i < g.cols * g.rows; i++) {
      const v = light ? light[i] : 0;
      img.data.set(v >= 0.99 ? [255, 200, 120, 26] : [6, 24, 34, Math.round(150 * (1 - v)) + 20], i * 4);
      if (poly) {
        const r = Math.floor(i / g.cols), c = i % g.cols;
        if (pointInPoly(g.bounds[0] + (c + 0.5) * step, g.bounds[3] - (r + 0.5) * step, poly)) { n++; lit += v; }
      }
    }
    ctx.putImageData(img, 0, 0);
    // soften the 1 m cells so shadow edges read as shadows, not pixels
    const K = 4, big = document.createElement("canvas");
    big.width = g.cols * K; big.height = g.rows * K;
    const bx = big.getContext("2d")!;
    bx.imageSmoothingEnabled = true; bx.filter = `blur(${K * 0.6}px)`;
    bx.drawImage(canvas, 0, 0, big.width, big.height);
    const clock = new Date(win.rise + minute * 60000 + clockOffsetHours(win.lon) * 3600000);
    const h = clock.getUTCHours(), mm = clock.getUTCMinutes();
    return {
      overlay: { url: big.toDataURL(), corners: gridCorners(g.bounds) },
      litPct: n ? Math.round((lit / n) * 100) : null,
      time: `${((h + 11) % 12) + 1}:${String(mm).padStart(2, "0")}`, ampm: h < 12 ? "AM" : "PM",
    };
  }, [study, prepared, win, minute, grid, garden, season]);

  const sunStats: SunStats | null = useMemo(() => {
    if (!sun || !garden || grid.state !== "done") return null;
    const g = grid.data;
    const poly = garden.map(toMerc);
    const step = (g.bounds[2] - g.bounds[0]) / g.cols;
    let n = 0, sum = 0, full = 0, part = 0, shade = 0;
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      if (!pointInPoly(g.bounds[0] + (c + 0.5) * step, g.bounds[3] - (r + 0.5) * step, poly)) continue;
      const h = sun.hours[r * g.cols + c];
      n++; sum += h;
      if (h >= 6) full++; else if (h >= 4) part++; else shade++;
    }
    if (!n) return null;
    return { avgHours: sum / n, full: (full / n) * 100, part: (part / n) * 100, shade: (shade / n) * 100 };
  }, [sun, garden, grid]);

  useEffect(() => {
    if (sunStats) setSunBySeason((s) => ({ ...s, [season]: sunStats }));
  }, [sunStats]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- sunnier spots nearby (sun step) ----------
  const spotResult = useMemo(() => {
    if (step !== 1 || !sun || !garden || grid.state !== "done" || sun.key !== sunKey || !place || !sunStats) return null;
    // Already mostly full sun: nothing worth moving for.
    if (sunStats.full >= 80) return { current: sunStats.avgHours, spots: [], fullSun: true };
    return { ...sunnierSpots(grid.data, objects, place.lat, place.lon, sun.hours, garden, { radiusM: 20, max: 3 }) ?? { current: sunStats.avgHours, spots: [] }, fullSun: false };
  }, [step, sun, garden, grid, sunKey, objects, place, sunStats]);
  // M16 low-sun path, step 2: open patches with 6 hours of sun anywhere in the measured area (only while the Low sun tab is open).
  const patchesOn = (step === 7 && growTab === "lowsun") || view === "lowsun";
  const patches = useMemo(() => {
    if (!patchesOn || !sun || !garden || grid.state !== "done" || sun.key !== sunKey || !place) return null;
    return sunnyPatches(grid.data, objects, place.lat, place.lon, sun.hours, garden);
  }, [patchesOn, sun, garden, grid, sunKey, objects, place]);
  const patchSpots = useMemo(() => (patches ?? []).map((p) => ({ id: p.id, ring: p.ring, center: p.center, label: `${p.id} · ${fmt(p.hours, 1)} hrs` })), [patches]);
  const mapSpots = useMemo(() => (editing || !spotResult ? [] : spotResult.spots.map((s) => ({ ...s, label: `${s.id} · ${fmt(s.avg, 1)} hrs` }))), [spotResult, editing]);

  // ---------- beds, plants, layout ----------
  // The layout leaves the path in from the gate: gate width + 6 in (Jason 12/8 card; M13 Q7).
  const layoutOpts = useMemo<BedOptions>(() => ({ ...bedOpts, gateGapFt: Math.max(0, (SITE.defaultGateClear + SITE.gatePathExtra.value) / 12 - bedOpts.pathFt) }), [bedOpts]);
  const fitAll = useMemo(() => (garden ? fitBeds(garden, layoutOpts) : null), [garden, layoutOpts]);
  const allCols = useMemo(() => (garden ? fitBeds(garden, { ...layoutOpts, walkways: [] }) : null), [garden, layoutOpts]);
  const allSuns = useMemo(() => {
    if (!fitAll || !sun || grid.state !== "done" || sun.key !== sunKey) return null;
    return fitAll.beds.map((b) => bedSun(b, sun.hours, grid.data));
  }, [fitAll, sun, grid, sunKey]);
  // How much garden the household needs (step 3), and the sunniest beds that cover it.
  const size = useMemo(() => sizeGarden(picks, goals.people, goals.use), [picks, goals.people, goals.use]);
  const wantBeds = goals.fill || !picks.length ? Infinity : goals.beds ?? size.recommended;
  const { fit, bedSuns } = useMemo(() => {
    if (!fitAll || wantBeds >= fitAll.beds.length) return { fit: fitAll, bedSuns: allSuns };
    const keep = pickBeds(fitAll.beds, allSuns, wantBeds);
    return {
      fit: { ...fitAll, beds: keep.map((i, k) => ({ ...fitAll.beds[i], n: k + 1 })) },
      bedSuns: allSuns ? keep.map((i) => allSuns[i]) : null,
    };
  }, [fitAll, allSuns, wantBeds]);
  // When only some of the beds that fit are built, the fence and drip wrap just those beds.
  const area = useMemo(() => {
    if (!garden || !fit || !fitAll || fit.beds.length >= fitAll.beds.length || !fit.beds.length) return garden;
    return bedsArea(fit.beds, fit.angle, bedOpts.edgeFt ?? 1.5);
  }, [garden, fit, fitAll, bedOpts.edgeFt]);
  const bedRows = useMemo(() => (fit ? fit.beds.map((b, i) => ({ n: b.n, sun: bedSuns?.[i] ?? null })) : []), [fit, bedSuns]);
  const bestSun = bedSuns?.length ? Math.max(...bedSuns.map((h) => h ?? 0)) : sunStats?.avgHours ?? null;
  const frost = site.state === "done" ? site.data.frost ?? null : null;
  const siteState = site.state === "done" ? site.data.state ?? null : null;
  // M11: what the construction model's takeoff needs about this garden besides its outline, beds and choices.
  const baseSite = useMemo<GardenSite>(() => ({
    id: profileId, name: profileName.trim() || place?.label.split(",")[0] || "My garden",
    state: place?.state ?? siteState ?? undefined, county: site.state === "done" ? site.data.county : undefined, zip: place?.zip,
    bedWidthFt: bedOpts.widthFt, bedLengthFt: bedOpts.lengthFt,
  }), [profileId, profileName, place, siteState, site, bedOpts.widthFt, bedOpts.lengthFt]);
  // ---------- returning gardener road: the beds they already have ----------
  const have = road === "have";
  const mySuns = useMemo(() => {
    if (!have || !sun || grid.state !== "done" || sun.key !== sunKey) return null;
    return myBeds.map((b) => bedSun(b, sun.hours, grid.data));
  }, [have, myBeds, sun, grid, sunKey]);
  // Perennial patches stay as they are, so only the other beds are planned.
  const annual = useMemo(() => myBeds.map((b, i) => ({ b, h: mySuns?.[i] ?? null })).filter((x) => x.b.kind !== "perennial"), [myBeds, mySuns]);
  const haveRows = useMemo(() => annual.map((x) => ({ n: x.b.n, sun: x.h })), [annual]);
  // Families grown in each bed over the last few years.
  const recent = useMemo(() => {
    const out = new Map<number, Map<string, number>>(); // bed n -> family -> latest year
    for (const b of myBeds) {
      const m = new Map<string, number>();
      for (const [y, crops] of Object.entries(b.history)) {
        const yr = +y;
        if (yr >= YEAR || yr < YEAR - ROTATION_YEARS) continue;
        for (const id of crops) { const f = familyOf(id); if (f && (m.get(f) ?? 0) < yr) m.set(f, yr); }
      }
      out.set(b.n, m);
    }
    return out;
  }, [myBeds]);
  const oneTankBeds = matOf(buildC.mat) === "tank" && buildC.tanks === 1;
  const plan = useMemo(() => have
    ? planBeds(haveRows, picks, { fixed: placements, oneTankBeds, avoid: (n, c) => { const f = familyOf(c.id); return !c.perennial && !!f && !!recent.get(n)?.has(f); } })
        : planBeds(bedRows, picks, { fixed: placements, oneTankBeds }), [have, haveRows, bedRows, picks, recent, placements, oneTankBeds]);
  const plantSuns = have ? annual.map((x) => x.h) : bedSuns;
  const plantBest = have ? (plantSuns?.length ? Math.max(...plantSuns.map((h) => h ?? 0)) : null) : bestSun;
  // M12: one sun-fit answer per pick (the model's I-PICKS check) and per-bed capacity, from the same plan.
  const plantings = useMemo(() => plantingsOf(plan), [plan]);
  const bedSunRows = useMemo(() => plan.beds.map((b) => ({ bed: b.n, hours: b.sun })), [plan]);
  const fits = useMemo(() => new Map(pickFit(CROPS.map((c) => c.id), plantings, bedSunRows).map((f) => [f.crop, f])), [plantings, bedSunRows]);
  const capacity = useMemo(() => bedCapacity(plan), [plan]);
  const fitOf = useCallback((id: string) => cropVerdict(CROPS.find((c) => c.id === id)!, fits.get(id), frost?.frostFreeDays ?? null), [fits, frost]);
  const gardenSite = useMemo<GardenSite>(() => ({
    ...baseSite,
    plants: { picks, bedSun: bedSunRows, plantings, names: Object.fromEntries(CROPS.map((c) => [c.id, c.name.split(" /")[0].replace(" (flower)", "")])) },
  }), [baseSite, picks, bedSunRows, plantings]);
  const placeCrop = (bed: number, half: Half, crop: string | null | undefined) => setPlacements((p) => {
    const k = squareKey(bed, half), next = { ...p };
    if (crop === undefined) delete next[k];   // back to the planner's choice
    else {
      // A crop placed by hand lives in one half: clear its other hand placements so it moves, not copies.
      if (crop) for (const [key, v] of Object.entries(next)) if (v === crop) delete next[key];
      next[k] = crop;
    }
    return next;
  });
  const lastYearByBed = useMemo(() => {
    if (!have) return null;
    const m = new Map<number, string>();
    for (const b of myBeds) {
      const fams = [...(recent.get(b.n)?.entries() ?? [])].sort((a, z) => z[1] - a[1]).map(([f, y]) => `${FAMILY_LABEL[f as keyof typeof FAMILY_LABEL]} ${y}`);
      if (fams.length) m.set(b.n, fams.join(", "));
    }
    return m;
  }, [have, myBeds, recent]);
  // Frame the garden in the map area beside the panel when moving past step 1.
  const framed = useRef<string>("");
  useEffect(() => {
    if (!garden || step < 1) return;
    const key = JSON.stringify([garden, mapSpots.map((m) => m.id + m.center.join())]);
    if (framed.current === key) return;
    framed.current = key;
    // Include any suggested spots so they're on screen too.
    const pts = [...garden, ...mapSpots.flatMap((m) => m.ring)];
    const lat = ringCenter(garden)[1];
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const wM = Math.max((Math.max(...xs) - Math.min(...xs)) * 111320 * Math.cos((lat * Math.PI) / 180), (Math.max(...ys) - Math.min(...ys)) * 110574, 5);
    const phone = window.innerWidth <= 760;
    const target = mapSpots.length ? (phone ? 300 : 620) : phone ? 200 : 360; // width on screen, px
    const zoom = Math.max(17, Math.min(20, Math.log2((156543.03 * Math.cos((lat * Math.PI) / 180) * target) / wM)));
    const center: LngLat = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    setFlyTo({ center: mapSpots.length ? center : ringCenter(garden), zoom, key: Date.now(), padLeft: phone ? 0 : 440, padBottom: phone ? Math.round(window.innerHeight * 0.56) : 0 });
  }, [garden, step, mapSpots]);

  const mapBeds = useMemo(() => {
    if (have) {
      if (![9, 10, 4, 5].includes(step)) return [];
      return myBeds.flatMap((b, i) => {
        if (step === 9 && b.id === editBed) return [];
        const h = mySuns?.[i];
        const sq = plan.beds.find((x) => x.n === b.n);
        const low = h != null && (step === 5 && sq ? sq.north.lowSun || sq.south.lowSun : b.kind !== "perennial" && h < 6);
        return [{ n: b.n, ring: b.ring, center: b.center, label: `${b.n}`, tone: (b.kind === "perennial" ? "walk" : low ? "low" : "ok") as "ok" | "low" | "walk" }];
      });
    }
    if (!fit || step < 2 || step > 6) return [];
    return fit.beds.map((b, i) => {
      const h = bedSuns?.[i];
      const sq = plan.beds[i];
      const low = h != null && (step >= 5 && sq ? sq.north.lowSun || sq.south.lowSun : h < 6);
      return { n: b.n, ring: b.ring, center: b.center, label: `${b.n}`, tone: (low ? "low" : "ok") as "ok" | "low" };
    });
  }, [have, myBeds, mySuns, fit, bedSuns, plan, step, editBed]);

  // ---------- bees: hive spot on the map, and its sun ----------
  const hiveRing = useMemo(() => (bees.hive ? rectAt(bees.hive, 6, 1.83) : null), [bees.hive]);
  const hiveSpots = useMemo(() => (bees.hive && hiveRing ? [{ id: "hive", ring: hiveRing, center: [bees.hive[0], bees.hive[1] + 3 / 110574] as LngLat, label: "Hive stand" }] : []), [bees.hive, hiveRing]);
  const hiveRings = useMemo(() => {
    if (!bees.hive) return [];
    const [lon, lat] = bees.hive;
    return [25, 50].map((ft) => {
      const r = ft * 0.3048, kx = 111320 * Math.cos((lat * Math.PI) / 180);
      const ring: LngLat[] = Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * 2 * Math.PI; return [lon + (r * Math.sin(a)) / kx, lat + (r * Math.cos(a)) / 110574]; });
      return { ring, label: `${ft} ft`, at: [lon, lat + r / 110574] as LngLat };
    });
  }, [bees.hive]);
  const hivePrep = useMemo(() => {
    if (!beesOpen || !bees.hive || grid.state !== "done") return null;
    const g = grid.data;
    return prepare({ grid: { cols: g.cols, rows: g.rows, bounds: g.bounds, cell: g.cell, surface: g.surface, ground: g.ground, kind: g.kind }, objects });
  }, [beesOpen, bees.hive, grid, objects]);
  const hiveSun = useMemo(() => {
    if (!bees.hive || !hiveRing || grid.state !== "done" || !sun) return null;
    const avg = bedSun({ ring: hiveRing, center: bees.hive }, sun.hours, grid.data);
    const split = hivePrep ? pointSunSplit(hivePrep, grid.data.bounds, bees.hive, season, YEAR) : null;
    return { avg, am: split?.am ?? null, pm: split?.pm ?? null, season: SEASON_SHORT[season].toLowerCase() };
  }, [bees.hive, hiveRing, grid, sun, hivePrep, season]);
  const flyToHive = () => {
    const c = bees.hive ?? (garden ? ringCenter(garden) : place ? [place.lon, place.lat] as LngLat : null);
    if (!c) return;
    const phone = window.innerWidth <= 760;
    setFlyTo({ center: c, zoom: 19.5, key: Date.now(), padLeft: phone ? 0 : 560, padBottom: phone ? Math.round(window.innerHeight * 0.56) : 0 });
  };

  // ---------- saving (garden file v2, M10) ----------
  // Saved progress (M7b): before the first save the plan lives only in this tab. After it (or after opening a
  // saved plan) every change saves by itself, to this browser and, when signed in, to the account.
  const [createdAt, setCreatedAt] = useState<string | null>(null);
  // The id of the plan that is saved; a new address starts a new, unsaved plan.
  const [savedId, setSavedId] = useState<string | null>(null);
  const savedOnce = savedId === profileId;
  const [finished, setFinished] = useState(false);
  const [saveState, setSaveState] = useState<"unsaved" | "saving" | "saved" | "offline">("unsaved");
  const [savedAtMs, setSavedAtMs] = useState<number | null>(null);
  // The step to come back to: the last one worked on, never Save itself.
  const [workStep, setWorkStep] = useState(0);
  useEffect(() => { if (step !== 8) setWorkStep(step); if (step === LAST_WORK_STEP) setFinished(true); }, [step]);
  useEffect(() => {
    if (profileId === savedId) return;
    setFinished(step === LAST_WORK_STEP); setCreatedAt(null); setSaveState("unsaved"); setSavedAtMs(null);
  }, [profileId]); // eslint-disable-line react-hooks/exhaustive-deps

  const buildProfile = (): GardenFileV2 | null => {
    if (!place) return null;
    const savedAt = new Date().toISOString();
    return {
      schemaVersion: GARDEN_FILE_VERSION,
      id: profileId,
      name: profileName.trim() || place.label.split(",")[0],
      savedAt,
      createdAt: createdAt ?? savedAt,
      progress: { step: STEP_NAMES[workStep], finished },
      place, garden, objects, imagery,
      beds: bedOpts, picks, build: buildC, goals,
      ...(Object.keys(placements).length ? { placements } : {}),
      ...(hasHarvest(harvest) ? { harvest } : {}),
      bees: bees.hives || bees.stand || bees.plants.length || bees.hive ? bees : undefined,
      road: road ?? undefined,
      // Record this year's plan in each bed's history, so next year's rotation fills in by itself.
      myBeds: have ? myBeds.map((b) => {
        const sq = plan.beds.find((x) => x.n === b.n);
        const crops = sq ? [...new Set([sq.north.crop?.id, sq.south.crop?.id].filter(Boolean) as string[])] : [];
        return crops.length ? { ...b, history: { ...b.history, [String(YEAR)]: crops } } : b;
      }) : myBeds.length ? myBeds : undefined,
      summary: {
        areaSqFt: measured?.areaSqFt,
        perimeterFt: measured?.perimeterFt,
        terrain: tStats,
        sun: sunBySeason,
        site: site.state === "done" ? site.data : null,
      },
    };
  };

  /** Write the plan to this browser, then the account. Returns false when the account didn't take it. */
  const pendingCloud = useRef(false);
  const persist = async (p: GardenFileV2, quiet: boolean) => {
    saveSite(p);
    setSaved(listSites());
    if (!createdAt) setCreatedAt(p.createdAt);
    setSavedId(p.id);
    setSavedAtMs(Date.now());
    if (!session) { setSaveState("saved"); return true; }
    try {
      await saveToAccount(p, session.user.id, quiet);
      pendingCloud.current = false;
      setSaveState("saved");
      setCloud(await listAccountPlans());
      return true;
    } catch {
      // Offline or the account didn't answer: the change waits in this browser and goes up on the next save.
      pendingCloud.current = true;
      setSaveState("offline");
      return false;
    }
  };

  const onSave = async () => {
    const p = buildProfile();
    if (!p) return;
    lastKey.current = inputKey;
    const ok = await persist(p, false);
    if (session) {
      setToast(ok ? `Saved “${p.name}” to your account` : `Saved “${p.name}” in this browser. Your account didn't respond, so try again later.`);
    } else {
      track("plan_saved", "browser");
      setToast(`Saved “${p.name}” in this browser`);
    }
  };

  // Everything the person has entered (not what is worked out from it). A change here is what autosaves.
  const inputKey = place ? JSON.stringify([profileId, profileName, place, garden, objects, imagery, bedOpts, picks, placements, buildC, goals, bees, harvest, road, myBeds, workStep, finished]) : "";
  const lastKey = useRef<string | null>(null);
  const baseline = useRef(false);
  useEffect(() => {
    if (!savedOnce || !inputKey) return;
    // Just opened a saved plan: what's on screen is what's saved.
    if (baseline.current) { baseline.current = false; lastKey.current = inputKey; return; }
    if (inputKey === lastKey.current && !pendingCloud.current) return;
    setSaveState("saving");
    const t = setTimeout(() => {
      const p = buildProfile();
      if (!p) return;
      lastKey.current = inputKey;
      persist(p, true);
    }, 1200);
    return () => clearTimeout(t);
  }, [inputKey, savedOnce]); // eslint-disable-line react-hooks/exhaustive-deps
  // Back online: send what waited in the browser.
  useEffect(() => {
    const up = () => { if (pendingCloud.current && savedOnce) { const p = buildProfile(); if (p) persist(p, true); } };
    window.addEventListener("online", up);
    return () => window.removeEventListener("online", up);
  });

  /** Finish later: save now and say where the plan will open. Before the first save, go to the Save step. */
  const finishLater = async () => {
    if (!savedOnce) { show(8); return; }
    const p = buildProfile();
    if (!p) return;
    lastKey.current = inputKey;
    await persist(p, true);
    setToast(finished ? `Saved “${p.name}”` : `Saved at ${LABEL[workStep]}. Next time you open “${p.name}”, the planner starts right here.`);
  };

  const onOpen = (p: GardenFileV2) => {
    setProfileId(p.id);
    setProfileName(p.name);
    setImagery(p.imagery ?? "usgs");
    setBedOpts({ ...DEFAULT_BEDS, ...(p.beds ?? {}) });
    setPicks(p.picks ?? []);
    setPlacements(p.placements ?? {});
    setGoals({ ...DEFAULT_GOALS, ...(p.goals ?? {}) });
    if (p.build) setBuild(p.build as BuildChoices);
    setBees({ ...DEFAULT_BEES, ...(p.bees ?? {}) });
    setHarvest(p.harvest ? cleanHarvest(p.harvest) : emptyHarvest());
    choosePlace(p.place, { garden: p.garden, objects: p.objects ?? [] });
    const r: Road | null = p.road ?? (p.garden ? "new" : null);
    setRoad(r);
    setMyBeds(p.myBeds ?? []);
    setCreatedAt(p.createdAt);
    setFinished(p.progress.finished);
    const at = openStepId(p);
    setStep(at);
    setWorkStep(at === 8 ? 0 : at);
    setSavedId(p.id);
    setSaveState("saved");
    setSavedAtMs(Date.parse(p.savedAt) || null);
    baseline.current = true;
  };
  const fileInput = useRef<HTMLInputElement>(null);

  const drawing = mode !== "idle";
  // On phones, tuck the panel away while drawing or adjusting so the map has room; bring it back after.
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia("(max-width: 760px)").matches) return;
    setCollapsed(drawing || editing);
  }, [drawing, editing]);
  const rectMode = (mode === "garden" || mode === "bed") && shape === "rect";
  const s = site.state === "done" ? site.data : null;
  const mainSoil = s?.soil?.components.find((c) => c.texture) ?? s?.soil?.components[0];

  const steps = ROADS[road ?? "new"];
  const pos = Math.max(0, steps.indexOf(step));
  const hasBeds = myBeds.length > 0;
  const reachedNew = [true, !!garden, !!garden, !!garden, !!garden, !!garden, !!garden, true, !!place];
  const reachedOf = (i: number) => have ? ({ 0: true, 9: !!place, 10: hasBeds, 4: hasBeds, 5: hasBeds, 7: true, 8: !!place } as Record<number, boolean>)[i] ?? false : reachedNew[i] ?? false;
  const show = (i: number) => { setBeesOpen(false); setView(null); setEditBed(null); setStep(i); setMode("idle"); setEditing(false); panelRef.current?.scrollTo({ top: 0 }); };
  const go = (i: number) => { if (reachedOf(i)) show(i); };
  const nextStep = steps[pos + 1];
  const nextOk = nextStep != null && reachedOf(nextStep);
  // Zoom in close enough to trace a 4 ft bed when the returning gardener starts tracing.
  const toBeds = () => {
    show(9);
    if (place && !myBeds.length) {
      const phone = window.innerWidth <= 760;
      setFlyTo({ center: [place.lon, place.lat], zoom: 20.5, key: Date.now(), padLeft: phone ? 0 : 440, padBottom: phone ? Math.round(window.innerHeight * 0.56) : 0 });
    }
  };
  const pickRoad = (r: Road) => { setRoad(r); track("road_picked", r); if (r === "have") toBeds(); };

  return {
    initialQuery,
    place, setPlace, flyTo, setFlyTo, garden, setGarden, objects, setObjects, imagery, setImagery,
    mode, setMode, draftCount, setDraftCount, draftRef, shape, setShape, square, setSquare, editing,
    setEditing, collapsed, setCollapsed, site, setSite, grid, setGrid, terrain, setTerrain, season,
    setSeason, sun, setSun, sunBusy, setSunBusy, overlayVisible, setOverlayVisible, sunBySeason, setSunBySeason, profileId,
    setProfileId, profileName, setProfileName, saved, setSaved, toast, setToast, step, setStep, road,
    setRoad, myBeds, setMyBeds, bedKind, setBedKind, bedSize, setBedSize, editBed, setEditBed, bedOpts,
    setBedOpts, picks, setPicks, goals, setGoals, growTab, setGrowTab, view, setView, build,
    setBuild, sheets, setSheets, beesOpen, setBeesOpen, beeTab, setBeeTab, bees, setBees, beeSheet, harvest, setHarvest,
    setBeeSheet, buildC, setBuildC, session, cloud, setCloud, kindFilter, setKindFilter, panelRef, treeForm,
    setTreeForm, structForm, setStructForm, choosePlace, loadGrid, onRingComplete, onPoint, measured, tStats, sunKey,
    overlay, study, setStudy, studyMin, setStudyMin, playing, setPlaying, win, minute, studyShot,
    sunStats, spotResult, mapSpots, patches, patchSpots, fitAll, allCols, allSuns, size, wantBeds, fit, bedSuns,
    area, bedRows, bestSun, frost, siteState, gardenSite, have, mySuns, annual, haveRows, recent,
    plan, plantSuns, plantBest, lastYearByBed, placements, setPlacements, placeCrop, plantings, fits, fitOf, capacity, mapBeds, hiveRing, hiveSpots, hiveRings, hiveSun, flyToHive,
    savedOnce, saveState, savedAtMs, finishLater, finished, workStep,
    buildProfile, onSave, onOpen, fileInput, drawing, rectMode, s, mainSoil, steps, pos,
    hasBeds, reachedOf, show, go, nextStep, nextOk, toBeds, pickRoad,
  };
}

export type GardenState = ReturnType<typeof useGardenState>;
