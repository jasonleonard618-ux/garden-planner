// Free sun map for strangers (M16 part 2, frames AD-00 to AD-02): helpers with no browser or React in them, so the checks can run in Node.
import type { Patch } from "./sunnypatch.ts";

/** The public sun map is off until PUBLIC_SUN_MAP=1 is set on the host, so merging this code never opens the site by accident. */
export const publicSunOpen = () => process.env.PUBLIC_SUN_MAP === "1";

/** The only API paths a stranger may call, and how often (per IP, per minute). They all call free public data services. */
export const PUBLIC_SUN_API = ["/api/suggest", "/api/geocode", "/api/site", "/api/surface"] as const;
export const PUBLIC_SUN_LIMIT = 40;

/** Town and state from a place label such as "48 Sample Lane, Meriden, CT 06450": never the street (AD-02 privacy rule). */
export function townOf(label: string, state?: string): string | null {
  const parts = label.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length < 2) return null;
  const town = parts[1];
  if (!town || /\d/.test(town)) return null;
  const st = state ?? parts[2]?.split(/\s+/)[0];
  return st ? `${town}, ${st}` : town;
}

export const ENOUGH = 6; // hours of direct sun a tomato needs (rules.ts SUN_NEED)

export type SunCardText = { big: string; unit: string; line: string; title: string };

/** The words on the share card. Under 6 hours it says "Shade-smart garden" and skips "enough for tomatoes" (AD-02). */
export function cardText(hours: number | null, seasonLabel: string, town: string | null): SunCardText {
  const where = `${town ? town.toUpperCase() : "MY YARD"} · ${seasonLabel.toUpperCase()}`;
  if (hours == null) return { big: "–", unit: "hrs of sun", line: "I'm checking my yard's sun.", title: `MY YARD · ${where}` };
  const big = hours.toFixed(1);
  if (hours >= ENOUGH) return { big, unit: "hrs of sun", line: "at my sunniest spot. Enough for tomatoes.", title: where };
  return { big, unit: "hrs of sun", line: "at my sunniest spot. Shade-smart garden.", title: where };
}

/** What the person is told after the scan: the best open patch, or why there isn't one. */
export function headline(patches: Patch[] | null): { hours: number | null; text: string } {
  if (!patches) return { hours: null, text: "" };
  if (!patches.length) return { hours: null, text: "We found no open spot within about 130 ft with 5 or more hours of direct sun. Shade-tolerant crops and containers in the sunniest corner still work." };
  const best = patches[0];
  const h = Math.round(best.hours * 10) / 10;
  return {
    hours: h,
    text: best.reaches6 ? `${h} hrs of direct sun at the best open spot, about ${Math.round(best.metres * 3.28084)} ft ${best.dir} of the address. That is enough for tomatoes, peppers and squash.`
      : `${h} hrs at the best open spot. Under 6 hours, so fruiting crops will struggle; leafy greens, herbs and roots are fine.`,
  };
}

/** Small per-IP rate limit for the public routes. In memory, so each server instance counts for itself: a brake, not a guarantee. */
const hits = new Map<string, { n: number; t: number }>();
export function overLimit(ip: string, now = Date.now(), limit = PUBLIC_SUN_LIMIT): boolean {
  const h = hits.get(ip);
  if (!h || now - h.t > 60_000) { hits.set(ip, { n: 1, t: now }); if (hits.size > 5000) hits.clear(); return false; }
  h.n++;
  return h.n > limit;
}
