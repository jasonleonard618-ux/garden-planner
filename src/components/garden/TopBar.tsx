"use client";

import Link from "next/link";
import { Feedback } from "../Account";
import { useGarden } from "./context";
import "../../styles/m8-topbar.css";
import { LABEL, TOOL_LABEL, barOf } from "./constants";

/** Brand, step bar, Bees button and feedback, across the top. */
export function TopBar() {
  const { steps, step, pos, reachedOf, go, beesOpen, setBeesOpen, view, setView, setCollapsed, mode, setMode, panelRef, place, saveState, savedAtMs, finishLater } = useGarden();
  const bar = barOf(steps), barPos = Math.max(0, bar.findIndex((g) => g.ids.includes(step)));
  return (
    <header className="topbar">
      <Link className="brand" href="/?intro=0" aria-label="Hortara home">
        <span className="brand-hortara">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hortara-mark.svg" width={28} height={28} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hortara-wordmark.svg" style={{ height: 34, width: "auto" }} alt="Hortara" />
        </span>
      </Link>
      <nav className="stepbar" aria-label="Steps">
        <ol>
          {bar.map((g, k) => {
            const on = g.ids.includes(step), before = g.ids.every((i) => steps.indexOf(i) < pos);
            const target = g.ids.find((i) => reachedOf(i)) ?? g.ids[0];
            return (
              <li key={g.label}>
                <button
                  className={`step${on ? " on" : ""}${before && reachedOf(g.ids[0]) ? " done" : ""}`}
                  onClick={() => go(target)}
                  disabled={!reachedOf(g.ids[0]) && !on}
                  aria-current={on ? "step" : undefined}
                >
                  <span className="step-n">{before && reachedOf(g.ids[0]) ? "✓" : k + 1}</span>
                  <span className="step-l">{g.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>
      {place && <SaveChip state={saveState} at={savedAtMs} onFinishLater={finishLater} />}
      <button className={`tools-btn bees-btn${beesOpen ? " on" : ""}`} aria-pressed={beesOpen} onClick={() => { setBeesOpen((o) => !o); setView(null); setCollapsed(false); if (mode === "hive") setMode("idle"); panelRef.current?.scrollTo({ top: 0 }); }}>Bees</button>
      <span className="step-mobile">{beesOpen ? "Bees" : view ? TOOL_LABEL[view] : `Step ${barPos + 1} of ${bar.length}: ${bar[barPos]?.label ?? LABEL[step]}`}</span>
      <Feedback step={beesOpen ? "Bees" : view ?? LABEL[step]} />
    </header>
  );
}

const CHIP: Record<"unsaved" | "saving" | "saved" | "offline", string> = {
  unsaved: "Not saved yet",
  saving: "Saving…",
  saved: "✓ Saved",
  offline: "Offline · kept on this device",
};

/** Saved progress (M7b, SAVE-02): where the plan stands, and Finish later. */
function SaveChip({ state, at, onFinishLater }: { state: keyof typeof CHIP; at: number | null; onFinishLater: () => void }) {
  const title = state === "saved" && at ? `Saved ${new Date(at).toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}. Every change saves by itself.`
    : state === "offline" ? "No connection. Changes wait in this browser and go up when you're back online."
    : state === "unsaved" ? "Save once and every change after that saves by itself." : undefined;
  return (
    <div className="savebar">
      <span className={`save-chip ${state}`} role="status" title={title}>{CHIP[state]}</span>
      <button className="tools-btn finish-later" onClick={onFinishLater}>Finish later</button>
    </div>
  );
}
