/**
 * Build steps (M13): the ordered steps for one garden, for every fence level and for no fence at all. Read from the
 * takeoff so counts, bags and hours move with the garden. Person-hours (Jason 12/13): a step with two people still
 * counts both. `estimated` = hours come from the Stage 5 prototype of the Excellent fence (still an estimate);
 * false = Proposed, our guess for the lower fence levels, to be replaced by Jason's or a builder's numbers.
 */
import { FOOTING, FENCE_TIERS, COVERS } from "./rules.ts";
import type { GardenFile, Takeoff } from "./types.ts";

export type Phase = "Lay out" | "Posts in concrete" | "Bed frames" | "Fence frame" | "Fence" | "Gate" | "Water" | "Soil" | "Paths" | "Covers";
export type BuildStep = {
  id: string; phase: Phase; title: string;
  /** How many times the step repeats (beds, posts, bays) and what one repeat is called. */
  repeat: number; unit?: string;
  /** Person-hours for ONE repeat, low and high. */
  hours: { low: number; high: number };
  /** Hours the concrete must set before this step may start (24 for the standard mix; see FOOTING.cureHours). */
  needsCureHours?: number;
  needs: string[];
  dig?: boolean;
  text: string;
  source?: string;
  estimated: boolean;
};

const h = (low: number, high = low) => ({ low, high });

export function buildSteps(file: GardenFile, t: Takeoff): BuildStep[] {
  const out: BuildStep[] = [];
  const add = (s: Omit<BuildStep, "needs" | "estimated"> & { needs?: string[]; estimated?: boolean }) => out.push({ needs: [], estimated: true, ...s });
  const fence = file.fence, tier = fence?.tier, fx = t.fence;
  const nBeds = file.beds.length;
  const cure = FOOTING.cureHours.value;
  const woodBeds = file.beds.filter((b) => b.type.kind === "wood" || b.type.kind === "lowSun").length;
  const tankBeds = file.beds.filter((b) => b.type.kind === "stockTank").length;
  const groundBeds = file.beds.filter((b) => b.type.kind === "inGround").length;
  const nPosts = fx?.posts.length ?? 0;
  const bag = (t.postSpec?.bagsPerConcretePost ?? 0);
  const conc = t.postSpec?.concretePosts ?? 0;
  const mixName = "Quikrete Concrete Mix 1101, 80 lb";
  const frost = file.frost.depthIn;

  add({ id: "lmarks", phase: "Lay out", title: "Check the 811 marks", repeat: 1, hours: h(0.5), dig: false,
    text: "Walk the whole area and look for paint or flags. A mark means the line runs within 1 1/2 ft of it on either side. If one crosses a post spot or a bed, move it before you dig.",
    source: "CGS § 16-345, \"approximate location\"" });
  if (fence) add({ id: "lfence", phase: "Lay out", title: "Stake the fence corners and post spots", repeat: 1, hours: h(1.5, 2), needs: ["lmarks"],
    text: `Set the corners and string the lines. Mark the ${nPosts} post spots from ${FENCE_TIERS[fence.tier].sheet}, with the gate opening between its two posts.` });
  add({ id: "lbeds", phase: "Lay out", title: "Stake and string the beds", repeat: nBeds, unit: "bed", hours: h(0.5, 0.75), needs: [fence ? "lfence" : "lmarks"],
    text: "Stake each bed where the plan puts it, long sides running north and south." });
  if (woodBeds) add({ id: "lsod", phase: "Lay out", title: "Strip the sod inside the bed strings", repeat: woodBeds, unit: "bed", hours: h(1, 1.5), needs: ["lbeds"], dig: true,
    text: "Slice under the turf with a flat spade and roll it off. Rake the bare soil level and stack the sod outside the fence line.", source: "B-102, keynote 8" });

  // ---- fence, by level
  const sheet = fence ? FENCE_TIERS[fence.tier].sheet : "";
  if (fence && tier) {
    const est = tier === "excellent";
    const setId = "fset";
    const posts = tier === "good" || tier === "better" ? 2 : tier === "best" ? conc : nPosts;
    add({ id: "fhole", phase: "Posts in concrete", title: tier === "good" || tier === "better" ? "Dig the two gate post holes" : "Dig the post holes", repeat: posts, unit: "post", hours: h(0.6, 0.8), needs: ["lfence"], dig: true, estimated: est,
      text: `Dig each hole 12 in across and ${Math.max(frost, FOOTING.minDepth.value) + FOOTING.gravelBelow} in deep: ${Math.max(frost, FOOTING.minDepth.value)} in to frost depth plus ${FOOTING.gravelBelow} in for gravel. Bell the bottom a little wider.`, source: "A1, A4" });
    add({ id: setId, phase: "Posts in concrete", title: "Set the posts in concrete", repeat: posts, unit: "post", hours: h(0.6, 0.8), needs: ["fhole"], estimated: est,
      text: `Tamp ${FOOTING.gravelBelow} in of gravel into the hole, stand the post plumb and brace it. Fill with ${bag} bags of ${mixName} and crown the top 1 1/2 in above grade. Wait ${cure} hours before the post takes any load.` });
    const cured = { needsCureHours: cure, needs: [setId] };
    if (tier === "good" || tier === "better") {
      add({ id: "ftpost", phase: "Fence", title: "Drive the steel T-posts", repeat: nPosts - 2, unit: "post", hours: h(0.1, 0.15), needs: ["lfence"], estimated: false, text: `Drive each T-post ${FENCE_TIERS[tier].lineEmbed} in into the ground along the string, on the ground side of the fence line.`, source: "UGA Extension Circular 1027-9" });
      add({ id: "fmesh", phase: "Fence", title: "Hang the mesh and the apron", repeat: 1, hours: h(2, 3), needs: ["ftpost"], estimated: false, text: "Clip the mesh to the posts, bury or pin the apron flat on the ground outside, and staple it every 2 ft.", source: "UGA Extension Circular 1027-9" });
      add({ id: "ghang", phase: "Gate", title: "Hang the gate kit", repeat: 1, hours: h(1, 1.5), ...cured, estimated: false, text: "Hang the leaf on its hinges between the gate posts, inswing, latch at 40 in. It must open a full 90°." });
    } else if (tier === "best") {
      add({ id: "fline", phase: "Fence", title: "Set the line posts", repeat: nPosts - conc, unit: "post", hours: h(0.4, 0.6), needs: ["lfence"], dig: true, estimated: false, text: "Dig and set the line posts 24 in deep, tamped, plumb on two faces. Concrete only at the corners and gate." });
      add({ id: "fbrace", phase: "Fence", title: "Fit the H-braces", repeat: t.pieces.filter((p) => p.tag === "HB").reduce((s, p) => s + p.qty, 0), unit: "brace", hours: h(0.75, 1), ...cured, estimated: false, text: "Notch the rail between the post pair, pin it, and run the doubled tension wire on the diagonal." });
      add({ id: "fdeer", phase: "Fence", title: "Hang the deer fence and the apron", repeat: 1, hours: h(5, 7), needs: ["fline", "fbrace"], estimated: false, text: "Pull the 8 ft deer fence tight to the posts, then fit the 3 ft mesh at the bottom and pin its apron on the ground outside." });
      add({ id: "ghang", phase: "Gate", title: "Build and hang the gate", repeat: 1, hours: h(5, 7), ...cured, estimated: false, text: "Build the 8 ft wood gate, hang it inswing and fit the hardware. It opens a full 90°." , source: "F-103" });
    } else {
      const sides = t.beams.length ? new Set(t.beams.map((b) => b.side)).size : 4, bays = Math.max(nPosts - 1, 1);
      add({ id: "fbeam", phase: "Fence frame", title: "Bolt on the beam", repeat: sides, unit: "side", hours: h(2, 2.75), ...cured, text: "Clamp the beam plies to the post faces, tops flush, joints centered on posts. Fit two through-bolts per post.", source: "F-104" });
      add({ id: "ftail", phase: "Fence frame", title: "Screw on the rafter tails", repeat: sides, unit: "side", hours: h(1.25, 1.75), needs: ["fbeam"], text: "Set the tails on edge across the beam, 16 in on center at most.", source: "F-104, keynote 11" });
      add({ id: "fframe", phase: "Fence frame", title: "Build the panel frame", repeat: bays, unit: "bay", hours: h(9 / 19, 12 / 19), ...cured, text: "Screw a cleat to each post face, then the rails top and bottom and the mid-rail.", source: "F-104 detail 5; F-901 step 6" });
      add({ id: "fkick", phase: "Fence frame", title: "Fit the kickboard and cattle panel", repeat: bays, unit: "bay", hours: h(6 / 19, 8 / 19), needs: ["fframe"], text: "Set the kickboard between the posts, bottom 1 in below grade. Cut the panel at a vertical wire and staple it to the outside of the frame.", source: "F-104 keynotes 4 and 5" });
      add({ id: "fcloth", phase: "Fence frame", title: "Hardware cloth, battens and apron", repeat: sides, unit: "side", hours: h(1.5, 2.25), needs: ["fkick"], text: "Staple the cloth over the low 24 in of every bay, screw the batten over its top edge, pin the apron flat outside.", source: "A2; F-104 keynotes 3, 30, 35" });
      add({ id: "fwire", phase: "Fence frame", title: "Run the deer wires", repeat: sides, unit: "side", hours: h(1, 1.25), needs: ["fcloth", "ftail"], text: "Screw the offset brackets into each post and run the high-tensile wire through them, tensioned at its strainer.", source: "F-104 keynotes 8, 33, 34" });
      add({ id: "gleaf", phase: "Gate", title: "Build the gate leaf", repeat: 1, hours: h(5, 7), needs: [], text: "Half-lap the rails into the stiles, square it, fit the brace and staple the panel on.", source: "F-501" });
      add({ id: "ghead", phase: "Gate", title: "Fit the header and sill", repeat: 1, hours: h(3, 4), ...cured, text: "Bolt a header to each face across the gate posts. Set the sill on the footing leave-out, top flush with grade.", source: "F-501; F-104 detail 4" });
      add({ id: "ghang", phase: "Gate", title: "Hang the gate", repeat: 1, hours: h(4, 5), needs: ["gleaf", "ghead"], text: "Hang the leaf inswing with the latch at 40 in. It opens a full 90° and a loaded wheelbarrow rolls through." , source: sheet });
    }
  }

  // ---- beds
  if (woodBeds) {
    add({ id: "bcut", phase: "Bed frames", title: "Cut the boards and posts", repeat: woodBeds, unit: "bed", hours: h(1), text: "Cut each bed's boards and corner posts to the cut list. Skip this if the yard cut them for you.", source: "B-201 cut list" });
    add({ id: "bbot", phase: "Bed frames", title: "Build the bottom course", repeat: woodBeds, unit: "bed", hours: h(1, 1.5), needs: ["bcut"], text: "Stand a post in each inside corner, 2 in below the bottom edge. Fit the ends between the sides and screw each board end into its post.", source: "B-102, keynote 4" });
    // by level: Good is one course and bare; Better adds the second course and the liner; Best adds the cap and stain
    const ty0 = file.beds.find((x) => x.type.kind === "wood" || x.type.kind === "lowSun")?.type;
    const bt = ty0 && (ty0.kind === "wood" || ty0.kind === "lowSun") ? ty0.tier : "better";
    const two = bt !== "good";
    if (two) add({ id: "btop", phase: "Bed frames", title: "Add the top course", repeat: woodBeds, unit: "bed", hours: h(1, 1.5), needs: ["bbot"], text: "Set the second row on the first, tops flush with the posts, and screw it the same way." });
    add({ id: "bset", phase: "Bed frames", title: "Set each frame and level it", repeat: woodBeds, unit: "bed", hours: h(0.5, 1), needs: [two ? "btop" : "bbot", "lsod"], dig: true, text: "Carry the frame onto its stripped patch, push the posts 2 in into the ground and level it along and across. Shim with soil, not stones.", source: "B-102, note 5" });
    if (two) add({ id: "bline", phase: "Bed frames", title: "Line the inside of the boards", repeat: woodBeds, unit: "bed", hours: h(0.5, 1), needs: ["bset"], text: "Staple the liner to the soil side of the boards only. Leave the bottom open so the bed drains.", source: "B-102, keynote 5" });
    if (bt === "best") {
      add({ id: "bcap", phase: "Bed frames", title: "Miter and fit the cap", repeat: woodBeds, unit: "bed", hours: h(1.5, 2.5), needs: ["bline"], estimated: false, text: "Miter the 2×6 cap at the corners and screw it down into the posts and boards.", source: "B-103" });
      add({ id: "bstain", phase: "Bed frames", title: "Stain the outside", repeat: woodBeds, unit: "bed", hours: h(1, 1.5), needs: ["bcap"], estimated: false, text: "Stain the outside faces and top edge only. Keep stain off anything that touches soil.", source: "B-103" });
    }
  }
  // stock tanks (B-104): pad, block rails, drain holes, set the tank; hours Proposed (model: 1.5 to 2.5 h a tank, two tanks a bed)
  if (tankBeds) {
    add({ id: "tpad", phase: "Bed frames", title: "Make a level pad", repeat: tankBeds, unit: "bed", hours: h(0.5, 0.75), needs: ["lbeds"], dig: true, estimated: false,
      text: "Strip the sod, level the spot and tamp 2 in of stone dust where the blocks go.", source: "B-104, keynote 7" });
    add({ id: "trail", phase: "Bed frames", title: "Lay the block rails", repeat: tankBeds, unit: "bed", hours: h(0.5, 0.75), needs: ["tpad"], estimated: false,
      text: "Six 4×8×16 solid blocks flat under each long side of each tank, 8 in clear between the rails so the drain holes stay open.", source: "B-104, keynote 6" });
    add({ id: "tdrill", phase: "Bed frames", title: "Drill the drain holes", repeat: tankBeds, unit: "bed", hours: h(0.75, 1.25), needs: ["trail"], estimated: false,
      text: "Seven 1/2 in holes along the centerline of each tank, 12 in apart. Pull the factory plug and leave it out. Deburr each hole and touch it up with zinc-rich spray; wear gloves.", source: "B-104, keynotes 3 to 5" });
    add({ id: "tset", phase: "Bed frames", title: "Set the tanks on the rails", repeat: tankBeds, unit: "bed", hours: h(0.5, 0.75), needs: ["tdrill"], estimated: false,
      text: "Two people carry each tank. Level it along and across; shim the blocks, not the tank." });
  }
  if (groundBeds) add({ id: "gamend", phase: "Soil", title: "Dig in the compost", repeat: groundBeds, unit: "bed", hours: h(1.5, 2.5), needs: ["lbeds"], dig: true, estimated: false,
    text: "Loosen the soil with a digging fork, spread 3 in of finished compost over it, fork it in and mound the bed about 6 in.", source: "B-201, in-ground beds" });
  const bedLast = tankBeds ? "tset" : groundBeds && !woodBeds ? "gamend" : !woodBeds ? "lbeds" : out.some((x) => x.id === "bstain") ? "bstain" : out.some((x) => x.id === "bline") ? "bline" : "bset";
  if (t.drip) {
    add({ id: "wmain", phase: "Water", title: "Run the drip head and main", repeat: 1, hours: h(2.25, 3.25), needs: ["lbeds"], text: "Screw the head onto the spigot: backflow preventer, timer, 25 psi regulator, filter. Run the main to each bed with a tee and riser at each.", source: "D-101; Clemson HGIC, Installing Drip Irrigation in Home Gardens" });
  }
  if (woodBeds || tankBeds) add({ id: "sfill", phase: "Soil", title: tankBeds ? "Fill each tank" : "Fill the bed", repeat: woodBeds + tankBeds, unit: "bed", hours: h(1.45, 2.2), needs: [bedLast, ...(t.drip ? ["wmain"] : [])],
    text: tankBeds ? "Half bagged soilless mix, half compost, one mix for the full depth, to 3 in below the rim. No gravel layer at the bottom. Water it in and top up after it settles." : "Mix 2 parts topsoil to 1 part compost as you go and fill to 1 in below the top of the boards.",
    source: tankBeds ? "B-104, keynote 8; UMD Extension" : "B-201; UConn HGEC and UMN Extension (mix)" });
  if (t.drip) {
    add({ id: "wemit", phase: "Water", title: "Lay the emitter lines", repeat: nBeds, unit: "bed", hours: h(0.5, 0.75), needs: [out.some((x) => x.id === "sfill") ? "sfill" : bedLast, "wmain"], text: tankBeds ? "Lay two runs of emitter tubing along each tank, bring the riser up over the rim, cap the ends and pin them down." : "Lay the emitter runs the length of the bed, connect them to the riser, cap the ends and pin them down." });
    add({ id: "wtest", phase: "Water", title: "Water deeply and test the drip", repeat: 1, hours: h(0.5, 1), needs: ["wemit"], text: "Run the timer. Look for a wet spot at every emitter, flush the line ends and tighten any fitting that leaks.", source: "Clemson HGIC" });
  }
  if (t.path.areaSqFt > 0 && t.path.surface !== "grass") add({ id: "pchips", phase: "Paths", title: "Spread the path material", repeat: 1, hours: h(3.25, 4.25), needs: [bedLast], text: `Spread the path material on every path: ${Math.round(t.path.areaSqFt)} sq ft.`, source: "Takeoff path" });

  // ---- covers: only while the gate is not hung
  if (fence && t.counts.some((c) => c.scope === "covers")) {
    add({ id: "ccover", phase: "Covers", title: "Net the planted beds", repeat: nBeds, unit: "bed", hours: h(0.25, 0.4), needs: [bedLast], estimated: false,
      text: `Bend ${COVERS.hoopsPerBed.value} PVC hoops over each planted bed and drape deer netting over them. ${COVERS.why} Take them off once the gate is hung.` });
  }
  // keep needs pointing at steps that exist
  const ids = new Set(out.map((s) => s.id));
  for (const s of out) s.needs = s.needs.filter((n) => n && ids.has(n));
  return out;
}

export const stepHours = (s: BuildStep) => ({ low: s.hours.low * s.repeat, high: s.hours.high * s.repeat });
export const totalHours = (steps: BuildStep[]) => steps.reduce((a, s) => { const x = stepHours(s); return { low: a.low + x.low, high: a.high + x.high }; }, { low: 0, high: 0 });
