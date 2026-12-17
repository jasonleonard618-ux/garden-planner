import { BED_TIERS, FENCE_TIERS, MATS, PATHS, WATERS, MATTERS, critterOf, mattersOf, matOf, type BuildChoices, type Tier } from "@/lib/buildOptions";
import type { GardenTakeoff } from "@/lib/gardenTakeoff";

export const usd2 = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const dateShort = (iso: string) => new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });
export const dateLong = (iso: string) => `${new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { weekday: "short" })} ${new Date(`${iso}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
/** Fence heights as the frames and sheets call them: Excellent is 9 ft with the beam (buildOptions says 8 ft of fabric). */
export const FENCE_FT: Record<string, number> = { good: 2.5, better: 4, best: 8, excellent: 9 };
const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
export const numWord = (n: number) => NUM[n] ?? String(n);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const halves = (n: number) => { const w = Math.floor(n), h = n - w; return h >= 0.75 ? `${w + 1}` : h >= 0.25 ? (w ? `${w} 1/2` : "1/2") : `${w}`; };

const BED_NO = { good: 1, better: 2, best: 3 } as const;
const FENCE_NO: Record<Tier, number> = { good: 1, better: 2, best: 3, excellent: 4 };

/** The headline for Your project, from the picks (storyboard frames F02 to F05). */
export function headline(c: BuildChoices, nBeds: number): string {
  const mat = matOf(c.mat);
  const beds = mat === "tank" ? `${cap(numWord(nBeds))} stock tank beds` : mat === "ground" ? `${cap(numWord(nBeds))} in-ground beds` : `${cap(numWord(nBeds))} ${c.bed === "good" ? "one-board " : ""}${MATS[mat].name.toLowerCase()} beds`;
  const water = c.water === "hand" || (!c.drip && c.water !== "soaker") ? ", watered by hand" : c.water === "soaker" ? ", watered by soaker hose" : ", watered by drip";
  if (c.fence === "none") return `${beds}, open to the yard for now.`;
  if (c.fence === "excellent") return `${beds} inside a 9 ft cedar fence with a pergola beam.`;
  const fence = { good: "behind a rabbit fence", better: "behind a 4 ft fence for rabbits and raccoons", best: "behind an 8 ft deer fence" }[c.fence];
  return `${beds} ${fence}${water}.`;
}

export function lede(c: BuildChoices): string {
  const k = critterOf(c), m = MATTERS[mattersOf(c)].label;
  if (c.fence === "excellent") return `Your saved answers: ${m}, and ${k === "deer" ? "deer get in" : "your own pick"}. You added the Excellent upgrade on the Fence line.`;
  if (c.fence === "none") return "You haven't seen anything get in, so there's no fence on the list. The beds, soil, drip and paths are the whole job.";
  if (c.critter == null && c.matters == null) return `We started you on ${m} and a ${FENCE_TIERS[c.fence as Tier].name} fence. Change either answer and every line below follows.`;
  return `${m} and ${{ rabbits: "rabbits", raccoons: "rabbits and raccoons", deer: "deer", unsure: "a fence we aren't sure of yet", none: "no critters" }[k]}. Change either answer and every line below follows.`;
}

export const MATTERS_NOTE: Record<string, string> = {
  lowest: "Lowest cost fills in Good beds, wood chips and hand watering. Each line stays changeable on its own.",
  balanced: "Balanced fills in Better beds, wood chips and drip. Each line stays changeable on its own.",
  last: "Built to last fills in Best beds, pea gravel and drip. Each line stays changeable on its own.",
};
export function critterNote(c: BuildChoices): string {
  const k = critterOf(c);
  if (k === "none") return "No fence for now, so no gate, no posts and no town check. Add one later from the Fence line if something starts eating the lettuce.";
  if (c.fence === "excellent") return `${k === "deer" ? "+ deer points to a Best fence. " : ""}You took the upgrade: Excellent, cedar frames with a pergola beam.`;
  if (k === "unsure") return "Not sure starts you on a Good fence, the rabbit level. If deer turn up, the Fence line moves you up.";
  return `${{ rabbits: "Rabbits", raccoons: "+ raccoons", deer: "+ deer" }[k]} points to a ${FENCE_TIERS[c.fence as Tier].name} fence.`;
}

export type Line = { key: string; kicker: string; title: string; text: string; detail?: string; price: number; badge?: string; photo?: string };

/** The lines under the stats: one per choice, with its price from the takeoff. */
export function projectLines(g: GardenTakeoff, c: BuildChoices): Line[] {
  const { takeoff: t, file } = g;
  const sum = (...keys: string[]) => g.groups.filter((x) => keys.includes(x.key)).reduce((s, x) => s + x.subtotal, 0);
  const n = file.beds.length, mat = matOf(c.mat);
  const soilCuYd = (t.soil[0]?.netCuFt ?? 0) / 27;
  const out: Line[] = [];
  const bedSheet = MATS[mat].own ? "B-104" : `B-10${BED_NO[c.bed]}`;
  out.push({ key: "beds", kicker: "Beds and soil",
    title: mat === "tank" ? "Stock tank beds" : mat === "ground" ? "In-ground beds" : `${BED_TIERS[c.bed].name} ${MATS[mat].name.toLowerCase()} beds`,
    text: mat === "tank" || mat === "ground" ? MATS[mat].sub : `${BED_TIERS[c.bed].summary} Sheet ${bedSheet}.`,
    detail: `${n} beds, ${c.mat === "tank" ? (c.tanks === 1 ? "1 tank each" : "2 tanks each") : "4 × 8 ft"}, ${halves(soilCuYd)} cu yd fill`, price: sum("beds", "soil") });
  const pk = c.path ?? "chips";
  out.push({ key: "paths", kicker: "Paths", title: PATHS[pk].name, text: PATHS[pk].sub, detail: `${Math.round(t.path.areaSqFt)} sq ft, ${halves(t.path.volumeCuYd)} cu yd`, price: sum("paths") });
  const w = c.water ?? (c.drip ? "drip" : "hand");
  out.push({ key: "water", kicker: "Water", title: WATERS[w].name, text: w === "hand" ? "A hose or a can, about an inch a week. Nothing to buy or build." : WATERS[w].sub + (w === "drip" ? " Sheet D-101." : ""),
    detail: t.drip ? `${n} beds, ${Math.round(t.drip.emitterFt)} ft of emitter line` : undefined, price: sum("water") });
  if (c.fence !== "none" && g.fence) {
    const ft = FENCE_TIERS[c.fence as Tier];
    out.push({ key: "fence", kicker: "Fence and gate", title: c.fence === "excellent" ? "Excellent, with pergola" : `${ft.name}, ${ft.heightIn} in`,
      text: `${ft.summary} Sheet F-10${FENCE_NO[c.fence as Tier]}.`,
      detail: `${Math.round(g.fence.fenceFt)} ft + ${Math.round(g.fence.gateClearFt)} ft gate, ${g.fence.postCount} posts`,
      badge: ft.heightIn > 72 ? "Over 6 ft: check your town first" : undefined, price: sum("fence") });
    const cv = sum("covers");
    if (cv > 0) out.push({ key: "covers", kicker: "Covers for planted beds", title: "Hoops and deer netting", text: "Needed only until the gate is hung: until then deer can walk in. They come off that day.", detail: "24 hoops of 1/2 in PVC and one 7 × 100 ft roll of netting", price: cv });
  } else out.push({ key: "fence", kicker: "Fence and gate", title: "No fence", text: "No gate, no posts, no concrete and nothing for the town to check. The beds stay open to the yard.", price: 0 });
  return out;
}

/** Headline and lede for Get ready (frames F11 to F13). */
export function readyWords(hiredFence: boolean, townCheck: boolean, startLabel: string): { title: string; lede: string } {
  if (hiredFence) return { title: "Get the fence bid out first. Your builder handles the post holes.", lede: "You hired out the fence and gate, so their steps left Build it and went on the bid form." };
  const works = `Every date works back from your first build day, ${startLabel}.`;
  return townCheck
    ? { title: "Sort out the town and the 811 ticket before you buy a board.", lede: `${works} The town question comes first because its answer can change the fence.` }
    : { title: "File the 811 ticket before you buy a board.", lede: `${works} Nothing here waits on the town, so the ticket and the order come first.` };
}
