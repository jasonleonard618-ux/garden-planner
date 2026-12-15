"use client";

import { useMemo, type ReactNode } from "react";
import { useGarden } from "../garden/context";
import { BED_TIERS, CRITTER, FENCE_TIERS, PATHS, matOf, withCritter, type BedTier, type BuildChoices, type Critter, type PathKind, type Tier, type Water } from "@/lib/buildOptions";
import { evalChoice, HIRE, type OptionStats } from "./optionStats";
import type { Project } from "./useProject";
import type { HirePart } from "@/lib/buildOptions";
import { buildSteps, totalHours } from "@/model/steps";
import { usd2 } from "./words";

export type DrawerKind = "beds" | "fence" | "water" | "paths" | "who";
const hrs = (s: OptionStats, none = "0 h") => (s.hours.high === 0 ? none : `${Math.round(s.hours.low)}–${Math.round(s.hours.high)} h${s.proposed ? ", Proposed" : ""}`);
const delta = (n: number) => (Math.abs(n) < 0.005 ? "Your pick" : `${n < 0 ? "−" : "+"}${usd2(Math.abs(n))}`);
const Est = () => <span className="m8-tag">Est.</span>;

function Head({ title, text, onClose }: { title: string; text: string; onClose: () => void }) {
  return (
    <div className="m8-drawer-h">
      <div><h2>{title}</h2><p>{text}</p></div>
      <button className="m8-quiet" onClick={onClose}>Close</button>
    </div>
  );
}
function PickBtn({ on, label, onPick }: { on: boolean; label: string; onPick: () => void }) {
  return on ? <span className="m8-yours"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden><rect width="24" height="24" rx="5" fill="var(--forest)" /><path d="M6 12.5l4 4 8-9" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>Your pick</span>
    : <button className="m8-quiet" onClick={onPick}>{label}</button>;
}

/** Change drawers on Your project (frames F06 to F08): one part at a time, priced and timed by the same takeoff and steps. */
export function ChangeDrawer({ kind, p, onClose, goLayout }: { kind: DrawerKind; p: Project; onClose: () => void; goLayout: () => void }) {
  const { buildC, setBuildC, gardenSite, area, fit } = useGarden();
  if (kind === "who") return <WhoDrawer p={p} onClose={onClose} />;
  return <PartDrawer kind={kind} onClose={onClose} goLayout={goLayout} />;
}

function PartDrawer({ kind, onClose, goLayout }: { kind: Exclude<DrawerKind, "who">; onClose: () => void; goLayout: () => void }) {
  const { buildC, setBuildC, gardenSite, area, fit } = useGarden();
  const beds = fit?.beds ?? [];
  const ev = useMemo(() => {
    if (!area) return null;
    const e = (c: BuildChoices) => evalChoice(gardenSite, area, beds, c, kind);
    if (kind === "beds") return Object.fromEntries((["good", "better", "best"] as BedTier[]).map((t) => [t, e({ ...buildC, bed: t })]));
    if (kind === "fence") return Object.fromEntries((["none", "good", "better", "best", "excellent"] as const).map((t) => [t, e({ ...buildC, fence: t })]));
    if (kind === "water") return Object.fromEntries((["drip", "soaker", "hand"] as Water[]).map((w) => [w, e({ ...buildC, water: w, drip: w === "drip" })]));
    return Object.fromEntries((["chips", "gravel", "cardboard", "grass"] as PathKind[]).map((k) => [k, e({ ...buildC, path: k })]));
  }, [gardenSite, area, beds, buildC, kind]);
  if (!ev) return null;
  const cur = (kind === "beds" ? ev[buildC.bed] : kind === "fence" ? ev[buildC.fence] : kind === "water" ? ev[buildC.water ?? (buildC.drip ? "drip" : "hand")] : ev[buildC.path ?? "chips"]);
  const nBeds = beds.length;

  if (kind === "beds") {
    const tiers = ["good", "better", "best"] as BedTier[];
    const rows: [string, (t: BedTier) => ReactNode][] = [
      ["Height", (t) => <span className="num">{{ good: "9 1/4 in", better: "18 1/2 in", best: "18 1/2 in + cap" }[t]}</span>],
      ["Boards", (t) => ({ good: "One course of 2×10", better: "Two courses of 2×10", best: "Two courses + mitered 2×6 cap" }[t])],
      ["Liner", (t) => (t === "good" ? "None" : "6 mil poly on the soil side")],
      ["Finish", (t) => (t === "best" ? "Stained outside" : "Bare cedar")],
      ["Sheet", (t) => <span className="num">B-10{{ good: 1, better: 2, best: 3 }[t]}</span>],
      [`Beds and soil, ${nBeds} beds`, (t) => <span className="num">{usd2((ev[t].price.beds ?? 0) + (ev[t].price.soil ?? 0))}</span>],
      ["Your hours", (t) => <span className="num">{hrs(ev[t])}</span>],
      ["Change to the total", (t) => <span className="num">{delta(ev[t].total - cur.total)}</span>],
    ];
    return (
      <section className="m8-drawer" aria-label="Pick how the beds are built">
        <Head title="Pick how the beds are built" text="The same 4 × 8 ft bed three ways. The drawing is that level from sheet B-901." onClose={onClose} />
        <div className="m8-cmp" style={{ ["--cols" as string]: 3 }}>
          <div className="m8-cmp-corner" />{tiers.map((t) => (<div key={t} className="m8-cmp-h" style={{ gridColumn: tiers.indexOf(t) + 2 }}>{/* eslint-disable-next-line @next/next/no-img-element */}<img src={`/build/bed-${t}-b901.svg`} alt={`${BED_TIERS[t].name} bed, exploded`} /><h3>{BED_TIERS[t].name}</h3></div>))}
          {rows.map(([label, f]) => (<div key={label} className="m8-cmp-row"><div className="m8-cmp-l" style={{ gridColumn: 1 }}>{label}</div>{tiers.map((t, i) => <div key={t} style={{ gridColumn: i + 2 }}>{f(t)}</div>)}</div>))}
          <div className="m8-cmp-row m8-cmp-pick"><div className="m8-cmp-corner" />{tiers.map((t) => <div key={t}><PickBtn on={buildC.bed === t} label={`Pick ${BED_TIERS[t].name}`} onPick={() => setBuildC({ ...buildC, bed: t })} /></div>)}</div>
        </div>
        <p className="m8-aside">{matOf(buildC.mat) === "cedar" || matOf(buildC.mat) === "pine" ? "" : "Your beds are not wood, so these levels don't apply. "}Stock tanks and beds dug into the ground change the footprint, so they’re picked on Layout, beside bed size. <button className="m8-link" onClick={goLayout}>Go to Layout</button></p>
      </section>
    );
  }

  if (kind === "fence") {
    const tiers = ["none", "good", "better", "best", "excellent"] as const;
    const pick = (t: (typeof tiers)[number]) => setBuildC(t === "excellent" ? { ...buildC, fence: "excellent" } : withCritter(buildC, ({ none: "none", good: "rabbits", better: "raccoons", best: "deer" }[t]) as Critter));
    const bags = (s: OptionStats) => s.g.takeoff.counts.find((c) => c.sku === "concrete-80")?.qty ?? 0;
    const rows: [string, (t: (typeof tiers)[number]) => ReactNode][] = [
      ["Keeps out", (t) => (t === "none" ? "Nothing" : FENCE_TIERS[t].keeps)],
      ["Height", (t) => <span className="num">{t === "none" ? "—" : t === "good" ? "30 in" : t === "better" ? "4 ft" : t === "best" ? "8 ft" : "9 ft"}</span>],
      ["Posts", (t) => (t === "none" ? "—" : `${ev[t].g.fence?.postCount}, ${{ good: "steel T-posts", better: "steel T-posts", best: "pressure-treated, H-braced", excellent: "cedar 4×4, in concrete" }[t]}`)],
      ["Concrete", (t) => (t === "none" ? "—" : <span className="num">{bags(ev[t])} bags, {(bags(ev[t]) * 80).toLocaleString()} lb</span>)],
      ["Sheet", (t) => <span className="num">{t === "none" ? "—" : `F-10${{ good: 1, better: 2, best: 3, excellent: 4 }[t]}`}</span>],
      ["Fence and gate", (t) => <span className="num">{usd2(ev[t].price.fence ?? 0)}</span>],
      ["Your hours", (t) => <span className="num">{hrs(ev[t])}</span>],
      ["Your town", (t) => (t === "none" || t === "good" || t === "better" ? "—" : "Over 6 ft: check")],
    ];
    return (
      <section className="m8-drawer" aria-label="Pick a fence">
        <Head title="Pick a fence" text="Each drawing is one bay from sheet F-901, with the ground cut open at a post." onClose={onClose} />
        <div className="m8-cmp" style={{ ["--cols" as string]: 5 }}>
          <div className="m8-cmp-corner" />{tiers.map((t) => (<div key={t} className="m8-cmp-h" style={{ gridColumn: tiers.indexOf(t) + 2 }}>{t === "none" ? <div className="m8-nodraw">No drawing</div> : /* eslint-disable-next-line @next/next/no-img-element */<img src={`/build/fence-${t}-f901.svg`} alt={`${FENCE_TIERS[t].name} fence bay`} />}<h3>{t === "none" ? "None" : FENCE_TIERS[t].name}</h3></div>))}
          {rows.map(([label, f]) => (<div key={label} className="m8-cmp-row"><div className="m8-cmp-l" style={{ gridColumn: 1 }}>{label}</div>{tiers.map((t, i) => <div key={t} style={{ gridColumn: i + 2 }}>{f(t)}</div>)}</div>))}
          <div className="m8-cmp-row m8-cmp-pick"><div className="m8-cmp-corner" />{tiers.map((t) => <div key={t}><PickBtn on={buildC.fence === t} label={`Pick ${t === "none" ? "None" : FENCE_TIERS[t].name}`} onPick={() => pick(t)} /></div>)}</div>
        </div>
        <p className="m8-aside">Connecticut needs a building permit for a fence over 7 ft, and Meriden caps back-yard fences at 6 ft. Best and Excellent put “Check your town” first on Get ready. If the town says no, you come back here.</p>
        <p className="m8-aside">With Excellent, the fence frame and gate come after the beds, so planted beds stand open to deer until the gate hangs. Build it has you cover them with hoops and deer netting until then. A Good fence goes up in a day, before any bed.</p>
      </section>
    );
  }

  if (kind === "water") {
    const list: { k: Water; t: string; text: string; build: string }[] = [
      { k: "drip", t: "Drip + timer", text: "Backflow preventer, timer, 25 psi regulator and filter at the spigot, a main up the middle path, a riser into each bed and emitter lines. Sheet D-101.", build: "three steps; the risers go in before the soil, and the test comes last." },
      { k: "soaker", t: "Soaker hoses", text: "One 25 ft soaker hose per bed and a splitter at the spigot. No sheet.", build: "nothing; lay them out after planting." },
      { k: "hand", t: "By hand", text: "A hose or a can, about an inch a week.", build: "nothing to buy or build." },
    ];
    const now = buildC.water ?? (buildC.drip ? "drip" : "hand");
    return (
      <section className="m8-drawer" aria-label="Water">
        <Head title="Water" text="Backflow, timer and risers all come from the takeoff, so the price follows your beds." onClose={onClose} />
        <ul className="m8-opts">
          {list.map((o) => (
            <li key={o.k} className="m8-opt">
              <div className="m8-pic" aria-hidden />
              <div><h3>{o.t} {now === o.k && <PickBtn on label="" onPick={() => {}} />}</h3><p>{o.text}</p><p><b>In Build it:</b> {o.build}</p>{now !== o.k && <button className="m8-quiet" onClick={() => setBuildC({ ...buildC, water: o.k, drip: o.k === "drip" })}>Pick {o.t}</button>}</div>
              <div className="m8-opt-r"><span className="num">{usd2(ev[o.k].price.water ?? 0)}</span> <Est /><br /><span className="small">{ev[o.k].hours.high ? hrs(ev[o.k]) : o.k === "hand" ? "0 h" : "No build hours"}</span></div>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  const paths: { k: PathKind; text: string; build: string }[] = [
    { k: "chips", text: "3 in deep. Tree services often drop them for free.", build: "the last step. Get ready adds “Line up the wood chips”." },
    { k: "gravel", text: "2 in deep over landscape fabric.", build: "the last step, after the fabric. Get ready adds a delivery." },
    { k: "cardboard", text: "Flattened boxes under the chips smother the grass first.", build: "the last step." },
    { k: "grass", text: "Mow between the beds.", build: "nothing." },
  ];
  const nowP = buildC.path ?? "chips";
  return (
    <section className="m8-drawer" aria-label="Paths">
      <Head title="Paths" text="Path width is set on Layout." onClose={onClose} />
      <ul className="m8-opts">
        {paths.map((o) => (
          <li key={o.k} className="m8-opt">
            <div className="m8-pic" aria-hidden />
            <div><h3>{PATHS[o.k].name} {nowP === o.k && <PickBtn on label="" onPick={() => {}} />}</h3><p>{o.text} {ev[o.k].g.takeoff.path.volumeCuYd > 0 && `About ${ev[o.k].g.takeoff.path.volumeCuYd.toFixed(1)} cu yd.`}</p><p><b>In Build it:</b> {o.build}</p>{nowP !== o.k && <button className="m8-quiet" onClick={() => setBuildC({ ...buildC, path: o.k })}>Pick {PATHS[o.k].name}</button>}</div>
            <div className="m8-opt-r"><span className="num">{usd2(ev[o.k].price.paths ?? 0)}</span> <Est /><br /><span className="small">{ev[o.k].hours.high ? hrs(ev[o.k]) : "0 h"}</span></div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** F09: pick a builder for any part. A hired part leaves Build it and its materials move to the bid form. */
function WhoDrawer({ p, onClose }: { p: Project; onClose: () => void }) {
  const { buildC, setBuildC } = useGarden();
  const all = buildSteps(p.b.file, p.b.takeoff);
  const hired = new Set(buildC.hired ?? []);
  const parts = (Object.keys(HIRE) as HirePart[]).filter((k) => k !== "fence" || p.b.file.fence);
  const hoursOf = (k: HirePart) => totalHours(all.filter((s) => HIRE[k].phases.includes(s.phase) || HIRE[k].ids.includes(s.id)));
  const usdOf = (k: HirePart) => p.b.groups.filter((g) => HIRE[k].groups.includes(g.key)).reduce((a, g) => a + g.subtotal, 0);
  const set = (k: HirePart, on: boolean) => { const n = new Set(hired); if (on) n.add(k); else n.delete(k); setBuildC({ ...buildC, hired: [...n] }); };
  return (
    <section className="m8-drawer" aria-label="Who builds it">
      <Head title="Who builds it" text="Pick a builder for any part. A hired part leaves your steps and moves to the bid form." onClose={onClose} />
      <ul className="m8-opts">
        {parts.map((k) => {
          const h = hoursOf(k), on = hired.has(k);
          return (
            <li key={k} className="m8-opt m8-who">
              <div><h3>{HIRE[k].label}</h3>
                <p><span className="num">{Math.round(h.low)}–{Math.round(h.high)} h</span> of your time. {on ? `Leaves Build it. It goes on the bid form; your builder prices the materials${k === "fence" ? " and files their own 811 ticket, because the law puts it on whoever digs (CGS § 16-345)" : ""}.` : "Stays in Build it."}</p></div>
              <div className="m8-seg" role="radiogroup" aria-label={HIRE[k].label}>
                <button role="radio" aria-checked={!on} onClick={() => set(k, false)}>I build it</button>
                <button role="radio" aria-checked={on} onClick={() => set(k, true)}>Hire it out</button>
              </div>
              <div className="m8-opt-r"><span className="num">{usd2(usdOf(k))}</span> <Est /></div>
            </li>
          );
        })}
      </ul>
      <dl className="m8-stats" style={{ marginTop: 24 }}>
        <div><dt className="num xl">{usd2(p.buyUsd)}</dt><dd>materials you buy</dd></div>
        <div><dt className="num xl">{usd2(p.hiredUsd)}</dt><dd>priced by your builder on the bid</dd></div>
        <div><dt className="num xl">{Math.round(p.hours.low)}–{Math.round(p.hours.high)}</dt><dd>hours of work left for you</dd></div>
      </dl>
    </section>
  );
}
