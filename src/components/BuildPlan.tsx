"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { Bed } from "@/lib/beds";
import type { Plan } from "@/lib/layout";
import { MATS, matOf, BED_TIERS, FENCE_TIERS, type BuildChoices, type HirePart, type Tier } from "@/lib/buildOptions";
import { HIRE } from "./build/optionStats";
import { gardenTakeoff, type FenceView, type GardenSite, type GardenTakeoff } from "@/lib/gardenTakeoff";
import { SRC } from "@/data/sources";
import { Plant, plantStyle } from "./PlantArt";
import { CROPS } from "@/data/crops";
import type { LngLat } from "@/lib/types";

const usd = (n: number) => n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 });
/** Line items and subtotals keep cents so they add up to the takeoff; only the total is rounded (once, in the takeoff adapter). */
export const usd2 = (n: number) => n.toLocaleString(undefined, { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ftIn = (ft: number) => { const f = Math.floor(ft + 1e-6); const i = Math.round((ft - f) * 12); return i === 12 ? `${f + 1}'-0"` : `${f}'-${i}"`; };

export type { BuildChoices };

/** M11: every count and dollar comes from the construction model's takeoff (src/lib/gardenTakeoff.ts). */
export function useBuild(site: GardenSite, garden: LngLat[] | null, beds: Bed[], c: BuildChoices): GardenTakeoff | null {
  return useMemo(() => (garden ? gardenTakeoff(site, garden, beds, c) : null), [site, garden, beds, c]);
}

/** Validation messages from the takeoff: errors block the bid form and the printed plan; warnings and notes don't. */
export function Findings({ b, compact }: { b: GardenTakeoff; compact?: boolean }) {
  const errors = b.findings.filter((f) => f.severity === "error");
  const rest = b.findings.filter((f) => f.severity !== "error");
  if (!b.findings.length) return null;
  return (
    <div className="findings">
      {errors.length > 0 && (
        <div className="warn small" role="alert">
          <b>Fix {errors.length === 1 ? "this" : "these"} before you print the plan or the bid form:</b>
          <ul>{errors.map((f, i) => <li key={i}>{f.message}</li>)}</ul>
          {errors.some((f) => f.code.startsWith("G-GATE")) && <p>The gate goes on the south side, lined up with the widest path. On the Beds step, add a walkway there so the path in from the gate is wide enough.</p>}
        </div>
      )}
      {!compact && rest.length > 0 && (
        <details className="sub small">
          <summary>{rest.length} {rest.length === 1 ? "note" : "notes"} on this estimate</summary>
          <ul>{rest.map((f, i) => <li key={i} className={f.severity === "info" ? "muted" : undefined}>{f.message}</li>)}</ul>
        </details>
      )}
    </div>
  );
}

// ---------- the printable sheet set ----------

function useLocal(garden: LngLat[]) {
  const lat0 = garden.reduce((a, p) => a + p[1], 0) / garden.length;
  const lon0 = garden.reduce((a, p) => a + p[0], 0) / garden.length;
  const kx = 111320 * Math.cos((lat0 * Math.PI) / 180) * 3.28084, ky = 110574 * 3.28084;
  return (p: LngLat): [number, number] => [(p[0] - lon0) * kx, (p[1] - lat0) * ky];
}

export function PlanSvg({ garden, beds, fl, kind, plan, ends, tanks }: { garden: LngLat[]; beds: Bed[]; fl: FenceView | null; kind: "site" | "fence" | "drip"; plan?: Plan; ends?: [string, string]; tanks?: boolean }) {
  const toFt = useLocal(garden);
  const ring = garden.map(toFt);
  const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]);
  const pad = kind === "site" ? 3 : 8;
  const [x0, x1, y0, y1] = [Math.min(...xs) - pad, Math.max(...xs) + pad, Math.min(...ys) - pad, Math.max(...ys) + pad];
  const s = Math.min(640 / (x1 - x0), (kind === "site" ? 440 : 380) / (y1 - y0));
  const W = kind === "site" ? (x1 - x0) * s : 640;
  const H = (y1 - y0) * s;
  const P = ([x, y]: [number, number]) => [(x - x0) * s, (y1 - y) * s] as [number, number];
  const path = ring.map((p, i) => `${i ? "L" : "M"}${P(p).join(" ")}`).join(" ") + "Z";
  // Posts and side labels come from the takeoff's fence layout, so the plan shows the posts that are counted and bought.
  const posts: [number, number][] = fl ? fl.posts.map((p) => toFt(p.at)) : [];
  const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const scaleFt = 10;
  return (
    <svg viewBox={kind === "site" ? `-30 -20 ${W + 80} ${H + 70}` : `-150 -30 ${W + 300} ${H + 80}`} className="sheet-svg" role="img" aria-label={`${kind} plan`}>
      {kind === "site" && <defs><pattern id="pl-soil" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#4A3E33" /><circle cx="1.5" cy="1.5" r="0.6" fill="#2E261F" /><circle cx="4.5" cy="4" r="0.5" fill="#6E5D4C" /></pattern><pattern id="pl-chips" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="#EFE8D8" /><circle cx="2.5" cy="2.5" r="0.8" fill="#C9B79A" /><circle cx="7.5" cy="6" r="0.7" fill="#B5A285" /></pattern></defs>}
      <path d={path} fill={kind === "site" ? "url(#pl-chips)" : "none"} stroke="#10221F" strokeWidth={kind === "fence" ? 2.2 : 1.2} strokeDasharray={kind === "site" ? "5 3" : undefined} />
      {beds.map((bd) => {
        const r = bd.ring.map(toFt).map(P);
        return (
          <g key={bd.id}>
            {tanks
              ? tankOvals(r, 0).map((o, j) => <path key={j} d={pathOf(o)} fill={kind === "site" ? "#D3D8D5" : "#F4F4F2"} stroke="#10221F" strokeWidth={kind === "site" ? 1.3 : 1} />)
              : <path d={r.map((p, j) => `${j ? "L" : "M"}${p.join(" ")}`).join(" ") + "Z"} fill={kind === "site" ? "#E4D6BC" : "#F4F4F2"} stroke="#10221F" strokeWidth={kind === "site" ? 1.3 : 1} />}
            {kind === "site" ? <PlantedBed r={r} s={s} bed={plan?.beds.find((pb) => pb.n === bd.n)} ends={ends ?? ["north", "south"]} n={bd.n} tanks={tanks} /> : kind !== "drip" && <text x={(r[0][0] + r[2][0]) / 2} y={(r[0][1] + r[2][1]) / 2 + 4} textAnchor="middle" className="sv-t">{bd.n}</text>}
            {kind === "drip" && tanks && [1 / 6, 1 / 3, 2 / 3, 5 / 6].map((b) => {
              // two emitter runs per tank, along its length (sheet B-104)
              const at = bedFrame(r);
              const [p, q] = [at(0.08, b), at(0.92, b)];
              return <line key={b} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#145049" strokeWidth="1.4" strokeDasharray="1 2.5" strokeLinecap="round" />;
            })}
            {kind === "drip" && !tanks && [0.2, 0.5, 0.8].map((f) => {
              // three emitter lines along the bed's long side, inset a little from each end
              const a = [r[0][0] + (r[1][0] - r[0][0]) * f, r[0][1] + (r[1][1] - r[0][1]) * f];
              const b = [r[3][0] + (r[2][0] - r[3][0]) * f, r[3][1] + (r[2][1] - r[3][1]) * f];
              const k = 0.04;
              return <line key={f} x1={a[0] + (b[0] - a[0]) * k} y1={a[1] + (b[1] - a[1]) * k} x2={b[0] + (a[0] - b[0]) * k} y2={b[1] + (a[1] - b[1]) * k} stroke="#145049" strokeWidth="1.4" strokeDasharray="1 2.5" strokeLinecap="round" />;
            })}
          </g>
        );
      })}
      {kind === "drip" && (() => {
        const [mx, top] = P([midX, Math.max(...ys)]); const [, bot] = P([midX, Math.min(...ys) - pad * 0.6]);
        return <>
          <line x1={mx} y1={top} x2={mx} y2={bot} stroke="#FF6F47" strokeWidth="3" />
          {beds.map((bd) => { const r = bd.ring.map(toFt).map(P); const cy = (r[0][1] + r[2][1]) / 2; const cx = (r[0][0] + r[2][0]) / 2; const near = cx + (Math.min(...r.map((q) => Math.abs(q[0] - cx)))) * (mx < cx ? -1 : 1); return <line key={bd.id} x1={mx} y1={cy} x2={near} y2={cy} stroke="#FF6F47" strokeWidth="1.6" />; })}
          <circle cx={mx} cy={bot} r="6" fill="#FF6F47" />
          <text x={mx + 10} y={bot + 4} className="sv-s">From spigot: backflow preventer, timer, 25 psi regulator, filter</text>
        </>;
      })()}
      {kind === "fence" && fl && fl.sides.map((sd, i) => {
        const [ax, ay] = P(toFt(sd.a)), [bx, by] = P(toFt(sd.b));
        const [gx, gy] = P([(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2]);
        const mx = (ax + bx) / 2, my = (ay + by) / 2;
        let nx = -(by - ay), ny = bx - ax; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L;
        if (nx * (mx - gx) + ny * (my - gy) < 0) { nx = -nx; ny = -ny; }
        const horiz = Math.abs(nx) > Math.abs(ny);
        const cx = mx + nx * (horiz ? 10 : 0), cy = my + ny * (horiz ? 0 : 16) + (horiz ? 3 : ny > 0 ? 6 : 0);
        const runs = sd.runs.map((r) => `${r.bays} @ ${ftIn(r.ocFt)} O.C.`).filter((t, k, a) => a.indexOf(t) === k).join(" · ");
        return <text key={i} x={cx} y={cy} textAnchor={horiz ? (nx > 0 ? "start" : "end") : "middle"} className="sv-s">{runs}{sd.gate ? ` + ${ftIn(fl.gateClearFt)} gate` : ""}</text>;
      })}
      {(kind === "fence" || kind === "site") && posts.map((p, i) => { const [x, y] = P(p); return <rect key={i} x={x - 3} y={y - 3} width="6" height="6" fill="#10221F" />; })}
      <g transform={`translate(${W + 6}, 6)`}><path d="M0 18 L6 0 L12 18 L6 13 Z" fill="#10221F" /><text x="6" y="30" textAnchor="middle" className="sv-s">N</text></g>
      <g transform={`translate(0, ${H + 30})`}>
        <rect x="0" y="0" width={scaleFt * s} height="5" fill="#10221F" /><rect x={scaleFt * s} y="0" width={scaleFt * s} height="5" fill="none" stroke="#10221F" />
        <text x="0" y="18" className="sv-s">0</text><text x={scaleFt * s} y="18" className="sv-s" textAnchor="middle">10 ft</text><text x={2 * scaleFt * s} y="18" className="sv-s" textAnchor="middle">20 ft</text>
      </g>
    </svg>
  );
}

type PV = [number, number];
/** A bed in plan: cedar frame, soil, and each half planted at its crop's spacing, with a number tag off the first end. */
/** Maps (a, b) in a bed's own units (a along the long side, b across, both 0..1) to drawing px. */
function bedFrame(r: PV[]) {
  const d = (p: PV, q: PV) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const longFirst = d(r[0], r[1]) >= d(r[1], r[2]);
  const o = r[0], e1: PV = longFirst ? [r[1][0] - o[0], r[1][1] - o[1]] : [r[3][0] - o[0], r[3][1] - o[1]];
  const e2: PV = longFirst ? [r[3][0] - o[0], r[3][1] - o[1]] : [r[1][0] - o[0], r[1][1] - o[1]];
  return (a: number, b: number): PV => [o[0] + e1[0] * a + e2[0] * b, o[1] + e1[1] * a + e2[1] * b];
}
const pathOf = (pts: PV[]) => pts.map((p, j) => `${j ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") + "Z";

/** Two 2 x 8 ft round-end stock tanks side by side in one 4 x 8 ft bed space, inset by `inIn` inches (rim). */
function tankOvals(r: PV[], inIn: number): PV[][] {
  const at = bedFrame(r);
  const L = 96, W = 48, R = 12 - inIn;
  return [0, 24].map((y0) => {
    const pts: PV[] = [], cy = y0 + 12;
    for (let i = 0; i <= 12; i++) { const t = -Math.PI / 2 + (Math.PI * i) / 12; pts.push(at((L - 12 + R * Math.cos(t)) / L, (cy + R * Math.sin(t)) / W)); }
    for (let i = 0; i <= 12; i++) { const t = Math.PI / 2 + (Math.PI * i) / 12; pts.push(at((12 + R * Math.cos(t)) / L, (cy + R * Math.sin(t)) / W)); }
    return pts;
  });
}

function PlantedBed({ r, s, bed, ends, n, tanks }: { r: PV[]; s: number; bed?: Plan["beds"][number]; ends: [string, string]; n: number; tanks?: boolean }) {
  // corners as origin + a*e1 + b*e2; e1 runs along the long side
  const d = (p: PV, q: PV) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const longFirst = d(r[0], r[1]) >= d(r[1], r[2]);
  const o = r[0], e1: PV = longFirst ? [r[1][0] - o[0], r[1][1] - o[1]] : [r[3][0] - o[0], r[3][1] - o[1]];
  const e2: PV = longFirst ? [r[3][0] - o[0], r[3][1] - o[1]] : [r[1][0] - o[0], r[1][1] - o[1]];
  const at = (a: number, b: number): PV => [o[0] + e1[0] * a + e2[0] * b, o[1] + e1[1] * a + e2[1] * b];
  const fa = 1.5 / 96, fb = 1.5 / 48; // 1 1/2 in boards
  const inner = [at(fa, fb), at(1 - fa, fb), at(1 - fa, 1 - fb), at(fa, 1 - fb)];
  // which half is the first end (north or west)
  const cA = at(0.25, 0.5), cB = at(0.75, 0.5);
  const firstIsA = ends[0] === "north" || ends[0] === "south" ? (ends[0] === "north" ? cA[1] < cB[1] : cA[1] > cB[1]) : (ends[0] === "west" ? cA[0] < cB[0] : cA[0] > cB[0]);
  const halves = bed ? (firstIsA ? [bed.north, bed.south] : [bed.south, bed.north]) : [];
  const ftPx = s; // px per foot
  const plants: { id: string; x: number; y: number; R: number; faded: boolean; k: number }[] = [];
  halves.forEach((sq, h) => {
    if (!sq.crop) return;
    const [sp0, sp1] = sq.crop.spacing;
    const nb = Math.min(8, Math.max(1, Math.floor(48 / sp0))), na = Math.min(8, Math.max(1, Math.floor(48 / sp1)));
    const cell = Math.min((4 / nb) * ftPx, (4 / na) * ftPx);
    const R = Math.max(1.4, (cell / 2) * plantStyle(sq.crop.id).size);
    const a0 = h === 0 ? fa : 0.5, a1 = h === 0 ? 0.5 : 1 - fa;
    for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) {
      const [x, y] = at(a0 + ((i + 0.5) / na) * (a1 - a0), fb + ((j + 0.5) / nb) * (1 - 2 * fb));
      plants.push({ id: sq.crop.id, x, y, R, faded: sq.lowSun, k: n * 1000 + h * 100 + i * 10 + j });
    }
  });
  plants.sort((p, q) => q.R - p.R);
  const ePath = (pts: PV[]) => pts.map((p, j) => `${j ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ") + "Z";
  const tagR = Math.max(6, Math.min(9, ftPx * 0.35));
  const off = (tagR + 3) / Math.hypot(e1[0], e1[1]);
  const tagC = at(firstIsA ? -off : 1 + off, 0.5);
  return (
    <>
      {tanks ? tankOvals(r, 1.25).map((o, j) => <path key={j} d={pathOf(o)} fill="url(#pl-soil)" stroke="#10221F" strokeWidth="0.6" />) : <path d={ePath(inner)} fill="url(#pl-soil)" stroke="#10221F" strokeWidth="0.6" />}
      <line x1={at(0.5, fb)[0]} y1={at(0.5, fb)[1]} x2={at(0.5, 1 - fb)[0]} y2={at(0.5, 1 - fb)[1]} stroke="#F4E9D6" strokeOpacity="0.55" strokeWidth="0.8" strokeDasharray="3 2" />
      <clipPath id={`bedclip-${n}`}>{tanks ? tankOvals(r, 1.25).map((o, j) => <path key={j} d={pathOf(o)} />) : <path d={ePath(inner)} />}</clipPath>
      <g clipPath={`url(#bedclip-${n})`}>{plants.map((p) => <Plant key={p.k} id={p.id} cx={p.x} cy={p.y} R={p.R} seed={p.k} faded={p.faded} />)}</g>
      <circle cx={tagC[0]} cy={tagC[1]} r={tagR} fill="#fff" stroke="#10221F" strokeWidth="1" />
      <text x={tagC[0]} y={tagC[1] + 3.5} textAnchor="middle" className="sv-t">{n}</text>
    </>
  );
}

/** Plant list: each crop's symbol, name and total plants. */
function PlantList({ plan }: { plan: Plan }) {
  const tot = new Map<string, number>();
  plan.beds.forEach((b) => [b.north, b.south].forEach((q) => { if (q.crop) tot.set(q.crop.id, (tot.get(q.crop.id) ?? 0) + q.plants); }));
  const ids = CROPS.map((c) => c.id).filter((id) => tot.has(id));
  return (
    <ul className="plant-list">
      {ids.map((id) => {
        const c = CROPS.find((x) => x.id === id)!;
        return (
          <li key={id}>
            <svg viewBox="-12 -12 24 24" width="22" height="22" aria-hidden="true"><Plant id={id} cx={0} cy={0} R={9} seed={id.length * 97} /></svg>
            <span>{c.name.split(" /")[0].replace(" (flower)", "")}</span>
            <b>{tot.get(id)}</b>
          </li>
        );
      })}
    </ul>
  );
}

function TitleBlock({ no, title, name }: { no: string; title: string; name: string }) {
  return (
    <div className="titleblock">
      <span className="tb-brand">Light &amp; Loam</span>
      <span className="tb-proj">{name}</span>
      <span className="tb-title">{title}</span>
      <span className="tb-no">{no}</span>
      <span className="tb-note">{new Date().toLocaleDateString()} · Planning drawing, not a stamped or engineered plan</span>
    </div>
  );
}

const BED_NO = { good: 1, better: 2, best: 3 } as const;
const FENCE_NO: Record<Tier, number> = { good: 1, better: 2, best: 3, excellent: 4 };
const escHtml = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** One construction sheet (1800 × 1200, drawn by the planning-set generator), filled in for this garden and scaled to fit. */
export function CdSheet({ no, name, index }: { no: string; name: string; index: [string, string][] }) {
  const [raw, setRaw] = useState("");
  const [scale, setScale] = useState(0.5);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let live = true;
    fetch(`/cd/${no}.html`).then((r) => (r.ok ? r.text() : "")).then((t) => live && setRaw(t)).catch(() => {});
    return () => { live = false; };
  }, [no]);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1800));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const html = useMemo(() => {
    const rows = index.map(([n, t]) => `<div style="display: flex; justify-content: space-between; gap: 6px"><span${n === no ? ' style="font-weight: 600"' : ""}>${n}</span><span style="color: #6B7774">${escHtml(t)}</span></div>`).join("");
    return raw.replace("%%PROJECT%%", escHtml(name)).replace("%%INDEX%%", rows).replace("%%DATE%%", new Date().toLocaleDateString("en-US"));
  }, [raw, name, index, no]);
  return (
    <section className="sheet cd-sheet" id={`sheet-${no}`} aria-label={`Sheet ${no}`}>
      <div className="cd-fit" ref={box}>
        {html ? <div className="cd-inner" style={{ zoom: scale }} dangerouslySetInnerHTML={{ __html: html }} /> : <p className="muted small">Loading sheet {no}…</p>}
      </div>
    </section>
  );
}

export function BuildPlanSheets({ site, name, garden, beds, ends, plan, choices, onClose, trimmed }: { site: GardenSite; trimmed?: boolean; name: string; garden: LngLat[]; beds: Bed[]; ends: [string, string]; plan: Plan; choices: BuildChoices; onClose: () => void }) {
  const cap = (w: string) => w[0].toUpperCase() + w.slice(1);
  const b = useBuild(site, garden, beds, choices)!;
  const blocked = b.gate === "blocked";
  const fence = !!b.fence && choices.fence !== "none";
  const mat = matOf(choices.mat);
  const bedSheet = MATS[mat].own ? "B-104" : `B-10${BED_NO[choices.bed]}`;
  const index: [string, string][] = [
    ["A-101", "Site and planting plan"],
    ...(MATS[mat].drawn ? [[bedSheet, MATS[mat].own ? "Bed, stock tank" : `Bed, ${BED_TIERS[choices.bed].name.toLowerCase()}`]] as [string, string][] : []),
    ...(fence ? [["F-100", "Fence layout"], [`F-10${FENCE_NO[choices.fence as Tier]}`, `Fence, ${FENCE_TIERS[choices.fence as Tier].name.toLowerCase()}`]] as [string, string][] : []),
    ...(fence && choices.fence === "excellent" ? [["F-501", "Gate details"]] as [string, string][] : []),
    ...(choices.drip ? [["D-101", "Drip plan"]] as [string, string][] : []),
    ...(choices.hives ? [["H-101", "Hive stand, apiary"]] as [string, string][] : []),
    ["C-101", "Shopping list"],
    ["BID-01", "Bid form"],
  ];
  return (
    <div className={blocked ? "sheets blocked" : "sheets"} role="dialog" aria-label="Build plan">
      <div className="sheets-bar no-print">
        <strong>Build plan · {name}</strong>
        <span>
          <button className="btn pill" onClick={() => window.print()} disabled={blocked} title={blocked ? "Fix the problems listed first" : undefined}>Print or save as PDF</button>
          <button className="btn" onClick={onClose}>Close</button>
        </span>
      </div>
      <nav className="sheets-rail no-print" aria-label="Sheets">
        <p className="eyebrow">{index.length} sheets</p>
        {index.map(([no, title]) => (
          <a key={no} href={`#sheet-${no}`} onClick={(e) => { e.preventDefault(); document.getElementById(`sheet-${no}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}><b>{no}</b><span>{title}</span></a>
        ))}
      </nav>
      {blocked && <div className="no-print sheets-blocked"><Findings b={b} compact /></div>}
      <section className="sheet" id="sheet-A-101">
        <h2>Site and planting plan</h2>
        <div className="sheet-split planting">
          <PlanSvg garden={garden} beds={beds} fl={b.fence} kind="site" plan={plan} ends={ends} tanks={!!MATS[mat].own} />
          <div className="plan-side">
          <h3 className="plan-h">Plant list</h3>
          <PlantList plan={plan} />
          <h3 className="plan-h">By bed</h3>
          <table className="shop plant-table">
            <thead><tr><th>Bed</th><th>{cap(ends[0])} half</th><th>{cap(ends[1])} half</th></tr></thead>
            <tbody>
              {plan.beds.filter((pb) => pb.north.crop || pb.south.crop).map((pb) => (
                <tr key={pb.n}><td>{pb.n}</td><td>{pb.north.crop ? `${pb.north.crop.name.replace(" (flower)", "")} ×${pb.north.plants}` : "open"}</td><td>{pb.south.crop ? `${pb.south.crop.name.replace(" (flower)", "")} ×${pb.south.plants}` : "open"}</td></tr>
              ))}
            </tbody>
          </table>
          {plan.beds.some((pb) => !pb.north.crop && !pb.south.crop) && <p className="muted small">Beds not listed are open for now.</p>}
          </div>
        </div>
        <p className="sheet-note">{beds.length} beds, 4 × 8 ft{MATS[mat].own ? ", each two 2 × 8 ft stock tanks side by side" : ""}, long sides {ends[0] === "north" ? "roughly north to south" : "roughly east to west"}, {trimmed ? "with a 1½ ft walking edge inside the dashed line, which is the fenced garden" : "kept 1½ ft in from the outline"}.{b.fence ? " Squares are fence posts." : ""} Plants are drawn at Extension spacing; crops planted closer than 6 in show as a fill, not one symbol per plant. Paler plants get less sun than they like.</p>
        <TitleBlock no="A-101" title="Site plan" name={name} />
      </section>
      {MATS[mat].drawn && <CdSheet no={bedSheet} name={name} index={index} />}
      {fence && (
        <section className="sheet" id="sheet-F-100">
          <h2>Fence layout, {FENCE_TIERS[choices.fence as Tier].name.toLowerCase()}</h2>
          <PlanSvg garden={garden} beds={beds} fl={b.fence} kind="fence" tanks={!!MATS[mat].own} />
          <p className="sheet-note">{b.fence!.postCount} posts. Each side is split into equal bays no wider than {b.fence!.maxBayFt} ft, measured center to center (O.C.). {FENCE_TIERS[choices.fence as Tier].summary} Source: <a href={SRC.ugaFence.href}>{SRC.ugaFence.label}</a>{FENCE_TIERS[choices.fence as Tier].src === "practical" ? " for heights; the cattle-panel build is a practical choice" : ""}.</p>
          <p className="sheet-note"><b>Call 811 before digging post holes.</b> Check fence height and permit rules with your town or HOA, and set concrete footings below your local frost line.</p>
          <TitleBlock no="F-100" title="Fence layout" name={name} />
        </section>
      )}
      {fence && <CdSheet no={`F-10${FENCE_NO[choices.fence as Tier]}`} name={name} index={index} />}
      {fence && choices.fence === "excellent" && <CdSheet no="F-501" name={name} index={index} />}
      {choices.drip && (
        <section className="sheet" id="sheet-D-101">
          <h2>Drip watering</h2>
          <PlanSvg garden={garden} beds={beds} fl={null} kind="drip" tanks={!!MATS[mat].own} />
          <p className="sheet-note">A ½ in mainline (orange) runs down the middle path with a tee and riser to {MATS[mat].own ? "each stock tank, brought up over the rim, and two runs of 12 in emitter tubing per tank" : "each bed and three lines of 12 in emitter tubing per bed"} (dotted). Assembly at the spigot, in order: backflow preventer, timer, 25 psi regulator, filter. Source: <a href={SRC.clemsonDrip.href}>{SRC.clemsonDrip.label}</a>. Start with about 30 minutes every other day and adjust to your soil and weather (practical starting point).</p>
          <TitleBlock no="D-101" title="Drip plan" name={name} />
        </section>
      )}
      {!!choices.hives && <CdSheet no="H-101" name={name} index={index} />}
      <section className="sheet flow" id="sheet-C-101">
        <h2>Shopping list</h2>
        {b.groups.map((g) => (
          <table key={g.key} className="shop">
            <caption>{g.title}</caption>
            <thead><tr><th>Item</th><th>Qty</th><th>Each</th><th>Total</th></tr></thead>
            <tbody>
              {g.lines.map((l, k) => (
                <Fragment key={k}>
                  <tr><td>{l.item}{l.note && <small>{l.note}</small>}</td><td>{l.qty} {l.unit}</td><td>{usd2(l.each)}</td><td>{usd2(l.ext)}</td></tr>
                </Fragment>
              ))}
            </tbody>
            <tfoot><tr><td colSpan={3}>Subtotal</td><td>{usd2(g.subtotal)}</td></tr></tfoot>
          </table>
        ))}
        <p className="sheet-total">Rough materials total: <b>{usd(b.total)}</b></p>
        <p className="sheet-note">Prices are rough national figures to help you budget, not quotes (price list {b.takeoff.priceBookVersion}). Items and subtotals show cents; the total is rounded to the dollar. Check your local store; lumber prices change often.</p>
        <TitleBlock no="C-101" title="Shopping list" name={name} />
      </section>
      <BidSheet b={b} name={name} hired={choices.hired ?? []} />
    </div>
  );
}

/** BID-01: the base bid (the owner's own picks) by trade, from the same takeoff as the shopping list, plus only the
 *  alternates the owner chose (A6; none chosen = base bid only). */
function BidSheet({ b, name, hired }: { b: GardenTakeoff; name: string; hired: HirePart[] }) {
  // A hired part is the bid (frame F09): its trades are the base bid and the owner's own parts stay off it.
  const keys = new Set(hired.filter((k) => k !== "fence" || b.file.fence).flatMap((k) => HIRE[k].groups));
  const inBid = keys.size ? b.groups.filter((g) => keys.has(g.key)) : b.groups;
  const byOwner = keys.size ? b.groups.filter((g) => !keys.has(g.key)) : [];
  const baseTotal = inBid.reduce((s, g) => s + g.subtotal, 0);
  return (
    <section className="sheet flow" id="sheet-BID-01">
      <h2>Bid form</h2>
      <p className="sheet-note">Base bid: build what this plan shows, using the sheets listed in the index. Bidders fill in their own prices; the planning estimate is shown so everyone starts from the same quantities.</p>
      <table className="shop">
        <caption>{keys.size ? "Base bid, the parts a builder does" : "Base bid, your picks"}</caption>
        <thead><tr><th>Work</th><th>Planning estimate</th><th>Bidder&apos;s price</th></tr></thead>
        <tbody>{inBid.map((g) => <tr key={g.key}><td>{g.title}</td><td>{usd2(g.subtotal)}</td><td /></tr>)}</tbody>
        <tfoot><tr><td>Total base bid</td><td>{keys.size ? usd(baseTotal) : usd(b.total)}</td><td /></tr></tfoot>
      </table>
      {byOwner.length > 0 && <p className="sheet-note">Not in this bid, the owner does these: {byOwner.map((g) => g.title).join("; ")}.</p>}
      <table className="shop">
        <caption>Alternates</caption>
        <thead><tr><th>Alternate</th><th>Add or (deduct)</th><th>Bidder&apos;s price</th></tr></thead>
        <tbody>
          {b.bid.alternates.length
            ? b.bid.alternates.map((a) => <tr key={a.id}><td>{a.label}{a.sheets.length ? <small>Sheets {a.sheets.join(", ")}</small> : null}</td><td>{a.deltaUsd < 0 ? `(${usd2(-a.deltaUsd)})` : usd2(a.deltaUsd)}</td><td /></tr>)
            : <tr><td colSpan={3}>None chosen. Base bid only.</td></tr>}
        </tbody>
      </table>
      <p className="sheet-note">Planning estimates are rough national prices, not quotes. Bidder: name, date and signature below.</p>
      <TitleBlock no="BID-01" title="Bid form" name={name} />
    </section>
  );
}
