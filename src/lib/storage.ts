import { migrateAll, migrateGardenFile, type GardenFileV2 } from "./gardenFile";

// The key keeps its old name on purpose: v2 files are a superset of v1, so the live site can still read
// plans saved here, and plans saved before M10 are upgraded as they are read.
const KEY = "garden-planner.sites.v1";
// A copy of the list as it was before this version first wrote to it, in case a plan ever needs recovering.
const BACKUP = "garden-planner.sites.v1.before-v2";

function readRaw(): unknown {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

/** Every plan saved in this browser, as version 2 (older plans are upgraded in memory, not rewritten). */
export function listSites(): GardenFileV2[] {
  return migrateAll(readRaw());
}

function write(all: GardenFileV2[]) {
  try {
    if (localStorage.getItem(BACKUP) == null) {
      const before = localStorage.getItem(KEY);
      if (before && before !== "[]") localStorage.setItem(BACKUP, before);
    }
  } catch { /* backup is best effort */ }
  localStorage.setItem(KEY, JSON.stringify(all));
}

export function saveSite(p: GardenFileV2) {
  const all = listSites().filter((s) => s.id !== p.id);
  all.unshift(p);
  write(all);
}

export function deleteSite(id: string) {
  write(listSites().filter((s) => s.id !== id));
}

export function downloadSite(p: GardenFileV2) {
  const blob = new Blob([JSON.stringify(p, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `${p.name.replace(/[^\w-]+/g, "-").toLowerCase() || "garden-site"}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** A downloaded plan file of any version, upgraded to version 2. */
export async function readSiteFile(file: File): Promise<GardenFileV2> {
  let raw: unknown;
  try {
    raw = JSON.parse(await file.text());
  } catch {
    throw new Error("This file isn't a saved garden.");
  }
  return migrateGardenFile(raw);
}
