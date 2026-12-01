/** Plane geometry in the local inch frame, plus the tangent-plane projection from lon/lat. */
import type { XY } from "./types.ts";

const M_PER_DEG_LAT = 110574;
const M_PER_DEG_LON_EQ = 111320;
const IN_PER_M = 39.37007874;

/** Local tangent plane at the anchor: inches east (x) and north (y). Error is far under 1/16 in over a yard. */
export function toLocal(anchor: { lon: number; lat: number }, lon: number, lat: number): XY {
  const kx = M_PER_DEG_LON_EQ * Math.cos((anchor.lat * Math.PI) / 180);
  return { x: (lon - anchor.lon) * kx * IN_PER_M, y: (lat - anchor.lat) * M_PER_DEG_LAT * IN_PER_M };
}
export function toLonLat(anchor: { lon: number; lat: number }, p: XY): [number, number] {
  const kx = M_PER_DEG_LON_EQ * Math.cos((anchor.lat * Math.PI) / 180);
  return [anchor.lon + p.x / IN_PER_M / kx, anchor.lat + p.y / IN_PER_M / M_PER_DEG_LAT];
}

export const add = (a: XY, b: XY): XY => ({ x: a.x + b.x, y: a.y + b.y });
export const sub = (a: XY, b: XY): XY => ({ x: a.x - b.x, y: a.y - b.y });
export const mul = (a: XY, k: number): XY => ({ x: a.x * k, y: a.y * k });
export const dot = (a: XY, b: XY) => a.x * b.x + a.y * b.y;
export const cross = (a: XY, b: XY) => a.x * b.y - a.y * b.x;
export const dist = (a: XY, b: XY) => Math.hypot(a.x - b.x, a.y - b.y);
export const unit = (a: XY): XY => { const L = Math.hypot(a.x, a.y); return { x: a.x / L, y: a.y / L }; };

/** Unit vector along a bearing (degrees clockwise from north). */
export const bearingVec = (deg: number): XY => ({ x: Math.sin((deg * Math.PI) / 180), y: Math.cos((deg * Math.PI) / 180) });
export const bearingOf = (v: XY) => (Math.atan2(v.x, v.y) * 180) / Math.PI;
export const normBearing = (deg: number) => { let a = ((deg % 180) + 180) % 180; if (a > 90) a -= 180; return a === -90 ? 90 : a; };

export function signedArea(poly: XY[]) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) s += cross(poly[i], poly[(i + 1) % poly.length]);
  return s / 2;
}

/** Rectangle footprint: `at`, then across (w, 90° clockwise of the bearing), then along (l). Counter-clockwise. */
export function rectFootprint(at: XY, bearingDeg: number, w: number, l: number): XY[] {
  const along = bearingVec(bearingDeg), across = bearingVec(bearingDeg + 90);
  const a = at, b = add(at, mul(across, w)), c = add(b, mul(along, l)), d = add(at, mul(along, l));
  // Bearing +90 is clockwise of along, so (across, along) is a right-handed pair: a, b, c, d runs counter-clockwise.
  return [a, b, c, d];
}

function segIntersect(p1: XY, p2: XY, q1: XY, q2: XY): boolean {
  const d1 = cross(sub(p2, p1), sub(q1, p1)), d2 = cross(sub(p2, p1), sub(q2, p1));
  const d3 = cross(sub(q2, q1), sub(p1, q1)), d4 = cross(sub(q2, q1), sub(p2, q1));
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}

/** True when two non-adjacent edges cross. */
export function selfIntersects(poly: XY[]): boolean {
  const n = poly.length;
  for (let i = 0; i < n; i++)
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      if (segIntersect(poly[i], poly[(i + 1) % n], poly[j], poly[(j + 1) % n])) return true;
    }
  return false;
}

export function pointInPoly(p: XY, poly: XY[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

export function pointSegDist(p: XY, a: XY, b: XY) {
  const ab = sub(b, a), L2 = dot(ab, ab);
  const t = L2 === 0 ? 0 : Math.max(0, Math.min(1, dot(sub(p, a), ab) / L2));
  return dist(p, add(a, mul(ab, t)));
}

export function segSegDist(a: XY, b: XY, c: XY, d: XY) {
  if (segIntersect(a, b, c, d)) return 0;
  return Math.min(pointSegDist(a, c, d), pointSegDist(b, c, d), pointSegDist(c, a, b), pointSegDist(d, a, b));
}

/** Smallest gap between two polygons' outlines (0 when they cross or one contains the other). */
export function polyGap(P: XY[], Q: XY[]) {
  if (pointInPoly(P[0], Q) || pointInPoly(Q[0], P)) return 0;
  let m = Infinity;
  for (let i = 0; i < P.length; i++)
    for (let j = 0; j < Q.length; j++)
      m = Math.min(m, segSegDist(P[i], P[(i + 1) % P.length], Q[j], Q[(j + 1) % Q.length]));
  return m;
}

/** Convex polygons overlap with positive area (separating axis test; touching edges do not count). */
export function convexOverlap(P: XY[], Q: XY[], eps = 1e-6): boolean {
  for (const poly of [P, Q])
    for (let i = 0; i < poly.length; i++) {
      const e = sub(poly[(i + 1) % poly.length], poly[i]);
      const nrm = { x: -e.y, y: e.x };
      const pr = (R: XY[]) => R.map((p) => dot(p, nrm));
      const a = pr(P), b = pr(Q);
      if (Math.max(...a) <= Math.min(...b) + eps || Math.max(...b) <= Math.min(...a) + eps) return false;
    }
  return true;
}

/** Smallest distance from a point inside a polygon to its outline. */
export function distToOutline(p: XY, poly: XY[]) {
  let m = Infinity;
  for (let i = 0; i < poly.length; i++) m = Math.min(m, pointSegDist(p, poly[i], poly[(i + 1) % poly.length]));
  return m;
}

/** Interior angle at each vertex of a counter-clockwise polygon, degrees. */
export function interiorAngles(poly: XY[]) {
  return poly.map((p, i) => {
    const a = poly[(i - 1 + poly.length) % poly.length], b = poly[(i + 1) % poly.length];
    const u = unit(sub(a, p)), v = unit(sub(b, p));
    const ang = (Math.atan2(cross(v, u), dot(v, u)) * 180) / Math.PI;
    return (ang + 360) % 360;
  });
}

/** Compass label for an outward normal bearing (labels only; geometry never branches on it). */
export function compassLabel(deg: number) {
  const names = ["North", "Northeast", "East", "Southeast", "South", "Southwest", "West", "Northwest"];
  return names[Math.round((((deg % 360) + 360) % 360) / 45) % 8];
}
