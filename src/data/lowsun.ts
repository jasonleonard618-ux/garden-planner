/**
 * Low-sun path (M16, storyboard frames LS-00 to LS-05, Nov 28 2026). Every statement names its source; lines marked "ours" are
 * our own choice, not from a source. Light math: DLI = PPFD × hours × 3600 ÷ 1,000,000 (Virginia Tech SPES-720, 2025).
 */
import { rulesFor } from "./stateRules.ts";
export const FULL_SUN_HRS = 6;   // UConn, Vegetable Garden Basics: full sun is 6 to 8 hours; most vegetables need at least 6.

export type SunBand = { key: string; title: string; sub: string; head: string; from: number; to: number; groups: { k: string; v: string; tone: "ok" | "no" }[]; tipK: string; tip: string };
export const BANDS: SunBand[] = [
  { key: "lt2", title: "Under 2 hrs", sub: "heavy shade", head: "Nothing productive here.", from: 0, to: 2,
    groups: [{ k: "Vegetables", v: "None. Iowa State: no vegetable, fruit or herb will be productive in full shade.", tone: "no" },
             { k: "What to do", v: "Look for a sunny patch anywhere on the lot for a stock tank or pots.", tone: "ok" }],
    tipK: "Grow lights?", tip: "Here lights would carry the whole load. That works only for greens and herbs, and it means wiring a bed for every day of the season. See the light math before deciding." },
  { key: "2to4", title: "2 to 4 hrs", sub: "moderate shade", head: "Leafy greens, a few herbs.", from: 2, to: 4,
    groups: [{ k: "Vegetables", v: "Bok choy, mustard greens, spinach. Leaf lettuce, chard, kale and collards at 3 to 4 hours.", tone: "ok" },
             { k: "Herbs", v: "Mint.", tone: "ok" }, { k: "Fruit", v: "Raspberries and blackberries, currants, gooseberries.", tone: "ok" },
             { k: "Leave out", v: "Tomatoes, peppers, cucumbers, squash, melons, eggplant.", tone: "no" }],
    tipK: "Shift the season", tip: "Sow greens early in spring and again for fall. Under deciduous trees, the yard is sunnier before the leaves fill in. Tree roots also take water and food, so beds under trees need more of both (UC Master Gardeners)." },
  { key: "4to6", title: "4 to 6 hrs", sub: "light shade", head: "Greens, peas, beans, roots, herbs.", from: 4, to: 6,
    groups: [{ k: "Vegetables", v: "Arugula, beans, beets, bok choy, kale, lettuce, mustard, peas, radish, rhubarb, sorrel, spinach, chard. Broccoli, cauliflower and kohlrabi in spring or fall.", tone: "ok" },
             { k: "Herbs", v: "Basil, chervil, chives, cilantro, parsley, sage, scallions, tarragon, mint.", tone: "ok" },
             { k: "Fruit", v: "Strawberries, brambles, currants, gooseberries.", tone: "ok" },
             { k: "Leave out", v: "Tomatoes, peppers, squash, melons: UC Master Gardeners say unwise under 6 hours.", tone: "no" }],
    tipK: "Fruiting crops", tip: "If you want tomatoes anyway, put them in a container in the sunniest spot you have (Iowa State)." },
  { key: "6plus", title: "6 hrs or more", sub: "full sun", head: "Everything. You don't need this path.", from: 6, to: 99,
    groups: [{ k: "Vegetables", v: "All crops in the catalog. Fruiting crops do best with 8 to 10 hours (UC Master Gardeners).", tone: "ok" },
             { k: "UConn", v: "Full sun equals 6 to 8 hours of sun per day.", tone: "ok" }],
    tipK: "Back to the plan", tip: "The low-sun path shows only when no bed spot reaches 6 hours. This band is here so you can compare." },
];
export const bandFor = (hrs: number | null): number => (hrs == null ? 1 : BANDS.findIndex((b) => hrs < b.to));

export const BAND_SOURCES = ["Iowa State, Edible Plants in Shady Areas (Steil, 2025)", "Iowa State Extension (2025)", "UC Master Gardeners (2025)", "UConn, Vegetable Garden Basics"];

/** Daily light needs, mol/m²/day (Virginia Tech SPES-720, 2025; Purdue HO-238). */
export const LIGHT_CROPS: { name: string; lo: number; hi: number }[] = [
  { name: "Lettuce", lo: 12, hi: 17 }, { name: "Spinach", lo: 14, hi: 20 }, { name: "Parsley", lo: 10, hi: 15 },
  { name: "Basil", lo: 15, hi: 25 }, { name: "Tomato", lo: 20, hi: 30 }, { name: "Cucumber", lo: 20, hi: 30 },
];
export const PPFD_STEPS = [100, 150, 200, 250];   // µmol/m²/s at the leaves: what a typical LED over a bed gives (VT SPES-720: 100 to 250)
export const HOUR_STEPS = [12, 14, 16];
export const OPEN_SUN_DLI = { lo: 40, hi: 45 };   // Virginia summer open field (VT SPES-720)

export const dli = (ppfd: number, hours: number) => (ppfd * hours * 3600) / 1e6;

export function lightVerdict(d: number, crop: { name: string; lo: number; hi: number }): { tone: "ok" | "mid" | "no"; head: string; why: string } {
  const n = crop.name.toLowerCase();
  if (d >= crop.lo) return { tone: "ok", head: `Enough on its own for ${n}.`, why: `The lights alone reach the low end of what ${n} needs. Whatever sun the bed gets is a bonus. Keep the hours on a timer.` };
  if (d >= crop.lo * 0.6) return { tone: "mid", head: "A real boost, not the whole job.", why: `The lights cover about ${Math.round((d / crop.lo) * 100)}% of the low end for ${n}. With 2 to 4 hours of sun on the bed, it can get there. Worth it for leafy crops and herbs.` };
  return { tone: "no", head: `Lights can't carry ${n}.`, why: `Even the brightest setting here gives ${dli(250, 16).toFixed(1)} a day. ${crop.name} needs ${crop.lo} to ${crop.hi}. Grow it in a sunny patch and use the lights for greens.` };
}

/** Notice shown before E-101 can be downloaded (disclaimer revision of 2026-11-29). The version goes in the saved acknowledgment. */
export const E101_NOTICE_ID = "E-101-EL 2";
export const E101_ACK = "I understand Hortara does not design wiring. A licensed electrician will design, install and check any outlet, circuit and fixture connection for these lights, under a permit.";
export const ELECTRICIAN_LIST = [
  "An outdoor outlet near the bed with GFCI protection.",
  "A weather-resistant outlet under a while-in-use cover, so it stays covered with plugs in (NEC 406.9).",
  "Fixtures listed for wet locations, on cords rated for outdoor use.",
  "An outdoor-rated timer sized for the fixtures' total load.",
  "Any buried line: call 811 before digging.",
  "Which code edition your town uses.",
];
export const CT_FACTS = [
  "Electricians must be licensed by the Department of Consumer Protection.",
  "Only licensed contractors (E-1 and other odd-numbered licenses) can pull permits and sign contracts. Journeymen (E-2) work for a contractor.",
  "Connecticut has an exemption for owners working on their own single-family home. We could not confirm its exact wording, so ask your town building office what permit and inspection apply before you start. We still recommend a licensed electrician.",
];
export type ElectricalFacts = { name: string; lines: string[]; sources: string[] };
/** Who may wire the frame, by state: CT here, NY, MA and RI from `stateRules.ts`; any other state gets a pointer to its own rules. */
export function electricalFacts(state?: string | null): ElectricalFacts {
  const st = state?.toUpperCase();
  if (st === "CT") return { name: "Connecticut", lines: CT_FACTS, sources: ["CT Department of Consumer Protection"] };
  const r = rulesFor(st);
  if (r) return { name: r.name, lines: r.electrical.map((x) => x.text), sources: [...new Set(r.electrical.map((x) => r.sources[x.src].label))] };
  return { name: "Your state", lines: ["We don't have your state's electrician rules yet. Ask your town or county building office who may do the work and who pulls the permit."], sources: [] };
}
export const E101_LIMITS = [
  "No wiring diagrams, wire sizes or breaker sizes.",
  "No fixture brands until we test a shortlist; E-101 specs fixtures by performance.",
  "No promise of yield under lights. The light math shows what is possible, not what you'll pick.",
];
