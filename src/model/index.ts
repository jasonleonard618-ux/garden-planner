/** One garden file -> one takeoff -> one validation. Every output reads from here. */
export * from "./rules.ts";
export * from "./types.ts";
export { DEFAULT_PRICES, findPrice, type PriceBook, type PriceEntry } from "./prices.ts";
export { takeoff, alternates, inputHash, bedGeometry, fenceLayout, gateGeometry, soilTakeoff, bagsPerPost, type Alternate } from "./takeoff.ts";
export { validate, validateSheet, renderGate, type Finding, type Validation, type SheetPlan } from "./validate.ts";
export { fromSiteProfileV1, fromProjectSetJson, withDefaults, type ProjectSetJson } from "./migrate.ts";
export { buildSummary, type SummaryItem } from "./summary.ts";
export { toLocal, toLonLat } from "./geometry.ts";
export { pickFit, sunNeedLabel, type PickFit, type PickVerdict } from "./plants.ts";
