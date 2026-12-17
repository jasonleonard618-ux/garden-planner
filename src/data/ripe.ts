import type { SrcKey } from "./sources";

/**
 * Ripe guide (M15). Every line is a paraphrase of the Iowa State Extension Vegetable Harvest Guide
 * (reviewed July 2023): days to maturity, the size and colour to pick at, and its harvest tip.
 * Crops that guide doesn't list (kale, chard, herbs, berries and others) have no entry; the screen
 * says so and points to the seed packet instead of making something up.
 * Pictures are the Gemini illustrations filed 2026-12-08 (public/ripe), captioned as made for Hortara.
 */
export type Ripe = {
  /** Days from sowing or transplanting to first pick, as the guide prints it. */
  days?: string;
  /** Days counted from flowering or silking, where the guide gives them. */
  afterFlower?: string;
  /** What ready looks like: size, colour, feel. */
  ready: string;
  /** How to pick it, or what goes wrong if you wait. */
  tip?: string;
  /** Filename in public/ripe (without .jpg), if we have a picture. */
  photo?: string;
  /** How many growth stages the picture shows, left to right: 2 = not yet, ready; 3 adds past its best. Absent = a single ready photo. */
  stages?: 2 | 3;
  src: SrcKey;
};

const S = "isuHarvest" as const;

export const RIPE: Record<string, Ripe> = {
  tomato: { days: "70 to 90 from transplants", afterFlower: "40 to 50 for slicing types", ready: "Fully coloured, red, orange or yellow by variety.", tip: "Pick fully ripe for the best flavor.", photo: "tomato", stages: 3, src: S },
  pepper: { days: "70 to 90 from transplants", afterFlower: "45 to 55 green, 60 to 70 coloured", ready: "Sweet peppers are 2 to 4 in. across and are usually picked green.", tip: "They can stay on the plant until they colour (red, yellow, orange or purple).", photo: "pepper", stages: 2, src: S },
  eggplant: { days: "75 to 90 from transplants", afterFlower: "25 to 40", ready: "A shiny skin, purple, white or green by variety.", photo: "eggplant", stages: 3, src: S },
  cucumber: { days: "55 to 65", afterFlower: "15 to 18 for slicing types", ready: "Dark green. Slicers 6 to 8 in. long, pickling types 2 to 4 in.", tip: "Pick every 2 to 3 days, and leave a short stem on the fruit.", photo: "cucumber", stages: 3, src: S },
  zucchini: { days: "50 to 60", afterFlower: "3 to 4 for zucchini, 6 to 7 for scallop", ready: "Zucchini 6 to 12 in. long (pick when about 2 in. across); scallop types 3 to 5 in. across with soft skin.", tip: "Pick every 2 to 3 days.", photo: "zucchini", stages: 3, src: S },
  "winter-squash": { days: "85 to 120", afterFlower: "55 to 60 acorn, 60 to 70 butternut, 80 to 90 hubbard", ready: "The rind is hard enough that a fingernail won't puncture it.", photo: "winter-squash", stages: 3, src: S },
  "bush-bean": { days: "50 to 70", afterFlower: "7 to 10", ready: "Pods 4 to 6 in. long and about as thick as a pencil.", photo: "bean", stages: 3, src: S },
  "pole-bean": { days: "50 to 70", afterFlower: "7 to 10", ready: "Pods 4 to 6 in. long and about as thick as a pencil.", photo: "bean", stages: 3, src: S },
  pea: { days: "55 to 85", ready: "Pods about 3 in. long and bright green. Snow peas: long and thin, just as seeds start to form. Snap peas: seeds nearly full size. Shell peas: peas full size.", photo: "pea", stages: 3, src: S },
  corn: { days: "70 to 105", afterFlower: "15 to 23 after silking", ready: "Kernels release a milky sap when you puncture one.", photo: "corn", stages: 2, src: S },
  "lettuce-leaf": { days: "45 to 60", ready: "Leaves 4 to 6 in. long.", tip: "Pick the outer leaves. Hot weather makes lettuce bitter.", photo: "lettuce", stages: 3, src: S },
  spinach: { days: "45 to 60", ready: "Plants 6 to 8 in. tall.", tip: "Pick the whole crop when plants start to bolt.", src: S },
  broccoli: { days: "50 to 65 from transplants", ready: "A blue-green head 6 to 7 in. across.", tip: "Cut before the yellow buds open. Side shoots can be picked after the main head.", photo: "broccoli", stages: 3, src: S },
  cabbage: { days: "60 to 90 from transplants", ready: "Heads large and firm.", src: S },
  cauliflower: { days: "55 to 80 from transplants", ready: "A creamy white head 6 to 8 in. across.", tip: "Tie the leaves over the head when it is 2 to 3 in. across to keep it white.", src: S },
  kohlrabi: { days: "55 to 70", ready: "Green bulb 2 to 3 in. across.", src: S },
  carrot: { days: "60 to 80", ready: "Orange, about 3/4 in. across.", tip: "Ready when the shoulder pushes up through the soil.", photo: "carrot", stages: 2, src: S },
  beet: { days: "50 to 70", ready: "Red, 2 to 3 in. across.", tip: "Up to a third of the leaves can be picked for greens without hurting the root.", photo: "beet", stages: 2, src: S },
  radish: { days: "25 to 40", ready: "1/2 to 2 in. across.", tip: "Radishes bigger than 2 in. are often pithy.", photo: "radish", src: S },
  turnip: { days: "45 to 70", ready: "2 to 3 in. across.", tip: "The leaves can be picked for greens.", src: S },
  potato: { days: "90 to 120", ready: "Tops have turned brown and died back.", tip: "Dig after the tops die.", photo: "potato", stages: 2, src: S },
  onion: { days: "100 to 120 from seed, 90 to 100 from sets", ready: "The tops have fallen over and dried.", photo: "onion", stages: 2, src: S },
  garlic: { days: "About 90 from cloves", ready: "Heads 2 to 3 in. across and the foliage has toppled and dried.", tip: "Or lift it just before the first frost.", photo: "garlic", stages: 2, src: S },
  leek: { days: "120 to 150 from seed", ready: "Stem wider than 1 in., about 2 in. across at most, before it starts to bulb.", src: S },
  okra: { days: "50 to 65", afterFlower: "4 to 6", ready: "Bright green pods about 3 in. long.", tip: "Pick often to keep the plant producing.", src: S },
  "sweet-potato": { days: "100 to 125", ready: "Gold or orange roots.", tip: "Dig just before or just after a frost kills the vines.", src: S },
  pumpkin: { days: "85 to 120", afterFlower: "60 to 90", ready: "Evenly orange all over.", tip: "Cut it with 3 to 4 in. of stem left on.", src: S },
  cantaloupe: { days: "75 to 100", afterFlower: "42 to 46", ready: "Yellow-tan between the netting, 5 to 10 in. across.", tip: "Ready when the stem separates easily from the fruit.", photo: "cantaloupe", stages: 2, src: S },
  watermelon: { days: "80 to 100", afterFlower: "50 to 60 large, 28 to 32 icebox", ready: "The belly where it rests on the ground turns from white to creamy yellow.", photo: "watermelon", stages: 2, src: S },
};
