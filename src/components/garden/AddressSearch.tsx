"use client";

import { useEffect, useRef, useState } from "react";
import type { Place } from "@/lib/types";
import { getJson } from "./helpers";

export function AddressSearch({ onPick, initial = "", onDropPin }: { onPick: (p: Place) => void; initial?: string; onDropPin: () => void }) {
  const [q, setQ] = useState(initial);
  const [items, setItems] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [near, setNear] = useState<Place[] | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // The place picked from the list. Pressing Go without changing the text keeps it, instead of
  // looking the words up again (the address service can match a different house).
  const chosen = useRef<Place | null>(null);

  const onChange = (v: string) => {
    setQ(v);
    chosen.current = null;
    setMsg(null);
    if (timer.current) clearTimeout(timer.current);
    if (v.trim().length < 4) return setItems([]);
    timer.current = setTimeout(async () => {
      try {
        const d = await getJson<{ places: Place[] }>(`/api/suggest?q=${encodeURIComponent(v)}`);
        setItems(d.places);
        setOpen(true);
      } catch {
        /* suggestions are optional */
      }
    }, 300);
  };

  const pick = (p: Place) => {
    chosen.current = p;
    setQ(p.label);
    setOpen(false);
    setItems([]);
    onPick(p);
  };

  const search = async (text: string) => {
    if (!text.trim()) return;
    if (chosen.current && chosen.current.label === text) return pick(chosen.current);
    const listed = items.find((p) => p.label.trim().toLowerCase() === text.trim().toLowerCase());
    if (listed) return pick(listed);
    setBusy(true);
    setNear(null);
    setMsg(null);
    try {
      const d = await getJson<{ places: Place[] }>(`/api/geocode?q=${encodeURIComponent(text)}`);
      if (d.places[0]) pick(d.places[0]);
      else {
        setMsg("We couldn't find that address.");
        const s2 = await getJson<{ places: Place[] }>(`/api/suggest?q=${encodeURIComponent(text)}`).catch(() => ({ places: [] as Place[] }));
        setNear(s2.places.slice(0, 4));
      }
    } catch {
      setMsg("Search isn't responding. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  const submit = (e: React.FormEvent) => { e.preventDefault(); search(q); };
  const ran = useRef(false);
  useEffect(() => {
    if (initial && !ran.current) { ran.current = true; search(initial); }
  }, [initial]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <form className="search" onSubmit={submit} autoComplete="off">
      <div className="search-box">
        <input
          type="search"
          value={q}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => items.length && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Street address, city, state"
          aria-label="Address"
        />
        <button className="btn primary" type="submit" disabled={busy}>{busy ? "…" : "Go"}</button>
      </div>
      {open && items.length > 0 && (
        <ul className="suggest">
          {items.map((p, i) => (
            <li key={i}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(p)}>{p.label}</button>
            </li>
          ))}
        </ul>
      )}
      {msg && (
        <div className="notfound">
          <p className="warn small">{msg}{near && near.length ? " Is it one of these?" : ""}</p>
          {near && near.length > 0 && (
            <ul className="near">
              {near.map((p, i) => <li key={i}><button type="button" className="link strong" onClick={() => pick(p)}>{p.label}</button></li>)}
            </ul>
          )}
          {near && <p className="small">Or <button type="button" className="link" onClick={() => { setMsg(null); setNear(null); onDropPin(); }}>drop a pin on your yard</button>. New homes often aren&apos;t in the address database yet.</p>}
        </div>
      )}
    </form>
  );
}
