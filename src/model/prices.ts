/**
 * Dated, regional unit prices. Every cost line points at one entry here, so a screen, the bid form and a PDF
 * can only ever show the same number. Prices are estimates for planning, never quotes.
 *
 * `placeholder: true` marks a provisional figure nobody has checked against a listing yet; validation warns
 * on every one so they get replaced before launch.
 */
export type PriceEntry = {
  sku: string;
  item: string;
  unit: string;
  usd: number;
  region: string;           // "CT" | "US"; lookup falls back region -> "US"
  source: string;
  asOf: string;             // ISO date
  placeholder?: boolean;
  /** "retail" (default): a Home Depot or Lowe's shelf item. "lumberyard": cedar and other stock a hardware store does not carry in these lengths; needs a yard quote (Jason 2026-12-17). */
  channel?: "retail" | "lumberyard";
};
export type PriceBook = { version: string; entries: PriceEntry[] };

const APP = "Light & Loam starting estimate (the app's first price list, src/lib/build.ts until M11)";
const B104 = "Tractor Supply (CountyLine) and Behlen Country listings, per sheet B-104";
const TBD = "Provisional, not yet checked against a listing";

/** Lumber is priced per linear foot so any stock length the cut optimizer picks has a price. */
const lf = (sku: string, item: string, usd: number, source = APP, placeholder = false, channel?: "lumberyard"): PriceEntry =>
  ({ sku, item, unit: "lin ft", usd, region: "US", source, asOf: "2026-11-27", placeholder, ...(channel ? { channel } : {}) });
const YARD = "Lumberyard stock. The app's Nov 27 starting estimate; a yard quote is needed (see docs/cost-audit.md)";

const BASE_ENTRIES: PriceEntry[] = [
    // lumber, per linear foot (from the app's per-board prices: $42 per 8 ft cedar 2×10 = $5.25/ft, etc.)
    lf("cedar-2x10", "Cedar 2×10", 5.25, YARD, true, "lumberyard"),
    lf("cedar-2x8", "Cedar 2×8", 3.75, YARD, true, "lumberyard"),
    lf("cedar-2x6", "Cedar 2×6", 3.0, YARD, true, "lumberyard"),
    lf("cedar-2x4", "Cedar 2×4", 1.75, YARD, true, "lumberyard"),
    lf("cedar-4x4", "Cedar 4×4", 3.75, YARD, true, "lumberyard"),
    lf("cedar-1x2", "Cedar 1×2", 0.75, TBD, true),
    lf("pine-2x10", "Untreated pine 2×10", 2.36),
    lf("pine-2x6", "Untreated pine 2×6", 1.35),
    lf("pine-4x4", "Untreated pine 4×4", 1.69),
    lf("pt-4x4", "Pressure-treated 4×4, ground contact", 2.2),
    lf("pt-2x6", "Pressure-treated 2×6, ground contact", 1.33),
    lf("pt-2x4", "Pressure-treated 2×4, ground contact", 0.9, TBD, true),
    { sku: "panel", item: 'Cattle panel, 16 ft × 50"', unit: "panel", usd: 40, region: "US", source: APP, asOf: "2026-11-27" },
    // beds
    { sku: "screw-3in", item: '#10 × 3" exterior screws, box of 75', unit: "box", usd: 12, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "liner-roll", item: "6 mil poly liner, 10 × 25 ft", unit: "roll", usd: 25, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "stain-gal", item: "Semi-transparent exterior stain", unit: "gal", usd: 45, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "tank-2x4x2", item: "Galvanized stock tank, 2 × 4 × 2 ft", unit: "tank", usd: 170, region: "US", source: B104, asOf: "2026-11-27" },
    { sku: "tank-2x6x2", item: "Galvanized stock tank, 2 × 6 × 2 ft", unit: "tank", usd: 240, region: "US", source: B104, asOf: "2026-11-27" },
    { sku: "tank-2x8x2", item: "Galvanized stock tank, 2 × 8 × 2 ft", unit: "tank", usd: 292, region: "US", source: B104, asOf: "2026-11-27" },
    { sku: "tank-3x8x2", item: "Galvanized stock tank, 3 × 8 × 2 ft", unit: "tank", usd: 415, region: "US", source: B104, asOf: "2026-11-27" },
    { sku: "block-4x8x16", item: "Solid concrete block, 4 × 8 × 16 in", unit: "block", usd: 3, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "stone-dust", item: "Stone dust (paver base), 0.5 cu ft bag", unit: "bag", usd: 6, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "galv-spray", item: "Zinc-rich cold-galvanizing spray", unit: "can", usd: 15, region: "US", source: APP, asOf: "2026-11-27" },
    // soil
    { sku: "topsoil-yd", item: "Screened topsoil, bulk", unit: "cu yd", usd: 45, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    { sku: "compost-yd", item: "Finished compost, bulk", unit: "cu yd", usd: 45, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "soilless-bag", item: "Soilless potting mix, 2 cu ft bag", unit: "bag", usd: 15, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    // fence
    { sku: "tpost-4", item: "Steel T-post, 4 ft", unit: "post", usd: 6, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "tpost-6", item: "Steel T-post, 6 ft", unit: "post", usd: 8, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "hex-3x50", item: "1 in hex mesh, 3 ft × 50 ft", unit: "roll", usd: 35, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "hex-4x50", item: "1 in hex mesh, 4 ft × 50 ft", unit: "roll", usd: 45, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "weld-4x50", item: "Welded wire, 4 ft × 50 ft", unit: "roll", usd: 70, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "deer-8x100", item: "Deer fence, 8 ft × 100 ft", unit: "roll", usd: 110, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "staples-25", item: "Landscape staples, pack of 25", unit: "pack", usd: 8, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "hw-cloth-2x50", item: '1/2 in galvanized hardware cloth, 24 in × 50 ft', unit: "roll", usd: 75, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    { sku: "cloth-staples-250", item: '1" HDG poultry staples, box of 250', unit: "box", usd: 8, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    { sku: "fence-staples-lb", item: '1 1/2" HDG fence staples', unit: "lb", usd: 6, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    // Standard post concrete (Jason, 2026-12-15): Quikrete Concrete Mix 1101, 80 lb, the regular mix, not fast-setting.
    { sku: "concrete-80", item: "Quikrete Concrete Mix 1101, 80 lb bag", unit: "bag", usd: 6.18, region: "US", source: "Home Depot listing, Quikrete 80 lb. Concrete Mix 110180, national price valid to 2026-12-15 (store price may differ; Lowe's not checked)", asOf: "2026-12-15", placeholder: true },
    // Optional swap, not in any takeoff: saves the 24 hour wait. Price from the Tractor Supply listing of 2026-11-25.
    { sku: "concrete-50-fast", item: "Quikrete Fast-Setting Concrete Mix 1004, 50 lb bag", unit: "bag", usd: 14.99, region: "US", source: "Tractor Supply listing, Nov 25 copy", asOf: "2026-11-25", placeholder: true },
    { sku: "gravel-cuft", item: '3/4" crushed gravel', unit: "cu ft", usd: 2, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    { sku: "bolt-8", item: '1/2" × 8" HDG through-bolt, washers, nut', unit: "set", usd: 4, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "bolt-7", item: '1/2" × 7" HDG carriage bolt, washer, nut', unit: "set", usd: 4, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "hanger-2x8", item: "Face-mount hanger for 2×8, HDG", unit: "ea", usd: 4, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    { sku: "ht-wire-ft", item: "High-tensile wire, 12.5 ga", unit: "ft", usd: 0.06, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    { sku: "standoff", item: "Wire standoff", unit: "ea", usd: 1, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    { sku: "hanger-fasteners-100", item: "Hanger nails or connector screws, box of 100", unit: "box", usd: 12, region: "US", source: TBD, asOf: "2026-12-03", placeholder: true },
    { sku: "wire-strainer", item: "In-line ratchet wire strainer", unit: "ea", usd: 4, region: "US", source: TBD, asOf: "2026-12-03", placeholder: true },
    { sku: "crimp-sleeve", item: "Crimp sleeve, 12.5 ga", unit: "ea", usd: 0.25, region: "US", source: TBD, asOf: "2026-12-03", placeholder: true },
    { sku: "screw-batten-100", item: '1 1/4" exterior screws, box of 100', unit: "box", usd: 9, region: "US", source: TBD, asOf: "2026-12-07", placeholder: true },
    { sku: "screw-tails", item: "Exterior screws for rafter tails, 3 in", unit: "box", usd: 25, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "gate-kit-good", item: "4 ft garden gate kit", unit: "kit", usd: 60, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "gate-kit-better", item: "4 ft gate kit", unit: "kit", usd: 90, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "gate-best", item: "8 ft tall wood gate with hardware (F-103)", unit: "gate", usd: 220, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "gate-hw-excellent", item: "Gate hardware set HW-1 to HW-5 (F-501)", unit: "set", usd: 120, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    // low-sun frame
    { sku: "hurricane-tie", item: "Hurricane tie, galvanized", unit: "ea", usd: 2, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    { sku: "led-linear", item: "Wet-location linear LED grow light", unit: "ea", usd: 90, region: "US", source: TBD, asOf: "2026-12-01", placeholder: true },
    // drip
    { sku: "drip-head", item: "Drip head assembly (backflow, timer, regulator, filter)", unit: "set", usd: 74, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "drip-main-50", item: "½ in mainline tubing, 50 ft", unit: "roll", usd: 18, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "drip-tee", item: "Tee and ½ in riser", unit: "set", usd: 4, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "drip-emitter-50", item: "Emitter tubing, 12 in spacing, 50 ft", unit: "roll", usd: 22, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "drip-fittings", item: "Fittings, end caps and stakes", unit: "kit", usd: 6, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "soaker-25", item: "Soaker hose, 25 ft", unit: "hose", usd: 12, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "hose-splitter", item: "Garden hose splitter + lead hose", unit: "set", usd: 30, region: "US", source: APP, asOf: "2026-11-27" },
    // hive stand (H-101), from the app's hiveStandLines (M11)
    { sku: "hive-4x4-8", item: "4×4 ground-contact treated or cedar, 8 ft", unit: "board", usd: 14, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "hive-2x6-12", item: "2×6 ground-contact treated or cedar, 12 ft", unit: "board", usd: 16, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "hive-2x6-6", item: "2×6, 6 ft", unit: "board", usd: 8, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "hive-bolt", item: "½ × 6 in carriage bolt, nut, washer, HDG", unit: "set", usd: 2.5, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "hive-screws", item: "3 in exterior screws, coated, box", unit: "box", usd: 10, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "pvc-hoop-10", item: "1/2 in PVC pipe, 10 ft (bed cover hoop)", unit: "pipe", usd: 7.56, region: "US", source: "Home Depot listing, 1/2 in x 10 ft PVC pipe", asOf: "2026-12-15", placeholder: true },
    { sku: "deer-net-7x100", item: "Deer netting, 7 × 100 ft roll", unit: "roll", usd: 129, region: "US", source: "Home Depot listing, 7 x 100 ft deer netting", asOf: "2026-12-15", placeholder: true },
    { sku: "hive-paver", item: "12 × 12 × 2 in concrete paver", unit: "paver", usd: 3, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "hive-gravel", item: "Paver base gravel, 0.5 cu ft bag", unit: "bag", usd: 6, region: "US", source: APP, asOf: "2026-11-27" },
    // paths
    { sku: "chips-yd", item: "Wood chips", unit: "cu yd", usd: 0, region: "US", source: APP + "; often free from tree services", asOf: "2026-11-27" },
    { sku: "gravel-pea-yd", item: "Pea gravel", unit: "cu yd", usd: 55, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "fabric-3x50", item: "Landscape fabric, 3 × 50 ft", unit: "roll", usd: 25, region: "US", source: APP, asOf: "2026-11-27" },
    { sku: "cardboard-box", item: "Plain brown cardboard, tape removed", unit: "box", usd: 0, region: "US", source: APP + "; free", asOf: "2026-11-27" },
];


/**
 * Market audit, Dec 16 2026 (Jason's sheet hortara-sample-prices-audited.xlsx), applied over the Nov 27 starting estimates.
 * Rules he set: where we hold better data than the sheet, use ours; a lumberyard (Ring's End) is dearer than Home Depot, so carry the
 * lower price when one exists; use the grade the build recommends, and the lower grade where no source names one (the sheets name no
 * cedar grade, so rough or standard grade). `ph: false` = a named store listing or item number; true = a range midpoint ("Est.").
 * Board prices are per linear foot, so a stock length costs the figure times its length.
 */
const AUDIT_DATE = "2026-12-16";
const A = (usd: number, note: string, ph: boolean, channel?: "retail" | "lumberyard") =>
  ({ usd, source: `Market audit 2026-12-16 (Jason): ${note}`, asOf: AUDIT_DATE, placeholder: ph, ...(channel ? { channel } : {}) });
const AUDIT: Record<string, Partial<PriceEntry>> = {
  "cedar-2x10": A(78.68 / 12, "HD rough green western red cedar #00513, 2x10x12 at $78.68 (estimated from the online list); lower grade, as no source names one", true, "retail"),
  "cedar-2x8": A(4.25, "regional cedar 2x8, about $34 at 8 ft to $68 at 16 ft (estimate)", true, "lumberyard"),
  "cedar-2x4": A(24.68 / 16, "HD S4S cedar #281800, 2x4x16 at $24.68 with the 10% discount on 35 or more", false, "retail"),
  "cedar-4x4": A(169.2 / 2 / 8, "HD western red cedar 4x4x8 sold as a 2-pack at $169.20 = $84.60 a post (saved page, Nov 14); 14 ft is a lumberyard length, so this is a floor", true, "lumberyard"),
  "cedar-1x2": A(5.98 / 8, "HD select tight knot cedar 7/8x2x8 at $5.98", false, "retail"),
  "pt-2x6": A(11 / 8, "ground-contact pressure-treated 2x6x8, about $11 (estimate)", true),
  panel: A(37.99, "Tractor Supply Max 50 10-line #3502077, $37.99 to $42.99 (Tractor Supply, not Home Depot or Lowe's)", false),
  "screw-3in": A(13.5, "exterior structural screws, 75 ct, about $12 to $15 (estimate)", true),
  "liner-roll": A(27, "6 mil poly sheeting 10x25, about $24 to $30 (estimate)", true),
  "topsoil-yd": A(47.5, "CT bulk topsoil, midpoint of $40 to $55 a cu yd, delivery not included (estimate)", true),
  "compost-yd": A(52.5, "CT bulk compost, midpoint of $45 to $60 a cu yd, delivery not included (estimate)", true),
  "concrete-80": A(6.47, "HD Quikrete #110180, $6.47 online ($6.98 at local CT stores)", false),
  "gravel-cuft": A(2.75, "3/4 in crushed gravel, midpoint of $2.00 to $3.50 a cu ft (estimate)", true),
  "bolt-8": A(4.25, "HDG through-bolt, washers and nut, about $3.50 to $5.00 (estimate)", true),
  "hanger-2x8": A(4, "Simpson Strong-Tie LUS28Z, about $3.50 to $4.50 (estimate)", true),
  "hanger-fasteners-100": A(14, "Simpson connector screws, 100 ct, about $12 to $16 (estimate)", true),
  "ht-wire-ft": A(0.065, "12.5 ga high-tensile wire, about $0.05 to $0.08 a ft (estimate)", true),
  standoff: A(1.25, "galvanized screw-in offset bracket, about $1.00 to $1.50 (estimate)", true),
  "wire-strainer": A(5, "in-line ratchet wire strainer, about $4 to $6 (estimate)", true),
  "crimp-sleeve": A(0.3, "crimp sleeve, 12.5 ga, about $0.25 to $0.35 (estimate)", true),
  "hex-3x50": A(34.64, "HD Acorn Hardware #PN13650, 1 in x 3 ft x 50 ft", false),
  "staples-25": A(8, "6 in 11-ga landscape staples, 25 ct, about $7 to $9 (estimate)", true),
  "hw-cloth-2x50": A(40, "VEVOR HDG 1/2 in 19 ga 24 in x 50 ft, $36.79 to $40.04 online (big-box $60 to $75)", false),
  "cloth-staples-250": A(8, "1 in HDG poultry staples, 250 ct, about $7.29 to $9.00 (estimate)", true),
  "fence-staples-lb": A(7, "1 1/2 in HDG fence staples, about $6 to $8 a lb (estimate)", true),
  "screw-batten-100": A(10, "1 1/4 in exterior screws, 100 ct, about $9 to $11 (estimate)", true),
  "screw-tails": A(30, "3 in exterior screws, box, about $25 to $35 (estimate)", true),
  "gate-hw-excellent": A(120, "gate hardware set HW-1 to HW-5, about $100 to $140 (estimate)", true),
  "pvc-hoop-10": A(4.51, "HD IPEX Sch 40 1/2 in x 10 ft #319692959 ($3.61 each at 8 or more)", false),
  "deer-net-7x100": A(59.99, "Ace Tenax $69.99 or HD OGETFUUR $49.99; midpoint", false),
  "drip-head": A(82, "drip head assembly D-101, about $70 to $95 (estimate)", true),
  "drip-main-50": A(17.5, "1/2 in mainline tubing, 50 ft, about $15 to $20 (estimate)", true),
  "drip-tee": A(4.25, "tee and 1/2 in riser, about $3.50 to $5.00 (estimate)", true),
  "drip-emitter-50": A(24, "1/2 in emitter tubing, 12 in spacing, 50 ft, about $20 to $28 (estimate)", true),
  "drip-fittings": A(6.5, "fittings, end caps and stakes kit, about $5 to $8 (estimate)", true),
};

export const DEFAULT_PRICES: PriceBook = {
  version: "2026-12-17.2",
  entries: BASE_ENTRIES.map((e) => (AUDIT[e.sku] ? { ...e, ...AUDIT[e.sku] } : e)),
};

/** SKUs that may legitimately cost $0. */
export const FREE_OK = new Set(["chips-yd", "cardboard-box"]);

export function findPrice(book: PriceBook, sku: string, region: string): PriceEntry | null {
  return book.entries.find((e) => e.sku === sku && e.region === region) ?? book.entries.find((e) => e.sku === sku && e.region === "US") ?? null;
}
