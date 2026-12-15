"use client";

import { useState } from "react";

/** The persistent 64 px night header: mark, handwriting wordmark, main nav, and "Step n of 7" with its seven dashes. */
export type HeaderNav = { label: string; onClick: () => void; current?: boolean }[];

export function HortaraHeader({ nav, stepNo, stepName, stepCount = 7, onHome }: { nav: HeaderNav; stepNo: number; stepName: string; stepCount?: number; onHome: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="m8-head">
      <div>
        <button className="m8-brand" onClick={onHome} aria-label="Hortara home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hortara-mark.svg" width={28} height={28} alt="" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/hortara-wordmark.svg" height={38} style={{ height: 38, width: "auto" }} alt="Hortara" />
        </button>
      </div>
      <button className="m8-menu" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
      </button>
      <nav className={`m8-nav${open ? " open" : ""}`} aria-label="Main">
        {nav.map((n) => <button key={n.label} onClick={() => { setOpen(false); n.onClick(); }} aria-current={n.current ? "page" : undefined}>{n.label}</button>)}
      </nav>
      <div className="m8-steps">
        <div className="lab">Step {stepNo} of {stepCount}: {stepName}</div>
        <ol aria-hidden>
          {Array.from({ length: stepCount }, (_, i) => <li key={i} className={i + 1 < stepNo ? "done" : i + 1 === stepNo ? "on" : ""} />)}
        </ol>
      </div>
    </header>
  );
}
