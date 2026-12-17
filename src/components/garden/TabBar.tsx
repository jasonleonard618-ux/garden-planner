"use client";

import type { ToolView } from "../GrowTools";
import { useGarden } from "./context";
import { TabIcon } from "./ui";
import { FULL_SUN_HRS } from "@/data/lowsun";

/** The phone tab bar along the bottom. */
export function TabBar() {
  const { beesOpen, setBeesOpen, view, setView, setCollapsed, panelRef, bestSun } = useGarden();
  const lowSun = bestSun != null && bestSun < FULL_SUN_HRS;
  return (
    <nav className="tabbar" aria-label="Sections">
      {([[null, "Plan"], ["week", "This week"], ["timeline", "Seed to harvest"], ["harvest", "Harvest"], ["problems", "What's wrong?"], ["checklist", "Checklist"], ...(lowSun ? [["lowsun", "Low sun"]] : [])] as [ToolView | null, string][]).map(([k, label]) => (
        <button key={label} className={!beesOpen && view === k ? "on" : ""} aria-current={!beesOpen && view === k ? "page" : undefined} onClick={() => { setBeesOpen(false); setView(k); setCollapsed(false); panelRef.current?.scrollTo({ top: 0 }); }}>
          <TabIcon k={k} />
          <span>{label}</span>
        </button>
      ))}
      <button className={beesOpen ? "on" : ""} aria-current={beesOpen ? "page" : undefined} onClick={() => { setBeesOpen(true); setView(null); setCollapsed(false); panelRef.current?.scrollTo({ top: 0 }); }}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 9c-2.8 0-5 2.5-5 6s2.2 6 5 6 5-2.5 5-6-2.2-6-5-6zM7.5 14h9M8 17.5h8M10 9.4C8 6 5 5 3.5 6.5S4 11 7.6 11.6M14 9.4C16 6 19 5 20.5 6.5S20 11 16.4 11.6" /></svg>
        <span>Bees</span>
      </button>
    </nav>
  );
}
