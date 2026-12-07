"use client";

import Link from "next/link";
import { Wordmark } from "../Logo";
import { Feedback } from "../Account";
import { useGarden } from "./context";
import { LABEL, TOOL_LABEL } from "./constants";

/** Brand, step bar, Bees button and feedback, across the top. */
export function TopBar() {
  const { steps, step, pos, reachedOf, go, beesOpen, setBeesOpen, view, setView, setCollapsed, mode, setMode, panelRef } = useGarden();
  return (
    <header className="topbar">
      <Link className="brand" href="/?intro=0" aria-label="Light & Loam home">
        <Wordmark />
      </Link>
      <nav className="stepbar" aria-label="Steps">
        <ol>
          {steps.map((i, k) => (
            <li key={LABEL[i]}>
              <button
                className={`step${i === step ? " on" : ""}${k < pos && reachedOf(i) ? " done" : ""}`}
                onClick={() => go(i)}
                disabled={!reachedOf(i)}
                aria-current={i === step ? "step" : undefined}
              >
                <span className="step-n">{k < pos && reachedOf(i) ? "✓" : k + 1}</span>
                <span className="step-l">{LABEL[i]}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <button className={`tools-btn bees-btn${beesOpen ? " on" : ""}`} aria-pressed={beesOpen} onClick={() => { setBeesOpen((o) => !o); setView(null); setCollapsed(false); if (mode === "hive") setMode("idle"); panelRef.current?.scrollTo({ top: 0 }); }}>Bees</button>
      <span className="step-mobile">{beesOpen ? "Bees" : view ? TOOL_LABEL[view] : `Step ${pos + 1} of ${steps.length} · ${LABEL[step]}`}</span>
      <Feedback step={beesOpen ? "Bees" : view ?? LABEL[step]} />
    </header>
  );
}
