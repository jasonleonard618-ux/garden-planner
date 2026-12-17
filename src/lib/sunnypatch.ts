// Low-sun path, step 2 (frame LS-02): search the measured area around the garden for open patches that get 6 hours of direct sun,
// where a stock tank or pots could stand. Pure geometry on the sun grid, like bestspot.ts. Hard surfaces count: only buildings, trees
// and anything over 1 m high block a cell. We do not know property lines, so the search stops at `radiusM` and the person confirms
// the land is theirs.
import type { LngLat, SiteObject, SurfaceGrid } from "./types";
import { applyObjects } from "./shade.ts";
import { fromMerc, toMerc } from "./geo.ts";

export type Patch = { id: string; ring: LngLat[]; center: LngLat; hours: number; areaSqFt: number; wFt: number; lFt: number; metres: number; dir: string; reaches6: boolean };

const DIRS = ["north", "northeast", "east", "southeast", "south", "southwest", "west", "northwest"];
const SQFT_PER_SQM = 10.7639, FT_PER_M = 3.28084;

function pointInPoly(x: number, y: number, poly: [number, number][]) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Room for containers on a patch, our estimate: a 2 × 8 ft tank needs its footprint plus 1 ft to reach around it; a 15 gal pot about 4 sq ft with room to reach. */
export const roomFor = (areaSqFt: number) => ({ tanks: Math.floor(areaSqFt / 24), pots: Math.floor(areaSqFt / 4) });

export function sunnyPatches(
  grid: Pick<SurfaceGrid, "cols" | "rows" | "bounds" | "cell" | "surface" | "ground" | "kind">,
  objects: SiteObject[], lat: number, lon: number, hours: Float32Array, garden: LngLat[],
  opts: { radiusM?: number; max?: number; minHours?: number; fullHours?: number } = {},
): Patch[] {
  const { cols, rows, bounds } = grid;
  const step = (bounds[2] - bounds[0]) / cols;
  const k = step / grid.cell;                       // mercator metres per ground metre
  const poly = garden.map(toMerc);
  const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
  const full = opts.fullHours ?? 6, floor = opts.minHours ?? 5, R = (opts.radiusM ?? 40) * k;
  const { surface, ground, kind } = applyObjects({ grid, objects, lat, lon, season: "summer", year: 2026 });
  const margin = 4;
  const ok = new Uint8Array(cols * rows);
  for (let r = margin; r < rows - margin; r++) for (let c = margin; c < cols - margin; c++) {
    const i = r * cols + c;
    const x = bounds[0] + (c + 0.5) * step, y = bounds[3] - (r + 0.5) * step;
    const blocked = kind[i] === 1 || kind[i] === 2 || surface[i] - ground[i] > 1;
    if (blocked || Math.hypot(x - cx, y - cy) > R || pointInPoly(x, y, poly)) continue;
    ok[i] = hours[i] >= floor ? 1 : 0;
  }
  // Group neighbouring open cells into patches; keep those with room for at least one tank (about 6 × 6 ft of open cells).
  const seen = new Uint8Array(cols * rows), found: { cells: number[]; avg: number }[] = [];
  for (let s = 0; s < ok.length; s++) {
    if (!ok[s] || seen[s]) continue;
    const stack = [s], cells: number[] = []; seen[s] = 1;
    while (stack.length) {
      const i = stack.pop()!; cells.push(i);
      const c = i % cols, r = (i - c) / cols;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const j = (r + dr) * cols + (c + dc);
        if (c + dc < 0 || c + dc >= cols || r + dr < 0 || r + dr >= rows || !ok[j] || seen[j]) continue;
        seen[j] = 1; stack.push(j);
      }
    }
    const sqm = cells.length * grid.cell * grid.cell;
    if (sqm * SQFT_PER_SQM < 24) continue;                        // too small for even one tank
    found.push({ cells, avg: cells.reduce((t, i) => t + hours[i], 0) / cells.length });
  }
  found.sort((a, b) => Number(b.avg >= full) - Number(a.avg >= full) || b.avg - a.avg || b.cells.length - a.cells.length);
  return found.slice(0, opts.max ?? 4).map((f, n) => {
    const cs = f.cells.map((i) => i % cols), rs = f.cells.map((i) => Math.floor(i / cols));
    const x0 = bounds[0] + Math.min(...cs) * step, x1 = bounds[0] + (Math.max(...cs) + 1) * step;
    const y1 = bounds[3] - Math.min(...rs) * step, y0 = bounds[3] - (Math.max(...rs) + 1) * step;
    const sqm = f.cells.length * grid.cell * grid.cell;
    const wFt = ((x1 - x0) / k) * FT_PER_M, lFt = ((y1 - y0) / k) * FT_PER_M;
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    const ang = (Math.atan2(mx - cx, my - cy) * 180) / Math.PI;
    return {
      id: "ABCD"[n], hours: f.avg, reaches6: f.avg >= full, areaSqFt: sqm * SQFT_PER_SQM,
      wFt: Math.round(Math.min(wFt, lFt)), lFt: Math.round(Math.max(wFt, lFt)),
      ring: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map((p) => fromMerc(p as [number, number])),
      center: fromMerc([mx, my]), metres: Math.hypot(mx - cx, my - cy) / k,
      dir: DIRS[Math.round(((ang + 360) % 360) / 45) % 8],
    };
  });
}
