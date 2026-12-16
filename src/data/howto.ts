import type { SrcKey } from "./sources";

/**
 * Step-by-step how-to for each kind of garden task. Steps that an Extension page backs carry its
 * key; the rest are labeled "practical" (our wording, no Extension number behind it), so the
 * screen never presents them as sourced. Crop-specific tips come from TIMING (src/data/timing.ts)
 * and the state guide, not from here.
 */
export type TaskKind = "seeds-inside" | "harden-off" | "plant-out" | "sow-bed" | "buy-plants" | "harvest";
export type Step = { text: string; src: SrcKey | "practical" };

export const HOWTO: Record<TaskKind, { title: string; steps: Step[]; success: Step[] }> = {
  "seeds-inside": {
    title: "Start seeds inside",
    steps: [
      { text: "Fill clean trays or pots with a seed-starting mix, not garden soil.", src: "umnSeeds" },
      { text: "Sow at the depth on the packet and label each pot with the crop and date.", src: "practical" },
      { text: "Keep the mix evenly moist and warm; the best soil temperature for each crop is shown below.", src: "rutgers" },
      { text: "Once seedlings are up, keep lights a few inches above them and raise the lights as they grow.", src: "umnSeeds" },
    ],
    success: [
      { text: "Count back from your plant-out date, not forward from today. Starting too early gives leggy plants.", src: "rutgers" },
      { text: "Thin to one seedling per cell with scissors rather than pulling.", src: "practical" },
    ],
  },
  "harden-off": {
    title: "Harden off seedlings",
    steps: [
      { text: "Over about a week, give seedlings more sun and more time outside each day.", src: "rutgers" },
      { text: "Start in shade out of the wind for an hour or two, then lengthen the time and add sun.", src: "practical" },
      { text: "Bring them in if a frost or a hard wind is forecast.", src: "practical" },
    ],
    success: [
      { text: "Skip the days it's cold and rainy and just carry on the next day.", src: "practical" },
    ],
  },
  "plant-out": {
    title: "Plant seedlings in the bed",
    steps: [
      { text: "Pick a cloudy day, or plant in the evening.", src: "umnPlant" },
      { text: "Set each plant at the spacing shown for its crop, then water at the base.", src: "umnPlant" },
      { text: "Check the fence and gate before the plants go in.", src: "practical" },
    ],
    success: [
      { text: "Warm-season crops stall in cold soil, so waiting a few days costs less than planting too early.", src: "uga" },
    ],
  },
  "sow-bed": {
    title: "Sow seed in the bed",
    steps: [
      { text: "Rake the bed level and mark rows or blocks at the crop's spacing.", src: "practical" },
      { text: "Sow at the depth on the packet, cover, and water gently.", src: "practical" },
      { text: "Keep the top of the soil moist until seedlings are up.", src: "practical" },
    ],
    success: [
      { text: "Mark where you sowed so you can tell seedlings from weeds.", src: "practical" },
    ],
  },
  "buy-plants": {
    title: "Buy plants or sets",
    steps: [
      { text: "Choose healthy plants with firm, green growth.", src: "practical" },
      { text: "Plant on a cloudy day and water at the base.", src: "umnPlant" },
    ],
    success: [],
  },
  harvest: {
    title: "Start checking for harvest",
    steps: [
      { text: "Pick when the crop looks ready on the packet or in the ripe guide.", src: "practical" },
    ],
    success: [],
  },
};
