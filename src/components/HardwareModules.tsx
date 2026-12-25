import type { CSSProperties, PointerEvent } from "react";
import { ArrowLeft, CircleCheck } from "lucide-react";
import { TRACKS, TRACK_MAP } from "../data/courses";
import { useStore } from "../lib/store";
import { coursesLabel, GOAL_TRACKS, hoursLabel, trackSeconds, trackStats } from "../lib/progress";
import { MODULE_CODES } from "../lib/chipTexture";
import type { TrackId } from "../types";
import { LangEmblem } from "./ui/Emblems";

const SEGMENTS = 20;

/** Tilt and specular position are written straight to CSS variables: no re-render per mouse move. */
function tilt(e: PointerEvent<HTMLDivElement>) {
  if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--rx", `${(0.5 - y) * 13}deg`);
  el.style.setProperty("--ry", `${(x - 0.5) * 15}deg`);
  el.style.setProperty("--mx", `${x * 100}%`);
  el.style.setProperty("--my", `${y * 100}%`);
}

function untilt(e: PointerEvent<HTMLDivElement>) {
  const s = e.currentTarget.style;
  ["--rx", "--ry", "--mx", "--my"].forEach((v) => s.removeProperty(v));
}

function Traces({ seed }: { seed: number }) {
  const shift = (seed % 4) * 14;
  return (
    <svg className="mod-traces" viewBox="0 0 320 240" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d={`M0 ${40 + shift}H70l24 24h60M320 ${70 + shift}H250l-30 30h-40M0 ${180 - shift}H40l30-30h50l16-16M320 ${190 - shift}H270l-20 20h-90l-18 18M${90 + shift} 240V214l20-20h46M${230 - shift} 0V26l-22 22h-30`} />
      {[
        [154, 64 + shift],
        [180, 100 + shift],
        [136, 134 - shift],
        [156 + shift, 194],
        [178 - shift, 48],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" />
      ))}
    </svg>
  );
}

export default function HardwareModules({ ids }: { ids: TrackId[] }) {
  const { data, go } = useStore();

  return (
    <div className="grid gap-x-6 gap-y-8 pt-2 sm:grid-cols-2 xl:grid-cols-3">
      {ids.map((id, i) => {
        const t = TRACK_MAP[id];
        const s = trackStats(t, data);
        const mine = GOAL_TRACKS[data.goal].includes(id);
        const lit = s.done ? Math.max(1, Math.round((s.pct / 100) * SEGMENTS)) : 0;
        const open = () => go({ view: "course", trackId: id });
        return (
          <div
            key={id}
            role="button"
            tabIndex={0}
            aria-label={`${t.name}، ${coursesLabel(t.lessons.length)}، أنجزت ${s.pct}%`}
            className="mod-scene anim-rise"
            style={{ "--accent": t.accent, "--accent2": t.accent2, animationDelay: `${i * 50}ms` } as CSSProperties}
            onClick={open}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                open();
              }
            }}
            onPointerMove={tilt}
            onPointerLeave={untilt}
          >
            <div className="mod">
              <div className="mod-under" />
              <div className="mod-edge">
                <div className="mod-face">
                  <Traces seed={TRACKS.indexOf(t)} />
                  <div className="mod-glint" />
                </div>
              </div>
              <span className="mod-bracket mod-bracket-a" />
              <span className="mod-bracket mod-bracket-b" />

              <div className="mod-content">
                <div dir="ltr" className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-slate-400">
                  <span className="flex items-center gap-2">
                    <span className="mod-led" />
                    MOD-0{TRACKS.indexOf(t) + 1} // {MODULE_CODES[id]}
                  </span>
                  <span className="mod-vents" />
                </div>

                <div className="mod-head">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-xl font-black">
                        <bdi>{t.name}</bdi>
                      </h3>
                      {mine && <span className="mine-badge">ضمن مسارك</span>}
                      {s.complete && <CircleCheck size={16} strokeWidth={2} className="text-emerald-400" />}
                    </div>
                    <p className="mt-1.5 line-clamp-2 min-h-12 text-xs leading-6 text-slate-400">{t.arabicName}</p>
                  </div>
                  <div className="mod-emblem">
                    <span className="mod-emblem-shadow" />
                    <LangEmblem id={id} size={88} />
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-300">
                  <span>
                    {hoursLabel(trackSeconds(t))} • {coursesLabel(t.lessons.length)}
                  </span>
                  <span className="text-slate-400">{t.difficulty}</span>
                </div>

                <div className="mt-3 flex items-center gap-3">
                  <div className="seg-bar" aria-hidden="true">
                    {Array.from({ length: SEGMENTS }, (_, k) => (
                      <span key={k} className={k < lit ? "on" : ""} />
                    ))}
                  </div>
                  <span className="w-9 shrink-0 text-left font-mono text-xs text-slate-300">{s.pct}%</span>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-white/5 pt-3 text-xs font-bold">
                  <span className="mod-cta">{s.complete ? "راجع المسار" : s.done ? "أكمل المسار" : "شغّل الوحدة"}</span>
                  <ArrowLeft size={16} strokeWidth={2} className="mod-arrow" />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
