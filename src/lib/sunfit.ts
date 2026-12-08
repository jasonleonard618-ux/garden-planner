/**
 * M12 / Q5: the one Works / Doesn't fit answer a crop shows, on the Plants step and the Grow cards.
 * Sun comes from the model's I-PICKS check (`pickFit`, judged on the bed the crop is planted in, or the
 * sunniest bed before it's placed); season comes from the frost-free days. Fall planting and perennials
 * are neutral note chips, never a reason it doesn't fit.
 */
import { cropFit, type Crop } from "../data/crops.ts";
import { sunNeedLabel, type PickFit } from "../model/plants.ts";

export type Verdict = "works" | "doesnt-fit" | "unknown";
export type CropVerdict = { verdict: Verdict; label: string; sunLine: string; reasons: string[]; notes: string[] };

const h1 = (h: number) => (Math.round(h * 10) / 10).toFixed(1);

export function cropVerdict(c: Crop, fit: PickFit | undefined, frostFreeDays: number | null): CropVerdict {
  const season = cropFit(c, null, frostFreeDays);
  const sun = fit?.verdict ?? "unknown";
  const need = `Needs ${sunNeedLabel(c.sun, c.id)}`;
  const j = fit?.judged;
  const sunLine = !j ? need : j.bed != null ? `${need} · bed ${j.bed} gets ${h1(j.hours)} hrs` : `${need} · your sunniest bed gets ${h1(j.hours)} hrs`;
  const reasons: string[] = [];
  if (sun === "doesnt-fit") reasons.push(j?.bed != null ? `Bed ${j.bed} is too shady` : "Not enough sun");
  if (season === "season-short") reasons.push("Season too short");
  const notes = season === "fall" ? ["Plant in fall"] : season === "perennial" ? ["Comes back yearly"] : [];
  const verdict: Verdict = reasons.length ? "doesnt-fit" : sun === "works" ? "works" : "unknown";
  return { verdict, label: verdict === "works" ? "Works" : verdict === "doesnt-fit" ? "Doesn't fit" : "Sun not checked yet", sunLine, reasons, notes };
}
