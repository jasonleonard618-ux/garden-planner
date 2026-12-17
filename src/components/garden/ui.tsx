import { fmt } from "@/lib/geo";
import type { SunStats } from "@/lib/types";
import type { ToolView } from "../GrowTools";

// ---------- small pieces shared by the steps ----------

/** Line icons for the phone tab bar, in the storyboard's style. */
export function TabIcon({ k }: { k: ToolView | null }) {
  const d = k === null ? "M12 21s-7-6.2-7-11a7 7 0 0114 0c0 4.8-7 11-7 11zM12 7.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z"
    : k === "week" ? "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h3"
    : k === "timeline" ? "M12 21v-9M12 12c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"
    : k === "lowsun" ? "M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M17.7 6.3l-1.4 1.4M7.7 16.3l-1.4 1.4M12 8a4 4 0 100 8 4 4 0 000-8z"
    : k === "problems" ? "M10.5 18a7.5 7.5 0 110-15 7.5 7.5 0 010 15zM16 16l5 5M10.5 7v4M10.5 14h.01"
    : "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2";
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

export function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat">
      <span className="stat-v">{value}</span>
      <span className="stat-l">{label}</span>
    </div>
  );
}

export function Busy({ text }: { text: string }) {
  return <p className="busy"><span className="spinner" aria-hidden /> {text}</p>;
}

export function ShapePicker({ shape, setShape, square, setSquare }: { shape: "rect" | "free"; setShape: (s: "rect" | "free") => void; square: boolean; setSquare: (b: boolean) => void }) {
  return (
    <div className="draw-help">
      <div className="tabs" role="radiogroup" aria-label="Outline shape">
        <button role="radio" aria-checked={shape === "rect"} className={shape === "rect" ? "tab on" : "tab"} onClick={() => setShape("rect")}>Rectangle</button>
        <button role="radio" aria-checked={shape === "free"} className={shape === "free" ? "tab on" : "tab"} onClick={() => setShape("free")}>Any shape</button>
      </div>
      {shape === "rect" ? (
        <p className="small">Tap two corners along one side, then tap the opposite side. You get a true rectangle, turned to match your yard.</p>
      ) : (
        <>
          <p className="small">Tap each corner. Tap the first point again, or press Finish on the map, to close it.</p>
          <label className="check small"><input type="checkbox" checked={square} onChange={(e) => setSquare(e.target.checked)} /> Square up corners (snaps sides that are nearly straight or square)</label>
        </>
      )}
      <p className="muted small">Undo and Erase are on the map. After you finish, use Adjust shape to drag corners or move the outline.</p>
    </div>
  );
}

export function SunBar({ stats }: { stats: SunStats }) {
  return (
    <div className="sunbar-wrap">
      <div className="sunbar">
        <span style={{ width: `${stats.full}%`, background: "#f2c14e" }} />
        <span style={{ width: `${stats.part}%`, background: "#7fb069" }} />
        <span style={{ width: `${stats.shade}%`, background: "#46608f" }} />
      </div>
      <div className="sunbar-key small">
        <span><i style={{ background: "#f2c14e" }} />Full sun 6+ hrs: {fmt(stats.full)}%</span>
        <span><i style={{ background: "#7fb069" }} />Part sun 4–6: {fmt(stats.part)}%</span>
        <span><i style={{ background: "#46608f" }} />Shade under 4: {fmt(stats.shade)}%</span>
      </div>
    </div>
  );
}

export function Why({ href }: { href: string }) {
  return <a className="why" href={href} target="_blank" rel="noreferrer">Why?</a>;
}

export function StudyBar({ shot, minute, span, setMinute, playing, setPlaying, riseLabel, setLabel }: {
  shot: { time: string; ampm: string; litPct: number | null }; minute: number; span: number; setMinute: (m: number) => void;
  playing: boolean; setPlaying: (p: boolean) => void; riseLabel: string; setLabel: string;
}) {
  return (
    <div className="study">
      <button className="study-play" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying(!playing)}>{playing ? "❚❚" : "▶"}</button>
      <span className="study-time"><b>{shot.time}</b><small>{shot.ampm}</small></span>
      <label className="study-slider">
        <span className="sr-only">Time of day</span>
        <input type="range" min={0} max={span} step={5} value={minute} onChange={(e) => setMinute(Number(e.target.value))} style={{ ["--p" as string]: `${(minute / span) * 100}%` }} />
        <span className="study-ends"><span>{riseLabel} sunrise</span><span>sunset {setLabel}</span></span>
      </label>
      {shot.litPct != null && <span className="study-lit"><small>In sun now</small><b>{shot.litPct}%</b><small>of your outline</small></span>}
    </div>
  );
}
