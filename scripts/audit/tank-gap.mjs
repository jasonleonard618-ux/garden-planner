// Cost audit: reproduce the stock-tank frame prices (8 tanks, one per bed) from the model. Run: node --experimental-strip-types --no-warnings scripts/audit/tank-gap.mjs
import { modelFileFor } from "../../src/lib/gardenTakeoff.ts";
import { takeoff } from "../../src/model/takeoff.ts";
import { fitBeds, DEFAULT_BEDS } from "../../src/lib/beds.ts";
const LAT = 41.5382, LON = -72.807;
const kx = 111320 * Math.cos((LAT * Math.PI) / 180) * 3.28084, ky = 110574 * 3.28084;
const ll = (x, y) => [LON + x / kx, LAT + y / ky];
const outline = [ll(-15, -12), ll(15, -12), ll(15, 12), ll(-15, 12)];
const site = { id: "p-new", name: "x", state: "CT", zip: "06450", bedWidthFt: 4, bedLengthFt: 8 };
const beds = fitBeds(outline, { ...DEFAULT_BEDS, gateGapFt: 54 / 12 - 3 }).beds;
const f0 = modelFileFor(site, outline, beds, { bed: "better", fence: "excellent", drip: true, mat: "tank" });
for (const [size, perBed] of [["2x4",1],["2x6",1],["2x8",1],["3x8",1],["2x8",2]]) {
  const f = structuredClone(f0); f.beds = f.beds.map((b) => ({ ...b, type: { kind: "stockTank", size, perBed } }));
  const t = takeoff(f); console.log(size, "x", perBed, "per bed:", t.cost.totalUsd.toFixed(2));
}
