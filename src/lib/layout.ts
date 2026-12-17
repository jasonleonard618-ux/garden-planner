import { CROPS, PAIRINGS, plantsPerSquare, type Crop } from "../data/crops.ts";

export type Half = "north" | "south";
export type Square = { bed: number; half: Half; sun: number | null; crop: Crop | null; plants: number; lowSun: boolean; repeat?: boolean; closed?: boolean; manual?: boolean; keptOpen?: boolean };
/** M12 manual placement: the owner's own choice for a half, keyed `${bed}-${half}`. A crop id places it there; null keeps the half open. */
export type Placements = Record<string, string | null>;
export const squareKey = (bed: number, half: Half) => `${bed}-${half}`;
export type Plan = { beds: { n: number; sun: number | null; north: Square; south: Square }[]; unplaced: Crop[]; pairs: typeof PAIRINGS };

/**
 * Splits each 4 × 8 bed into a north and a south 4 × 4 square and gives each picked crop one
 * square (sweet corn gets a whole bed so it pollinates as a block). Sun-hungry crops take the
 * sunniest beds first; tall crops go in the north square so they don't shade the rest; crops
 * with a trial-backed pairing go in the same bed as their partner when there's room.
 */
export function planBeds(beds: { n: number; sun: number | null }[], picks: string[], opts?: { avoid?: (bed: number, crop: Crop) => boolean; fixed?: Placements; oneTankBeds?: boolean }): Plan {
  // Rotation: a crop whose family grew in a bed in the last few years goes elsewhere when it can.
  const avoid = opts?.avoid ?? (() => false);
  const crops = picks.map((id) => CROPS.find((c) => c.id === id)).filter(Boolean) as Crop[];
  const out = beds.map((b) => ({
    n: b.n, sun: b.sun,
    north: { bed: b.n, half: "north" as const, sun: b.sun, crop: null, plants: 0, lowSun: false } as Square,
    south: { bed: b.n, half: "south" as const, sun: b.sun, crop: null, plants: 0, lowSun: false } as Square,
  }));
  // One stock tank per bed (2 × 8 ft) is half of the 4 × 8 ft bed: the south half cannot be planted.
  if (opts?.oneTankBeds) for (const b of out) Object.assign(b.south, { keptOpen: true, closed: true });
  // The owner's own placements go in first and are never moved; crops they placed aren't placed again.
  const fixed = opts?.fixed ?? {};
  const placedByHand = new Set<string>();
  for (const b of out) for (const sq of [b.north, b.south]) {
    const k = squareKey(b.n, sq.half);
    if (sq.closed || !(k in fixed)) continue;
    const id = fixed[k];
    if (id === null) { sq.keptOpen = true; continue; }
    const c = crops.find((x) => x.id === id);
    if (!c) continue;   // un-picked since: the half goes back to the planner
    Object.assign(sq, { crop: c, plants: plantsPerSquare(c), lowSun: (sq.sun ?? 0) < c.sun, repeat: avoid(b.n, c), manual: true });
    placedByHand.add(c.id);
  }
  const order = crops.filter((c) => !placedByHand.has(c.id)).sort((a, b) => b.sun - a.sun || Number(!!b.tall) - Number(!!a.tall) || a.name.localeCompare(b.name));
  const byCrop = new Map<string, number>(); // crop id -> bed n
  for (const b of out) for (const sq of [b.north, b.south]) if (sq.crop && !byCrop.has(sq.crop.id)) byCrop.set(sq.crop.id, b.n);
  const unplaced: Crop[] = [];
  const sunOf = (s: Square) => s.sun ?? 0;

  for (const c of order) {
    if (c.id === "corn") {
      const bed = [...out].filter((b) => !b.north.crop && !b.south.crop && !b.north.keptOpen && !b.south.keptOpen).sort((a, b) => Number(avoid(a.n, c)) - Number(avoid(b.n, c)) || (b.sun ?? 0) - (a.sun ?? 0))[0];
      if (!bed) { unplaced.push(c); continue; }
      for (const sq of [bed.north, bed.south]) Object.assign(sq, { crop: c, plants: plantsPerSquare(c), lowSun: sunOf(sq) < c.sun, repeat: avoid(bed.n, c) });
      byCrop.set(c.id, bed.n);
      continue;
    }
    const partner = PAIRINGS.find((p) => p.a === c.id || p.b === c.id);
    const partnerBed = partner ? byCrop.get(partner.a === c.id ? partner.b : partner.a) : undefined;
    const free = out.flatMap((b) => [b.north, b.south]).filter((s) => !s.crop && !s.keptOpen);
    if (!free.length) { unplaced.push(c); continue; }
    const score = (s: Square) =>
      (avoid(s.bed, c) ? 0 : 2000) +
      (sunOf(s) >= c.sun ? 1000 : 0) +
      (partnerBed === s.bed ? 500 : 0) +
      ((c.tall ? s.half === "north" : s.half === "south") ? 100 : 0) +
      // Sun lovers take the sunniest squares; shade-tolerant crops leave those for others.
      (c.sun >= 6 ? sunOf(s) : -sunOf(s));
    const sq = free.sort((a, b) => score(b) - score(a))[0];
    Object.assign(sq, { crop: c, plants: plantsPerSquare(c), lowSun: sunOf(sq) < c.sun, repeat: avoid(sq.bed, c) });
    byCrop.set(c.id, sq.bed);
  }
  const pairs = PAIRINGS.filter((p) => byCrop.has(p.a) && byCrop.get(p.a) === byCrop.get(p.b));
  return { beds: out, unplaced, pairs };
}

/** Where each crop is planted, as the model's `plants.plantings` (half "a" = north or west end). */
export function plantingsOf(plan: Plan) {
  return plan.beds.flatMap((b) => [b.north, b.south]).filter((s) => s.crop).map((s) => ({
    crop: s.crop!.id, bed: s.bed, half: s.half === "north" ? ("a" as const) : ("b" as const), plants: s.plants, ...(s.manual ? { manual: true } : {}),
  }));
}

export type BedCapacity = { n: number; sun: number | null; crops: Crop[]; plants: number; room: { half: Half; more: number; crop: Crop | null }[] };

/**
 * Per-bed capacity (M12, Q8): what each bed holds at Extension spacing and what room is left. An open half can
 * take more of the crop in the other half (the same count again); a fully open bed takes any crop.
 */
export function bedCapacity(plan: Plan): { beds: BedCapacity[]; full: number; withRoom: number; plants: number } {
  const beds = plan.beds.map((b) => {
    const sqs = [b.north, b.south];
    const crops = [...new Map(sqs.filter((s) => s.crop).map((s) => [s.crop!.id, s.crop!])).values()];
    const room = sqs.filter((s) => !s.crop && !s.closed).map((s) => {
      const other = sqs.find((x) => x !== s)!.crop;
      return { half: s.half, crop: other, more: other ? plantsPerSquare(other) : 0 };
    });
    return { n: b.n, sun: b.sun, crops, plants: sqs.reduce((t, s) => t + s.plants, 0), room };
  });
  return { beds, full: beds.filter((b) => !b.room.length).length, withRoom: beds.filter((b) => b.room.length).length, plants: beds.reduce((t, b) => t + b.plants, 0) };
}
