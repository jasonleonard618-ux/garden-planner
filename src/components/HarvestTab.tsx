"use client";

import { useMemo, useState } from "react";
import { CROPS } from "@/data/crops";
import { RIPE } from "@/data/ripe";
import { SRC } from "@/data/sources";
import { uid } from "@/lib/geo";
import { addPick, logAsText, pickProblem, removePick, setBedNote, setGardenNote, totals, VARIABLE_SIZE, type Size } from "@/lib/harvest";
import { startChecking } from "@/lib/ripeDates";
import { useGarden } from "./garden/context";

const nameOf = (id: string) => CROPS.find((c) => c.id === id)?.name ?? id;
const fmtD = (d: Date) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const SIZE_WORD: Record<Size, string> = { S: "small", M: "medium", L: "large" };
type Part = "ripe" | "log" | "notes";

function RipeGuide() {
  const { picks, frost, go, garden } = useGarden();
  const [open, setOpen] = useState<string | null>(null);
  const year = new Date().getFullYear() + (new Date().getMonth() > 8 ? 1 : 0);
  if (!picks.length) return <div className="notice"><p>Pick your crops first and the ripe guide fills in. <button className="btn ghost" onClick={() => go(garden ? 4 : 0)}>Pick crops</button></p></div>;
  return (
    <>
      <p className="lede">What ready looks like for each crop you picked. The date is when to start checking, not when it is ripe.</p>
      <ul className="wk-list">
        {picks.map((id) => {
          const r = RIPE[id];
          const when = frost && r ? startChecking(id, frost, year) : null;
          const isOpen = open === id;
          return (
            <li key={id} className="wk-task">
              <div className="wk-row">
                <button className="wk-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : id)}>
                  <b>{nameOf(id)}</b>
                  <span className="muted small">{r ? (when ? `Start checking about ${fmtD(when)}` : "Ripe guide") : "Check your seed packet"}</span>
                </button>
              </div>
              {isOpen && (
                <div className="wk-body">
                  {!r && <p className="small">Our harvest source doesn&apos;t cover {nameOf(id).toLowerCase()}, so we won&apos;t guess. Use the days to maturity and the picking advice on your seed packet or plant tag.</p>}
                  {r?.photo && (
                    <figure className="ripe-fig">
                      <img src={`/ripe/${r.photo}.jpg`} alt={r.stages === 3 ? `${nameOf(id)}: not yet ripe, ready, and past its best, left to right` : r.stages === 2 ? `${nameOf(id)}: not yet ripe, then ready, left to right` : `${nameOf(id)} ready to harvest in a raised bed`} loading="lazy" />
                      {r.stages && (
                        <div className={`ripe-stages s${r.stages}`} aria-hidden="true">
                          <span>Not yet</span><span>Ready</span>{r.stages === 3 && <span>Past its best</span>}
                        </div>
                      )}
                      <figcaption className="muted small">Picture made for Hortara</figcaption>
                    </figure>
                  )}
                  {r && (
                    <>
                      <p className="small"><b>Ready when:</b> {r.ready}</p>
                      {r.tip && <p className="small">{r.tip}</p>}
                      <p className="small muted">Days to maturity: {r.days}{r.afterFlower ? `. After flowering: ${r.afterFlower}.` : "."} <a className="why" href={SRC[r.src].href} target="_blank" rel="noreferrer" title={SRC[r.src].label}>Why?</a></p>
                    </>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="source">Dates count from your plant-out or sowing date plus the low end of Iowa State&apos;s days to maturity. Your own weather will move them.</p>
    </>
  );
}

function Log() {
  const { picks, plan, harvest, setHarvest } = useGarden();
  const [crop, setCrop] = useState(picks[0] ?? "");
  const [date, setDate] = useState(today());
  const [mode, setMode] = useState<"count" | "lb">("count");
  const [amount, setAmount] = useState("");
  const [size, setSize] = useState<Size | "">("");
  const [bed, setBed] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const year = Number(date.slice(0, 4)) || new Date().getFullYear();
  const choices = useMemo(() => [...new Set([...picks, ...harvest.log.map((p) => p.crop)])], [picks, harvest.log]);
  const bedsFor = useMemo(() => plan.beds.filter((b) => [b.north.crop?.id, b.south.crop?.id].includes(crop)).map((b) => b.n), [plan, crop]);
  const variable = VARIABLE_SIZE.has(crop);
  const rows = [...harvest.log].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  const sums = totals(harvest, year);

  const save = () => {
    const n = Number(amount);
    const entry = { id: uid(), date, crop, ...(mode === "count" ? { count: n } : { lb: n }), ...(variable && mode === "count" && size ? { size } : {}), ...(bed ? { bed: Number(bed) } : {}), ...(note.trim() ? { note: note.trim() } : {}) };
    const bad = pickProblem(entry);
    if (bad) { setMsg(bad); return; }
    setHarvest(addPick(harvest, entry));
    setAmount(""); setNote(""); setSize(""); setMsg(null);
  };

  if (!choices.length) return <div className="notice"><p>Pick your crops first, then log what you harvest here.</p></div>;
  return (
    <>
      <div className="hv-form">
        <label>Crop
          <select value={crop} onChange={(e) => { setCrop(e.target.value); setBed(""); setSize(""); }}>
            {choices.map((id) => <option key={id} value={id}>{nameOf(id)}</option>)}
          </select>
        </label>
        <label>Day
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <label>{mode === "count" ? "How many" : "Pounds"}
          <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder={mode === "count" ? "e.g. 6" : "e.g. 2.5"} />
        </label>
        {variable && (
          <div className="hv-mode" role="group" aria-label="Count or weigh">
            <button className={mode === "count" ? "tab on" : "tab"} onClick={() => setMode("count")}>Count</button>
            <button className={mode === "lb" ? "tab on" : "tab"} onClick={() => setMode("lb")}>Weigh it</button>
          </div>
        )}
        {variable && mode === "count" && (
          <label>Size (optional)
            <select value={size} onChange={(e) => setSize(e.target.value as Size | "")}>
              <option value="">Any</option>
              <option value="S">Small</option><option value="M">Medium</option><option value="L">Large</option>
            </select>
          </label>
        )}
        {bedsFor.length > 0 && (
          <label>Bed (optional)
            <select value={bed} onChange={(e) => setBed(e.target.value)}>
              <option value="">Not sure</option>
              {bedsFor.map((n) => <option key={n} value={n}>Bed {n}</option>)}
            </select>
          </label>
        )}
        <label>Note (optional)
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder="e.g. split a few, slugs on the lower leaves" />
        </label>
        {msg && <p className="warn" role="alert">{msg}</p>}
        <p><button className="btn" onClick={save}>Add to the log</button></p>
      </div>

      {sums.length > 0 && (
        <section>
          <h3>So far in {year}</h3>
          <ul className="small">
            {sums.map((t) => (
              <li key={t.crop}>
                <b>{nameOf(t.crop)}</b>:{" "}
                {[t.count ? `${t.count} picked${t.bySize.S + t.bySize.M + t.bySize.L ? ` (${(["S", "M", "L"] as Size[]).filter((s) => t.bySize[s]).map((s) => `${t.bySize[s]} ${SIZE_WORD[s]}`).join(", ")})` : ""}` : "", t.lb ? `${t.lb} lb` : ""].filter(Boolean).join(" and ")}
              </li>
            ))}
          </ul>
        </section>
      )}

      {rows.length === 0 ? <p className="muted">Nothing logged yet.</p> : (
        <section>
          <h3>Your log</h3>
          <ul className="wk-list">
            {rows.map((p) => (
              <li key={p.id} className="wk-task">
                <div className="wk-row">
                  <div className="wk-head" style={{ cursor: "default" }}>
                    <b>{nameOf(p.crop)}: {[p.count ? `${p.count}${p.size ? ` ${SIZE_WORD[p.size]}` : ""}` : "", p.lb ? `${p.lb} lb` : ""].filter(Boolean).join(", ")}</b>
                    <span className="muted small">{p.date}{p.bed ? ` · bed ${p.bed}` : ""}{p.note ? ` · ${p.note}` : ""}</span>
                  </div>
                  <button className="btn ghost" onClick={() => setHarvest(removePick(harvest, p.id))} aria-label={`Delete the ${nameOf(p.crop)} entry from ${p.date}`}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
          <p><button className="btn ghost" onClick={() => { navigator.clipboard?.writeText(logAsText(harvest, nameOf)).then(() => setCopied(true)); }}>{copied ? "Copied" : "Copy the log as text"}</button></p>
        </section>
      )}
    </>
  );
}

function Notes() {
  const { plan, harvest, setHarvest } = useGarden();
  return (
    <>
      <p className="lede">Write down what you notice. Notes save with your garden.</p>
      <label className="hv-note">The whole garden
        <textarea rows={5} value={harvest.notes.garden} maxLength={5000} onChange={(e) => setHarvest(setGardenNote(harvest, e.target.value))} placeholder="Weather, pests, what you'd change next year" />
      </label>
      {plan.beds.map((b) => (
        <label key={b.n} className="hv-note">Bed {b.n}
          <textarea rows={3} value={harvest.notes.beds[String(b.n)] ?? ""} maxLength={2000} onChange={(e) => setHarvest(setBedNote(harvest, b.n, e.target.value))} />
        </label>
      ))}
    </>
  );
}

/** Harvest tab on Grow: ripe guide, harvest log and field notes (M15). */
export function Harvest() {
  const [part, setPart] = useState<Part>("ripe");
  const L: Record<Part, string> = { ripe: "Ripe guide", log: "Harvest log", notes: "Field notes" };
  return (
    <>
      <h1 className="title">Harvest</h1>
      <div className="tabs" role="tablist" aria-label="Harvest">
        {(Object.keys(L) as Part[]).map((k) => <button key={k} role="tab" aria-selected={part === k} className={part === k ? "tab on" : "tab"} onClick={() => setPart(k)}>{L[k]}</button>)}
      </div>
      {part === "ripe" && <RipeGuide />}
      {part === "log" && <Log />}
      {part === "notes" && <Notes />}
    </>
  );
}
