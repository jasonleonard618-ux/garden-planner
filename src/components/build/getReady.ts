import type { Tier } from "@/lib/buildOptions";
import { dateLong, dateShort, FENCE_FT } from "./words";
import type { Project } from "./useProject";
import { buildSummary } from "@/model/summary";

const D = (s: string) => new Date(`${s}T12:00:00`);
export const addDays = (iso: string, n: number) => { const d = D(iso); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export type Task = {
  id: string; title: string; text: string; due: string | null; flag?: boolean; source?: string;
  action?: { label: string; to: "shopping" | "bid" | "windows" }; town?: boolean; note?: string;
};

/**
 * The Get ready list (frames F11 to F13). Every date works back from the first build day, or forward from the
 * schedule (fills, the gate, the path step). A hired fence swaps the fence tasks for the bid. Proposed lead times
 * (a few days to order or book) are ours, not a source's; the law's are cited on their tasks.
 */
export function getReadyTasks(p: Project): Task[] {
  const { b, sched, start, steps } = p;
  const fence = b.fence && b.file.fence ? b.file.fence : null;
  const fenceHired = p.hired.includes("fence");
  const tier = b.file.fence?.tier as Tier | undefined;
  const ft = tier ? FENCE_FT[tier] : 0;
  const xs = b.file.outline.map((q) => q.x), ys = b.file.outline.map((q) => q.y);
  const area = `${Math.round((Math.max(...xs) - Math.min(...xs)) / 12)} × ${Math.round((Math.max(...ys) - Math.min(...ys)) / 12)} ft`;
  const posts = b.fence?.postCount ?? 0;
  const t: Task[] = [];
  const firstFill = Object.values(sched.fills).sort()[0] ?? start;
  const lastFill = Object.values(sched.fills).sort().at(-1) ?? start;
  const dayOf = (id: string) => sched.days.find((d) => d.items.some((x) => x.step.id === id))?.date ?? null;
  const ticketEnd = addDays(addDays(start, -3), 30);

  if (fence && fenceHired) {
    t.push({ id: "bid", title: "Send the bid for the fence and gate", text: "The bid form lists the fence and gate as the base bid with its sheets. Allow a few weeks for prices to come back.", due: addDays(start, -49), action: { label: "Open the bid form", to: "bid" } });
    t.push({ id: "builder", title: "Pick a builder and agree their dates", text: "Ask for their insurance and who pulls any permit. Put their days on the calendar so the beds don’t block their truck.", due: addDays(start, -28) });
  }
  if (fence && ft > 6) {
    const meriden = p.town === "Meriden";
    t.push({ id: "town", title: `Check your town about the ${ft} ft fence`, flag: true, town: true, due: addDays(start, -21),
      text: `${meriden ? "Meriden caps back-yard fences at 6 ft and asks for a zoning permit for any fence. " : "Many towns cap back-yard fences near 6 ft and ask for a zoning permit. "}Connecticut needs a building permit for a fence over 7 ft. Ask the zoning office${fenceHired ? ", or ask your builder to" : " before you order"}: if the answer is no, you pick a lower fence and the list changes.`,
      source: `${meriden ? "Meriden zoning; " : ""}CT State Building Code. Checked Dec 14` });
  }
  if (fence && !fenceHired) t.push({ id: "line", title: "Find your property line", text: `The fence runs ${Math.round(b.fence?.fenceFt ?? 0)} ft. Know where the line is before you set the corners.`, due: addDays(start, -21) });
  t.push({ id: "crew", title: "Pick your first build day and crew", text: `${dateLong(start)}, ${p.crew} ${p.crew === 1 ? "person" : "people"}.`, due: null, note: "Done" });
  t.push({ id: "mark", title: "Mark the dig area in white", text: `Spray or flag the edge of the whole ${area} area${fence && !fenceHired ? `, with the ${posts} post spots inside` : ""}. Connecticut asks you to mark before you call.`, due: addDays(start, -3), source: "RCSA § 16-345-4(e)" });
  t.push({ id: "811", title: fenceHired ? "File your 811 ticket for the beds" : "File your 811 ticket",
    text: fenceHired
      ? "Your builder files their own ticket for the post holes; the law puts it on whoever digs. Yours covers stripping sod and setting the bed frames by hand, which Connecticut recommends."
      : `Call 811 or file at cbyd.com, at least 2 full business days and no more than 30 days before you dig. ${fence ? "You’ll rent a power auger, and Connecticut requires a ticket for that. " : ""}Your ticket runs to ${dateLong(ticketEnd)}.`,
    due: addDays(start, -3), source: fenceHired ? "CGS § 16-345" : "CGS § 16-345; RCSA § 16-345-4" });
  if (sched.lastDig && sched.lastDig > ticketEnd) {
    t.push({ id: "811b", title: "File a second 811 ticket", flag: true, due: addDays(ticketEnd, -2), source: "RCSA § 16-345-4(d)",
      text: `Your first ticket runs out ${dateLong(ticketEnd)}, and ${dateLong(sched.lastDig)} still ${p.crew === 1 ? "digs (setting the bed frames)" : "strips sod and sets frames"}. That’s hand digging, where Connecticut recommends a ticket, so file a new one so the marks still count.` });
  }
  t.push({ id: "private", title: "Ask about private lines", text: "Utilities don’t mark lines that only serve your house, like power to a shed or a sprinkler line.", due: addDays(start, -3) });
  t.push({ id: "order", title: fenceHired ? "Order the lumber, hardware and drip" : "Order the lumber, fencing, hardware and concrete", due: addDays(start, -7), action: { label: "Open the shopping list", to: "shopping" },
    text: `${b.takeoff.counts.filter((c) => (fenceHired ? c.scope !== "fence" && c.scope !== "gate" : true)).length} lines on the list.${!fenceHired && fence ? ` The ${b.takeoff.counts.find((c) => c.sku === "concrete-80")?.qty ?? 0} bags of post-hole concrete weigh ${((b.takeoff.counts.find((c) => c.sku === "concrete-80")?.qty ?? 0) * 80).toLocaleString()} lb, so have them delivered.` : ""}${fenceHired ? " The fence and gate are on the bid, not on your list." : ""}` });
  if (fence && !fenceHired && steps.some((s) => s.id === "fhole") && tier !== "good" && tier !== "better") t.push({ id: "auger", title: `Rent the auger for ${dateLong(start)}`, text: `A 12 in two-person power auger for the ${posts} post holes. Booking 3 days ahead is our suggestion.`, due: addDays(start, -3) });
  t.push({ id: "spots", title: "Choose spots for the lumber stack and soil pile", text: "Soil on a tarp outside the fence line where the truck can reach and a wheelbarrow can roll to the gate.", due: addDays(start, -1) });
  // tools: the ones the picked parts need; a hired fence drops its own tools
  const tools = [...new Set(buildSummary(b.file, b.takeoff).items.filter((i) => !(fenceHired && (i.type.startsWith("fence-") || i.type.startsWith("gate-")))).flatMap((i) => i.tools))];
  if (tools.length) t.push({ id: "tools", title: "Gather the tools", due: addDays(start, -2), source: "Tool lists from sheets B-101 to B-104 and F-101 to F-104",
    text: `Borrow, rent or buy: ${tools.map((x) => x[0].toLowerCase() + x.slice(1)).join(", ")}.` });
  const soil = b.takeoff.soil[0];
  if (soil) {
    const top = soil.parts.find((x) => x.key === "topsoil")?.orderCuYd, comp = soil.parts.find((x) => x.key === "compost")?.orderCuYd;
    const wait = Math.round((new Date(lastFill).getTime() - new Date(firstFill).getTime()) / 864e5 / 7);
    t.push({ id: "soil", title: "Book the soil and compost delivery", due: addDays(addDays(firstFill, -1), -2),
      text: `${top ?? ""}${top ? " cu yd screened topsoil" : "Screened soil"}${comp ? ` and ${comp} cu yd compost` : ""}, delivered ${dateLong(addDays(firstFill, -1))}, the day before the first bed fills. The last beds fill ${dateLong(lastFill)}${wait >= 2 ? `, so the pile waits ${wait} weeks: keep it on a tarp and covered` : ""}.` });
  }
  if (b.groups.some((g) => g.key === "covers")) {
    const gate = dayOf("ghang");
    t.push({ id: "covers", title: "Get covers for the planted beds", due: addDays(firstFill, -2), source: "Our advice, Proposed. Prices from Home Depot listings; on the shopping list under Covers.",
      text: `The first bed is planted ${dateLong(firstFill)}${gate ? ` and the gate hangs ${dateLong(gate)}` : ""}. Until then deer can walk in. Hoops of 1/2 in PVC pipe with deer netting over each bed keep them out. Buy 24 hoops (3 per bed) and one 7 × 100 ft roll of netting, about $310. They come off the day the gate is hung.` });
  }
  const chips = dayOf("pchips");
  if (chips) t.push({ id: "chips", title: "Line up the path material", text: `About ${b.takeoff.path.volumeCuYd.toFixed(1)} cu yd. Tree services often drop chips for free.`, due: addDays(chips, -2) });
  return t;
}
export const dueLabel = (d: string | null) => (d ? dateLong(d) : "");
export { dateShort };
