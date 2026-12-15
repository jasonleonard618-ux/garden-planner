"use client";

import type { ReactNode } from "react";

/** The four parts of the Build step, in order (frames F02 to F19). */
export const SECTIONS = [
  { id: "project", label: "Your project" },
  { id: "ready", label: "Get ready" },
  { id: "build", label: "Build it" },
  { id: "finish", label: "Finish and plant" },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];
/** The shelf is reachable from every part; it shows one of these in place of the part. */
export const SHELF = [
  { id: "drawings", label: "Drawings" },
  { id: "shopping", label: "Shopping list" },
  { id: "sheets", label: "Sheets" },
] as const;
export type ShelfId = (typeof SHELF)[number]["id"];

/** Forest band (section tabs, shelf, title, lede) over the paper working surface. */
export function BuildShell({ section, shelf, onSection, onShelf, title, lede, children }: {
  section: SectionId; shelf: ShelfId | null; onSection: (s: SectionId) => void; onShelf: (s: ShelfId | null) => void;
  title: string; lede?: string; children: ReactNode;
}) {
  return (
    <>
      <div className="m8-band on-forest">
        <div className="m8-band-in">
          <div className="m8-sub">
            <nav className="m8-tabs" aria-label="Build parts">
              {SECTIONS.map((s, i) => (
                <button key={s.id} onClick={() => { onShelf(null); onSection(s.id); }} aria-current={!shelf && s.id === section ? "page" : undefined}>
                  <span className="n">{String(i + 1).padStart(2, "0")}</span>{s.label}
                </button>
              ))}
            </nav>
            <nav className="m8-shelf" aria-label="Shelf">
              <span style={{ alignSelf: "center", color: "var(--mist)", font: "600 13px/1 var(--font-ui)" }}>Shelf</span>
              {SHELF.map((s) => (
                <button key={s.id} aria-pressed={shelf === s.id} onClick={() => onShelf(shelf === s.id ? null : s.id)}>{s.label}</button>
              ))}
            </nav>
          </div>
          <h1 className="m8-title">{title}</h1>
          {lede && <p className="m8-lede">{lede}</p>}
        </div>
      </div>
      <main className="m8-body">{children}</main>
    </>
  );
}
