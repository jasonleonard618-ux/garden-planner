import { toMerc } from "@/lib/geo";
import { clockOffsetHours } from "@/lib/shade";
import type { BedFit } from "@/lib/beds";
import type { LngLat, SunStats, Terrain } from "@/lib/types";
import type { Grid } from "./constants";

export async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`Request failed (${r.status})`);
  return (await r.json()) as T;
}

/** When there is no lidar, fall back to bare ground so the person's own trees and buildings can still cast shade. */
export async function groundOnlyGrid(center: LngLat): Promise<Grid> {
  const half = 80;
  const dLon = half / (111320 * Math.cos((center[1] * Math.PI) / 180));
  const dLat = half / 110574;
  const bbox = [center[0] - dLon, center[1] - dLat, center[0] + dLon, center[1] + dLat];
  const t = await getJson<Terrain>(`/api/terrain?bbox=${bbox.join(",")}&size=160`);
  const [x0, y0] = toMerc([bbox[0], bbox[1]]);
  const [x1, y1] = toMerc([bbox[2], bbox[3]]);
  return {
    available: true, fromLidar: false, project: "", year: 0, cell: (2 * half) / t.cols, cols: t.cols, rows: t.rows,
    bounds: [x0, y0, x1, y1], k: 1 / Math.cos((center[1] * Math.PI) / 180),
    surface: t.elevation, ground: t.elevation, kind: new Array(t.cols * t.rows).fill(0), classified: false,
  };
}

export function gridCenter(g: Grid): LngLat {
  const x = (g.bounds[0] + g.bounds[2]) / 2, y = (g.bounds[1] + g.bounds[3]) / 2;
  return [(x / 6378137) * (180 / Math.PI), (2 * Math.atan(Math.exp(y / 6378137)) - Math.PI / 2) * (180 / Math.PI)];
}

export function ringInsideGrid(ring: LngLat[], g: Grid, marginM = 25) {
  const m = marginM * g.k;
  return ring.every((p) => {
    const [x, y] = toMerc(p);
    return x > g.bounds[0] + m && x < g.bounds[2] - m && y > g.bounds[1] + m && y < g.bounds[3] - m;
  });
}

export function pointInPoly(x: number, y: number, poly: [number, number][]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export function sunAdvice(s: SunStats) {
  if (s.avgHours >= 6) return "Great for sun lovers like tomatoes, peppers, squash, cucumbers and beans.";
  if (s.avgHours >= 4) return "Good for leafy greens, peas, herbs and root crops. Fruiting crops will produce less.";
  return "Mostly shaded. Lettuce, spinach, kale and mint can manage; consider a sunnier spot for vegetables.";
}

export function soilAdvice(c: { texture: string | null; drainage: string | null; ph: number | null; organicMatter: number | null }) {
  const out: string[] = [];
  const t = c.texture ?? "";
  if (t.includes("clay")) out.push("Clay holds water and nutrients but drains slowly; compost and raised beds help a lot.");
  else if (t.includes("sand")) out.push("Sandy soil drains fast and warms early, but needs compost and more frequent watering.");
  else if (t) out.push("A loamy soil, which is about as good as it gets for vegetables.");
  if (c.ph != null) out.push(c.ph < 6 ? `pH around ${c.ph} is a bit acidic; most vegetables like 6.2–7.0, so lime may help.` : c.ph > 7.3 ? `pH around ${c.ph} is alkaline; sulfur or compost can bring it down.` : `pH around ${c.ph} suits most vegetables.`);
  if (c.drainage && /poorly/i.test(c.drainage)) out.push("Drainage is poor, so raised beds are strongly recommended.");
  return out.join(" ");
}

export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Choose n beds that sit together in the sun: start at the sunniest bed, then keep adding the bed
 * with the best sun minus a distance penalty (¼ hr per foot from the group), so the garden stays
 * one compact block instead of scattered beds (practical choice).
 */
export function pickBeds(beds: BedFit["beds"], suns: (number | null)[] | null, n: number): number[] {
  const lat = beds[0]?.center[1] ?? 0;
  const ft = (a: LngLat, b: LngLat) => Math.hypot((a[0] - b[0]) * 365223 * Math.cos((lat * Math.PI) / 180), (a[1] - b[1]) * 362776);
  const sunAt = (i: number) => suns?.[i] ?? 0;
  let seed = 0;
  beds.forEach((_, i) => { if (sunAt(i) > sunAt(seed)) seed = i; });
  const keep = [seed];
  const left = new Set(beds.map((_, i) => i).filter((i) => i !== seed));
  while (keep.length < n && left.size) {
    let best = -1, bestScore = -Infinity;
    for (const i of left) {
      const d = Math.min(...keep.map((k) => ft(beds[i].center, beds[k].center)));
      const score = sunAt(i) - 0.25 * d;
      if (score > bestScore) { bestScore = score; best = i; }
    }
    keep.push(best);
    left.delete(best);
  }
  return keep.sort((a, b) => a - b);
}

export function clockLabel(t: number, lon: number) {
  const d = new Date(t + clockOffsetHours(lon) * 3600000);
  const h = d.getUTCHours();
  return `${((h + 11) % 12) + 1}${h < 12 ? "a" : "p"}`;
}
