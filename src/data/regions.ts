/**
 * Local guidance from each state's land-grant Extension and experiment station.
 * Frost dates stay on NOAA (station nearest the yard); soil and sun stay on national data.
 * A state without an entry falls back to the national guides already cited in crops/timing.
 *
 * Every line names its source. Variety names are suggestions from the source, not endorsements.
 */

export type RegionSource = { label: string; href: string };

export type PestNote = { text: string; src: string };

export type RegionGuide = {
  state: string; // two-letter code
  name: string;
  extension: string; // shown in "Local guidance from ..."
  sources: Record<string, RegionSource>;
  /** Varieties suggested for the state, by crop id. Letters in brackets are disease resistance codes. */
  varieties: Record<string, { names: string[]; src: string }>;
  /** Pests and diseases to watch, by crop id. */
  pests: Record<string, { list: string; src: string }>;
  /** When pests show up, by crop id. */
  pestTiming: Record<string, PestNote[]>;
  /** State-specific planting rule, by crop id. */
  planting: Record<string, PestNote>;
  /** Weeks to start seeds indoors, where the state source differs from the national one. */
  weeks: Record<string, { weeks: [number, number]; src: string; note?: string }>;
  /** Short notes shown once on the timeline. */
  general: PestNote[];
  /** Resistance codes used in the variety names. */
  codes?: string;
};

// ---------- Connecticut: UConn Extension and the Connecticut Agricultural Experiment Station ----------

const CT_SRC = {
  uconnBasics: { label: "UConn Home & Garden Education Center: Vegetable garden basics and plant selections (2020)", href: "https://homegarden.cahnr.uconn.edu/vegetable-garden-basics-and-plant-selections" },
  caesPlanting: { label: "CT Agricultural Experiment Station: Planting your garden", href: "https://portal.ct.gov/-/media/caes/documents/publications/fact_sheets/forestry_and_horticulture/plantingyourgardenpdf.pdf" },
  uconnSuccession: { label: "UConn Home & Garden Education Center: Succession planting", href: "https://homegarden.cahnr.uconn.edu/factsheets/succession-planting" },
  uconnColeWorms: { label: "UConn Extension Vegetable IPM: Cole crop caterpillar pests", href: "https://ipm.cahnr.uconn.edu/cole-crop-worms-caterpillar-pests/" },
  uconnCpb: { label: "UConn Extension Vegetable IPM: Colorado potato beetle (2026)", href: "https://ipm.cahnr.uconn.edu/tomato-colorado-potato-beetle/" },
  caesCpb: { label: "CT Agricultural Experiment Station: Colorado potato beetle", href: "https://portal.ct.gov/caes/fact-sheets/entomology/colorado-potato-beetle-leptinotarsa-decemlineata" },
  uconnBasilDm: { label: "UConn Extension Vegetable IPM: Basil downy mildew (2025)", href: "https://ipm.cahnr.uconn.edu/basil-downy-mildew/" },
};

const V = (...names: string[]) => ({ names, src: "uconnBasics" });
const P = (list: string) => ({ list, src: "uconnBasics" });

const BRASSICA_PESTS = "cabbage worms, flea beetles, root maggots, aphids; disease: clubroot";
const BRASSICA_TIMING: PestNote[] = [
  { text: "The imported cabbageworm (the white butterfly) is usually the first caterpillar each year and has 3 to 5 generations from April to October. Cabbage loopers rarely build up before mid- to late summer.", src: "uconnColeWorms" },
  { text: "Cover spring plantings with floating row cover right after planting, edges sealed with soil, to keep out cabbage maggot flies, flea beetles and caterpillars. Skip covers on summer plantings; they get too hot.", src: "uconnColeWorms" },
];
const CPB_TIMING: PestNote[] = [
  { text: "Colorado potato beetle adults find plants in May; activity peaks in mid-June, so time plantings to miss the peak where you can.", src: "uconnCpb" },
];
const COOL_SOW: PestNote = { text: "Sow as soon as the soil can be worked without clodding, late March to early April in Connecticut.", src: "caesPlanting" };
const WARM_SOW: PestNote = { text: "Sow once the soil is above 60°F and frost danger is past, about mid-May in Connecticut.", src: "caesPlanting" };
const BRASSICA_WEEKS = { weeks: [5, 7] as [number, number], src: "caesPlanting" };
const NIGHTSHADE_WEEKS = { weeks: [8, 10] as [number, number], src: "caesPlanting", note: "8 or more weeks per CAES; 10 is a practical upper limit" };

export const CT: RegionGuide = {
  state: "CT",
  name: "Connecticut",
  extension: "UConn Extension and the Connecticut Agricultural Experiment Station",
  sources: CT_SRC,
  codes: "AL early blight, DM downy mildew, F fusarium wilt, M mosaic virus, N nematodes, PM powdery mildew, V verticillium wilt",
  varieties: {
    tomato: V("Early Girl", "Jet Star (F,V)", "Celebrity (F,M,V)", "Mountain Magic (AL)", "Roma (F,V) for sauce", "Sun Gold cherry"),
    pepper: V("New Ace", "Red Knight", "King of the North", "Giant Marconi"),
    eggplant: V("Beatrice", "Black Bell", "Falcon"),
    cucumber: V("Sweet Marketmore", "Fanfare", "County Fair", "Dasher II"),
    zucchini: V("Ambassador (PM)", "Raven", "Eight Ball", "Sunray yellow (PM)"),
    "winter-squash": V("Waltham Butternut", "Table Queen", "Bon Bon", "New England Blue Hubbard"),
    "bush-bean": V("Provider (M,PM)", "Derby (M,PM)", "Strike (M)", "Rocdor yellow (M)"),
    "pole-bean": V("Blue Lake", "Seychelles", "Kentucky Wonder"),
    pea: V("Sugar Snap", "Sugar Ann", "Cascadia", "Lincoln", "Oregon Giant snow pea"),
    corn: V("Honey Select", "Delectable", "Precious Gem"),
    "lettuce-leaf": V("Red Salad Bowl", "Oak Leaf", "Ruby"),
    "lettuce-head": V("Little Gem", "Tom Thumb", "Pensacola"),
    spinach: V("Bloomsdale", "Tyee", "Olympus for fall"),
    kale: V("Red Russian", "Toscano", "Winterbor"),
    chard: V("Bright Lights", "Fordhook Giant"),
    collards: V("Champion", "Flash", "Top Bunch"),
    arugula: V("Roquette", "Runway"),
    broccoli: V("Gypsy (DM)", "Marathon (DM)"),
    cabbage: V("Quick Start", "Gonzales", "Savoy Express", "Ruby Perfection red"),
    cauliflower: V("Freemont", "Snow Crown", "Graffiti purple"),
    kohlrabi: V("Grand Duke", "Konan"),
    carrot: V("Danvers", "Nantes", "Tendersweet"),
    beet: V("Forono", "Detroit Dark", "Boldor golden"),
    radish: V("Cherriette", "Easter Egg", "Everest"),
    turnip: V("Purple Top White Globe", "Tokyo Cross"),
    potato: V("Chieftain", "Kennebec", "Adirondack Red"),
    onion: V("Copra", "Walla Walla", "Candy", "Red Candy"),
    garlic: V("German Extra Hardy", "Russian Red"),
    leek: V("Lancelot", "King Richard"),
  },
  pests: {
    tomato: P("hornworms, aphids, whiteflies, cutworms, flea beetles, Colorado potato beetle; diseases: Septoria leaf spot, late blight, blossom end rot"),
    pepper: P("aphids, borers, tarnished plant bugs; blossom end rot"),
    eggplant: P("aphids, flea beetles, cutworms, Colorado potato beetle"),
    cucumber: P("cucumber beetles, squash vine borer, aphids; diseases: bacterial wilt, downy mildew"),
    zucchini: P("squash bug, squash vine borer, striped cucumber beetle; diseases: powdery mildew, bacterial wilt"),
    "winter-squash": P("squash bug, squash vine borer, striped cucumber beetle; diseases: powdery mildew, bacterial wilt"),
    "bush-bean": P("bean beetles, aphids, leafhoppers"),
    "pole-bean": P("bean beetles, aphids, leafhoppers"),
    pea: P("few pests; aphids"),
    corn: P("European corn borer, corn earworm"),
    "lettuce-leaf": P("aphids, slugs, leafminers, cutworms"),
    "lettuce-head": P("aphids, slugs, leafminers, cutworms"),
    spinach: P("spinach leafminer"),
    kale: P(BRASSICA_PESTS),
    collards: P(BRASSICA_PESTS),
    broccoli: P(BRASSICA_PESTS),
    cabbage: P(BRASSICA_PESTS),
    cauliflower: P(BRASSICA_PESTS),
    kohlrabi: P(BRASSICA_PESTS),
    chard: P("aphids, leafminers"),
    arugula: P("flea beetle"),
    carrot: P("carrot rust fly, carrot weevil"),
    beet: P("leafminer"),
    radish: P("cabbage root maggot"),
    turnip: P("flea beetles, cutworms, slugs"),
    potato: P("Colorado potato beetle, aphids, flea beetles, leafhoppers; early and late blight"),
    onion: P("onion maggot"),
    leek: P("onion maggot, thrips"),
    garlic: P("leek moth"),
  },
  pestTiming: {
    kale: BRASSICA_TIMING, collards: BRASSICA_TIMING, broccoli: BRASSICA_TIMING, cabbage: BRASSICA_TIMING, cauliflower: BRASSICA_TIMING, kohlrabi: BRASSICA_TIMING,
    potato: CPB_TIMING, eggplant: CPB_TIMING, tomato: CPB_TIMING,
    cucumber: [{ text: "Sow another hill about every 3 weeks and keep the seedlings under row cover until they flower, to dodge the cucumber beetles that spread bacterial wilt.", src: "uconnSuccession" }],
    basil: [{ text: "Basil downy mildew has been found in Connecticut fields by the end of July in recent years. It doesn't overwinter here; spores blow in each summer.", src: "uconnBasilDm" }],
  },
  planting: {
    beet: COOL_SOW, pea: COOL_SOW, radish: COOL_SOW, spinach: COOL_SOW, carrot: COOL_SOW, "lettuce-leaf": COOL_SOW,
    "bush-bean": WARM_SOW, "pole-bean": WARM_SOW, corn: WARM_SOW, cucumber: WARM_SOW, zucchini: WARM_SOW, "winter-squash": WARM_SOW,
  },
  weeks: {
    broccoli: BRASSICA_WEEKS, cabbage: BRASSICA_WEEKS, cauliflower: BRASSICA_WEEKS,
    tomato: NIGHTSHADE_WEEKS, pepper: NIGHTSHADE_WEEKS, eggplant: NIGHTSHADE_WEEKS,
  },
  general: [
    { text: "Southern and northern Connecticut can differ by two weeks or more, which is why your dates come from the weather station nearest your yard.", src: "uconnSuccession" },
    { text: "Harden transplants off outside for 1 to 2 weeks before planting, bringing them in only on frosty nights.", src: "caesPlanting" },
  ],
};

// ---------- New York: Cornell University and Cornell Cooperative Extension ----------

const NY_SRC = {
  cornellCatalog: { label: "Cornell Garden-Based Learning: Vegetable Varieties for NY Gardeners (2023 catalog; varieties New York gardeners rated 4+ stars, at least 4 reviews)", href: "https://smallfarms.cornell.edu/wp-content/uploads/2023/04/Vegetable-Varieties-for-NY-Gardeners-Catalog-2.pdf" },
  cornellTable: { label: "Cornell (Steve Reiners, Cornell AgriTech): Let's get ready to garden, Table 1 planting recommendations for New York (2021)", href: "https://cals.cornell.edu/school-integrative-plant-science/school-sections/horticulture-section/outreach-and-extension/pandemic-vegetable-gardening/pandemic-vegetable-gardening-2021-archive/lets-get-ready-garden" },
  cornellScb: { label: "Cornell IPM: Striped cucumber beetle fact sheet (2025)", href: "https://cals.cornell.edu/integrated-pest-management/outreach-education/fact-sheets/striped-cucumber-beetle-acalymma-vittatum-vegetable-ipm-fact-sheet" },
  cornellSvb: { label: "Cornell IPM: Squash vine borer fact sheet (2026)", href: "https://cals.cornell.edu/integrated-pest-management/outreach-education/fact-sheets/squash-vine-borer-melittia-cucurbitae-vegetable-ipm-fact-sheet" },
  cornellCpb: { label: "Cornell IPM: Colorado potato beetle fact sheet", href: "https://cals.cornell.edu/integrated-pest-management/outreach-education/fact-sheets/colorado-potato-beetle-leptinotarsa-decemlineata-vegetable-ipm-fact-sheet" },
  cornellOnion: { label: "Cornell IPM: Onion maggot and seedcorn maggot fact sheet (2025)", href: "https://cals.cornell.edu/integrated-pest-management/outreach-education/fact-sheets/onion-maggot-and-seedcorn-maggot-delia-antiqua-and-delia-platura" },
  cornellMbb: { label: "Cornell IPM: Mexican bean beetle fact sheet", href: "https://cals.cornell.edu/integrated-pest-management/outreach-education/fact-sheets/mexican-bean-beetle-epilachna-varivestis-vegetable-ipm-fact-sheet" },
};

const NYV = (...names: string[]) => ({ names, src: "cornellCatalog" });
const NYP = (text: string): PestNote => ({ text: `Cornell's table for New York: ${text}`, src: "cornellTable" });
const NYW = (w: number) => ({ weeks: [w, w + 1] as [number, number], src: "cornellTable", note: `Cornell's table says ${w} weeks before setting out; ${w + 1} is our practical upper limit` });
const NY_CUKE: PestNote[] = [
  { text: "Striped cucumber beetles leave the leaf litter once days average about 55°F, weeks before cucurbits go in. New York has two generations a year: new adults around late July and again in early September.", src: "cornellScb" },
  { text: "Cover small plantings with floating row cover or insect netting early, then take it off when flowers open so bees can pollinate.", src: "cornellScb" },
];
const NY_SQUASH: PestNote[] = [
  ...NY_CUKE,
  { text: "Squash vine borer moths fly from late June through July in the Northeast and lay eggs on cucurbit stems.", src: "cornellSvb" },
];
const NY_CPB: PestNote[] = [
  { text: "Colorado potato beetle adults come out of the soil once it warms to about 55°F, from May. New adults appear in July and a second round in August to September.", src: "cornellCpb" },
  { text: "Row cover protects young plants, but only where potatoes, tomatoes or eggplant didn't grow last year; otherwise beetles come up under it.", src: "cornellCpb" },
];
const NY_ONION: PestNote[] = [
  { text: "Onion maggot flies come out in late April through May and lay eggs at the base of young onions; seedlings are most at risk from this first generation.", src: "cornellOnion" },
];
const NY_BEAN: PestNote[] = [
  { text: "Mexican bean beetles return to beans in June. Damage peaks in July and again in late August.", src: "cornellMbb" },
];

// Variety names come from Cornell's gardener-rated catalog (community ratings, not disease trials).
export const NY: RegionGuide = {
  state: "NY",
  name: "New York",
  extension: "Cornell University and Cornell Cooperative Extension",
  sources: NY_SRC,
  varieties: {
    tomato: NYV("Sungold cherry", "Sun Sugar cherry", "Sweet 100", "Jasper", "Amish Paste", "Opalka", "Jet Star", "Celebrity", "Big Beef", "Cherokee Purple", "Brandywine", "Stupice"),
    pepper: NYV("New Ace", "Lady Bell", "Ace", "Carmen", "Jimmy Nardello's", "Lipstick", "Mad Hatter"),
    eggplant: NYV("Swallow", "Patio Baby"),
    cucumber: NYV("Marketmore 76", "Diva", "Corinto", "Lemon", "Sweet Slice", "Silver Slicer"),
    zucchini: NYV("Costa Romanesco", "Zephyr", "Eight Ball", "Spineless Perfection", "Elite"),
    "winter-squash": NYV("Waltham Butternut", "Burpee Butterbush", "Table Ace", "Royal Ace", "Carnival", "Buttercup", "Red Kuri"),
    pumpkin: NYV("Baby Bear", "Spirit"),
    "bush-bean": NYV("Provider", "Jade", "Masai", "Roc d'Or", "Dragon Tongue", "Royal Burgundy"),
    "pole-bean": NYV("Fortex", "Seychelles", "Northeaster", "Rattlesnake", "Trionfo Violetto", "Scarlet Runner"),
    pea: NYV("Sugar Snap", "Sugar Sprint", "Sugar Ann"),
    "lettuce-head": NYV("Buttercrunch", "Adriana", "Magenta", "Cherokee"),
    "lettuce-leaf": NYV("Red Sails", "Blade", "Flashy Trout Back romaine"),
    spinach: NYV("Bloomsdale Long Standing", "Giant Noble"),
    kale: NYV("Red Russian", "Vates", "Winterbor", "Lacinato"),
    chard: NYV("Bright Lights", "Fordhook Giant", "Rainbow"),
    collards: NYV("Champion", "Georgia Green", "Flash"),
    broccoli: NYV("Packman", "Green Goliath"),
    cabbage: NYV("Gonzales"),
    kohlrabi: NYV("Kolibri", "Lanro", "Purple Vienna"),
    carrot: NYV("Bolero", "Cosmic Purple", "Purple Haze", "Amarillo Yellow", "White Satin"),
    beet: NYV("Detroit Dark Red", "Chioggia", "Touchstone Gold", "Bull's Blood", "Red Ace", "Merlin", "Early Wonder"),
    radish: NYV("Easter Egg", "Hailstone", "Amethyst", "Red Satin"),
    potato: NYV("Yukon Gold", "Dark Red Norland", "All Blue", "Russian Banana", "Magic Molly"),
    onion: NYV("Copra", "Ailsa Craig Exhibition", "Stuttgarter", "Parade bunching"),
    garlic: NYV("German Extra Hardy", "Music"),
    leek: NYV("Lancelot"),
    basil: NYV("Prospera", "Everleaf Genovese", "Genovese", "Purple Ruffles"),
    parsley: NYV("Gigante d'Italia", "Krausa"),
    cilantro: NYV("Cruiser", "Calypso", "Santo"),
  },
  pests: {
    cucumber: { list: "striped cucumber beetle (spreads bacterial wilt; cucumbers and cantaloupe are the most susceptible)", src: "cornellScb" },
    cantaloupe: { list: "striped cucumber beetle (spreads bacterial wilt)", src: "cornellScb" },
    zucchini: { list: "squash vine borer, striped cucumber beetle", src: "cornellSvb" },
    "winter-squash": { list: "squash vine borer, striped cucumber beetle", src: "cornellSvb" },
    pumpkin: { list: "squash vine borer, striped cucumber beetle", src: "cornellSvb" },
    potato: { list: "Colorado potato beetle", src: "cornellCpb" },
    eggplant: { list: "Colorado potato beetle", src: "cornellCpb" },
    onion: { list: "onion maggot", src: "cornellOnion" },
    "bush-bean": { list: "Mexican bean beetle", src: "cornellMbb" },
    "pole-bean": { list: "Mexican bean beetle", src: "cornellMbb" },
  },
  pestTiming: {
    cucumber: NY_CUKE, cantaloupe: NY_CUKE, watermelon: NY_CUKE,
    zucchini: NY_SQUASH, "winter-squash": NY_SQUASH, pumpkin: NY_SQUASH,
    potato: NY_CPB, eggplant: NY_CPB,
    onion: NY_ONION,
    "bush-bean": NY_BEAN, "pole-bean": NY_BEAN,
  },
  planting: {
    "bush-bean": NYP("sow May 10 to July 15."), "pole-bean": NYP("sow May 10 to July 15."),
    beet: NYP("sow April 25 to July 25."), carrot: NYP("sow April 15 to July 11."),
    pea: NYP("sow April 1 to May 20."), spinach: NYP("sow April 1 to May 20, and again August 1 to September 15."),
    radish: NYP("sow April 10 to July 1, and again August 15 to September 15."),
    "lettuce-leaf": NYP("transplant April 10 to May 15; sow again August 1 to 30."), "lettuce-head": NYP("transplant April 10 to May 15; sow again August 1 to 30."),
    broccoli: NYP("set out April 15 to May 15, or July 20 to August 15 for fall."),
    cabbage: NYP("set out May 1 to July 10."), cauliflower: NYP("set out July 1 to 20 for a fall crop."),
    chard: NYP("sow April 15 to August 1."), turnip: NYP("sow April 25 to July 25."),
    onion: NYP("plant sets or transplants April 15 to June 1."), potato: NYP("plant seed pieces May 1 to June 10."),
    "sweet-potato": NYP("plant slips June 1 to 15."), garlic: NYP("plant cloves after October 15."),
    corn: NYP("sow May 25 to June 20."), cucumber: NYP("sow or set out May 25 to July 15."),
    zucchini: NYP("sow or set out May 25 to July 15."), "winter-squash": NYP("sow or set out May 25 to June 20."),
    pumpkin: NYP("sow or set out May 25 to June 20."), cantaloupe: NYP("sow or set out June 1 to 15."), watermelon: NYP("sow or set out June 1 to 20."),
    tomato: NYP("set out May 25 to June 20."), pepper: NYP("set out June 1 to 20."), eggplant: NYP("set out June 1 to 15."),
    asparagus: NYP("plant 1-year-old crowns April 15 to May 10."), rhubarb: NYP("plant crowns May 10 to June 1."),
  },
  weeks: {
    broccoli: NYW(5), cabbage: NYW(5), cauliflower: NYW(5), "lettuce-head": NYW(5),
    tomato: NYW(6), pepper: NYW(7), eggplant: NYW(7), onion: NYW(8),
    cucumber: NYW(3), zucchini: NYW(3), "winter-squash": NYW(3), pumpkin: NYW(3), cantaloupe: NYW(3), watermelon: NYW(3),
  },
  general: [
    { text: "Cornell's dates are written for the author's area around Cornell AgriTech in Geneva, where heat-loving crops go out about May 20. Your own frost dates still come from the weather station nearest your yard.", src: "cornellTable" },
    { text: "Cornell suggests waiting about three years before a crop family returns to the same bed; in a small garden it matters less, but still helps.", src: "cornellTable" },
  ],
};

// ---------- Massachusetts: UMass Extension (Center for Agriculture, Food, and the Environment) ----------

const MA_SRC = {
  umassChart: { label: "UMass Extension: Vegetable planting chart", href: "https://www.umass.edu/agriculture-food-environment/home-lawn-garden/fact-sheets/vegetable-planting-chart" },
  umassPlanning: { label: "UMass Extension: Planning a vegetable garden", href: "https://www.umass.edu/agriculture-food-environment/home-lawn-garden/fact-sheets/planning-vegetable-garden" },
  umassPlanting: { label: "UMass Extension: Planting a vegetable garden (updated 2026)", href: "https://www.umass.edu/agriculture-food-environment/home-lawn-garden/fact-sheets/planting-vegetable-garden" },
  umassTomato: { label: "UMass Extension: Tomato growing II", href: "https://www.umass.edu/agriculture-food-environment/home-lawn-garden/fact-sheets/tomato-growing-ii" },
  umassHeirloom: { label: "UMass Extension: Heirloom vegetable varieties (suggested for Massachusetts gardeners)", href: "https://www.umass.edu/agriculture-food-environment/home-lawn-garden/fact-sheets/heirloom-vegetable-varieties" },
  umassDisease: { label: "UMass Extension: Disease management in the home vegetable garden", href: "https://www.umass.edu/agriculture-food-environment/home-lawn-garden/fact-sheets/disease-management-in-home-vegetable-garden" },
  umassIcw: { label: "UMass Vegetable Program: Imported cabbageworm", href: "https://www.umass.edu/agriculture-food-environment/vegetable/fact-sheets/imported-cabbageworm" },
  umassBrassicaCats: { label: "UMass Vegetable Program: Caterpillars in brassica crops (2022)", href: "https://www.umass.edu/agriculture-food-environment/vegetable/fact-sheets/caterpillars-in-brassica-crops" },
  umassCpb: { label: "UMass Vegetable Program: Colorado potato beetle (2022)", href: "https://www.umass.edu/agriculture-food-environment/vegetable/fact-sheets/colorado-potato-beetle" },
};

const MAV = (...names: string[]) => ({ names, src: "umassHeirloom" });
const MAD = (list: string) => ({ list: `diseases: ${list}`, src: "umassDisease" });
const MA_COLE_DIS = MAD("Alternaria, black rot, clubroot (keep pH at 6.8 or more), downy mildew, fusarium yellows");
const MA_CUKE_DIS = MAD("bacterial wilt (control cucumber beetles), anthracnose, Alternaria leaf blight, cucumber mosaic virus, downy and powdery mildew");
const MA_SQUASH_DIS = MAD("powdery and downy mildew, anthracnose, scab, angular leaf spot, fruit rot, viruses");
const MA_BRASSICA: PestNote[] = [
  { text: "Imported cabbageworm (the white butterfly) has 3 to 4 generations a year in central New England.", src: "umassIcw" },
  { text: "Cabbage looper usually doesn't survive New England winters; numbers are rarely high before late July or August.", src: "umassBrassicaCats" },
];
const MA_CPB: PestNote[] = [
  { text: "Colorado potato beetle adults overwinter in the soil and come out in late spring. Planting potatoes after mid-June with a short-season variety often avoids the damage.", src: "umassCpb" },
];
const MA_COOL: PestNote = { text: "Sow about two weeks before the last expected frost, or as soon as the soil is loose and crumbly. Planting can be earlier in eastern and southern Massachusetts and later in the west and north.", src: "umassPlanning" };
const MA_COOL_TX: PestNote = { text: "Cool-weather transplants tolerate a little frost and can go out about two weeks before the average last frost.", src: "umassPlanting" };
const MA_WARM: PestNote = { text: "Sow or set out when all danger of frost is past and the soil has warmed to 60 to 65°F.", src: "umassPlanting" };

// UMass lists these varieties as heirlooms; it notes heirlooms on their own roots are unlikely to resist verticillium or fusarium wilt.
export const MA: RegionGuide = {
  state: "MA",
  name: "Massachusetts",
  extension: "UMass Extension",
  sources: MA_SRC,
  varieties: {
    tomato: MAV("Brandywine", "Red Brandywine", "Mortgage Lifter", "German Johnson", "Earl of Edgecombe", "Black Krim", "Matt's Wild Cherry", "Amish Paste", "San Marzano", "Striped Roman"),
    "pole-bean": MAV("Kentucky Wonder", "Scarlet Runner"),
    "bush-bean": MAV("Tendergreen Improved"),
    beet: MAV("Detroit"),
    cabbage: MAV("Early Jersey Wakefield"),
    carrot: MAV("Danvers Half Long", "Nantes"),
    corn: MAV("Golden Bantam"),
    cucumber: MAV("Boston Pickling", "Improved Long Green"),
    leek: MAV("Giant Musselburgh"),
    "lettuce-leaf": MAV("Black-Seeded Simpson"),
    cantaloupe: MAV("Hale's Best", "Jenny Lind"),
    potato: MAV("Green Mountain", "Irish Cobbler", "Kerr's Pink"),
    pumpkin: MAV("Howden"),
    radish: MAV("French Breakfast"),
    "winter-squash": MAV("Hubbard"),
  },
  pests: {
    tomato: { list: "flea beetle, tomato hornworm; diseases: early and late blight, fusarium and verticillium wilt", src: "umassTomato" },
    pepper: MAD("bacterial spot (rotate 2+ years away from tomato-family crops), cucumber mosaic virus, tobacco mosaic virus"),
    eggplant: MAD("anthracnose, verticillium wilt (don't follow tomato, pepper, potato or strawberry)"),
    potato: MAD("early and late blight, scab, verticillium and fusarium wilt"),
    cucumber: MA_CUKE_DIS, cantaloupe: MA_CUKE_DIS, watermelon: MA_CUKE_DIS,
    zucchini: MA_SQUASH_DIS, "winter-squash": MA_SQUASH_DIS, pumpkin: MA_SQUASH_DIS,
    broccoli: MA_COLE_DIS, cabbage: MA_COLE_DIS, cauliflower: MA_COLE_DIS,
    "bush-bean": MAD("anthracnose, bacterial blights, rust, white mold, root rot"), "pole-bean": MAD("anthracnose, bacterial blights, rust, white mold, root rot"),
    beet: MAD("leaf spots, downy mildew"), chard: MAD("leaf spots, downy mildew"),
    carrot: MAD("leaf blight, root-knot nematode, aster yellows (spread by six-spotted leafhopper)"),
    corn: MAD("maize dwarf mosaic virus, rust, Stewart's wilt (control corn flea beetle)"),
    "lettuce-leaf": MAD("gray mold, bottom rot, leaf spot, aster yellows"), "lettuce-head": MAD("gray mold, bottom rot, leaf spot, aster yellows"),
    onion: MAD("gray mold, downy mildew, purple blotch"),
    spinach: MAD("downy mildew (resistant varieties available), viruses, white rust"),
    radish: MAD("damping-off, Alternaria leaf spot"), turnip: MAD("downy mildew, Alternaria leaf spot"),
    asparagus: MAD("fusarium crown rot, asparagus rust"),
  },
  pestTiming: {
    broccoli: MA_BRASSICA, cabbage: MA_BRASSICA, cauliflower: MA_BRASSICA, kale: MA_BRASSICA, collards: MA_BRASSICA, kohlrabi: MA_BRASSICA,
    potato: MA_CPB, eggplant: MA_CPB,
    tomato: [{ text: "Tomatoes go out after frost danger, when temperatures average 55 to 60°F: from the first week of May to the second week of June depending on where you are in the state.", src: "umassTomato" }],
  },
  planting: {
    pea: MA_COOL, carrot: MA_COOL, "lettuce-leaf": MA_COOL, radish: MA_COOL, beet: MA_COOL, spinach: MA_COOL, arugula: MA_COOL,
    broccoli: MA_COOL_TX, cabbage: MA_COOL_TX, cauliflower: MA_COOL_TX, "lettuce-head": MA_COOL_TX,
    "bush-bean": MA_WARM, "pole-bean": MA_WARM, corn: MA_WARM, cucumber: MA_WARM, zucchini: MA_WARM, "winter-squash": MA_WARM, pumpkin: MA_WARM, cantaloupe: MA_WARM, watermelon: MA_WARM,
    pepper: MA_WARM, eggplant: MA_WARM, basil: { text: "UMass groups basil with beans, corn and squash: plant after the cool crops and before tomatoes and peppers.", src: "umassChart" },
  },
  weeks: {
    tomato: { weeks: [6, 8], src: "umassTomato" },
  },
  general: [
    { text: "UMass notes planting can be earlier in eastern and southern Massachusetts and later in the west and north. Your dates come from the weather station nearest your yard.", src: "umassChart" },
    { text: "Most vegetables need 6 to 8 hours of sun; tomatoes, peppers and squash need a full day, while lettuce and leafy greens handle a little shade.", src: "umassPlanning" },
  ],
};

// ---------- Rhode Island: URI Cooperative Extension ----------

const RI_SRC = {
  uriCalendar: { label: "URI Cooperative Extension: Rhode Island planting calendar for fruits and vegetables (2021; assumes last frost May 15, first frost Oct 15)", href: "https://web.uri.edu/wp-content/uploads/sites/2042/CoopExt-2021_PlantingCalendar.pdf" },
  uriTomato2026: { label: "URI Cooperative Extension: Fourth of July tomato is Plant of the Year (2026)", href: "https://www.uri.edu/news/2026/06/fourth-of-july-tomato-is-uri-cooperative-extensions-plant-of-the-year-producing-delicious-vine-ripened-tomatoes-as-early-as-independence-day/" },
};

const RIC = (text: string): PestNote => ({ text: `URI's calendar: ${text}`, src: "uriCalendar" });
// Weeks are read off the calendar: from the first indoor-start mark to the first transplant mark.
const RIW = (a: number, b: number) => a === b
  ? { weeks: [a, a + 1] as [number, number], src: "uriCalendar", note: `about ${a} weeks from URI's calendar marks; ${a + 1} is our practical upper limit` }
  : { weeks: [a, b] as [number, number], src: "uriCalendar", note: "read from URI's calendar marks, which are two weeks apart" };

export const RI: RegionGuide = {
  state: "RI",
  name: "Rhode Island",
  extension: "URI Cooperative Extension",
  sources: RI_SRC,
  varieties: {
    tomato: { names: ["Fourth of July (URI's 2026 Plant of the Year)", "Sungold cherry"], src: "uriTomato2026" },
  },
  pests: {},
  pestTiming: {},
  planting: {
    pea: RIC("sow March 1 to May 1."), spinach: RIC("sow March 1 to May 1, and again mid-August to mid-September."),
    radish: RIC("sow mid-March to mid-August."), carrot: RIC("sow mid-March to mid-July."),
    "lettuce-leaf": RIC("sow mid-March to mid-September."), "lettuce-head": RIC("start inside or sow mid-March to mid-April; transplant mid-May. Start again in August for a September transplant."),
    beet: RIC("sow April 1 to mid-August."), chard: RIC("sow mid-April to June 1, and again in August."),
    kale: RIC("start inside mid-March or sow in April; transplant May 1; sow again mid-July to September 1."), kohlrabi: RIC("sow April 1 to mid-September."),
    onion: RIC("plant sets April 1 to mid-April."), potato: RIC("plant seed potatoes April 1 to May 1."),
    turnip: RIC("sow mid-April to May 1, and again in August."),
    broccoli: RIC("start inside April 1, transplant mid-May; for fall, start in July and transplant in August."),
    cabbage: RIC("start inside March 1, transplant mid-April; again mid-June to mid-July for fall."),
    cauliflower: RIC("start inside mid-April, transplant mid-May; again in June, transplant in July."),
    corn: RIC("sow May 1 to mid-June."),
    "bush-bean": RIC("sow mid-May to August 1."), "pole-bean": RIC("sow mid-May to August 1."),
    cucumber: RIC("start inside April 1; transplant or sow mid-May to mid-June."),
    zucchini: RIC("sow mid-May to July 1."), "winter-squash": RIC("sow mid-May to mid-June."), pumpkin: RIC("sow mid-May to mid-June."),
    cantaloupe: RIC("start inside mid-April, transplant June 1."), watermelon: RIC("start inside mid-April, transplant June 1."),
    tomato: RIC("start inside mid-March to mid-April, transplant June 1. URI says tomatoes go in once nights stay at 50°F or above, typically around June 1."),
    pepper: RIC("start inside mid-March to April 1, transplant mid-May to June 1."),
    eggplant: RIC("start inside mid-March to April 1, transplant June 1."),
    "sweet-potato": RIC("plant slips June 1."), garlic: RIC("plant cloves mid-October."),
    asparagus: RIC("plant crowns mid-April to mid-May."),
  },
  weeks: {
    tomato: RIW(7, 11), pepper: RIW(6, 11), eggplant: RIW(9, 11),
    broccoli: RIW(6, 6), cauliflower: RIW(4, 4), cabbage: RIW(6, 6),
    cucumber: RIW(6, 6), cantaloupe: RIW(7, 7), watermelon: RIW(7, 7),
  },
  general: [
    { text: "URI's calendar assumes a last frost of May 15 and a first frost of October 15. Your own dates come from the weather station nearest your yard, so shift URI's timing to match.", src: "uriCalendar" },
    { text: "Harden transplants off by setting them outside for longer each day over several days before planting.", src: "uriCalendar" },
  ],
};

const GUIDES: Record<string, RegionGuide> = { CT, NY, MA, RI };

/** The local guide for a two-letter state code, or null to use the national guides. */
export function guideFor(state?: string | null): RegionGuide | null {
  return state ? GUIDES[state.toUpperCase()] ?? null : null;
}
