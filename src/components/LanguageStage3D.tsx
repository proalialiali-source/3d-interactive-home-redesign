import { useEffect, useRef, useState } from "react";
import { ArrowLeft, BookOpen, ChevronLeft, ChevronRight, Clock, Eye, MoveHorizontal, Play, Trophy } from "lucide-react";
import { TRACKS, TRACK_MAP } from "../data/courses";
import { useStore } from "../lib/store";
import { coursesLabel, getActiveOrNextLesson, GOAL_TRACKS, hoursLabel, trackSeconds, trackStats } from "../lib/progress";
import { highlight } from "../lib/highlight";
import { MODULE_CODES } from "../lib/chipTexture";
import { createLanguageStage, type StageController } from "../lib/languageStage";
import type { CodeLang, TrackId } from "../types";
import { LangEmblem } from "./ui/Emblems";
import { Thumbnail } from "./ui/Thumbnail";
import { Modal } from "./ui/Modal";

interface Props {
  ids: TrackId[];
  activeId: TrackId;
  onActive: (id: TrackId) => void;
  paused?: boolean;
  onUnsupported: () => void;
}

/** Types the first lines of the lesson code whenever the active chip changes. */
function LiveSnippet({ code, lang, file }: { code: string; lang: CodeLang; file: string }) {
  const snippet = code.split("\n").slice(0, 5).join("\n");
  const [n, setN] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(snippet.length);
      return;
    }
    setN(0);
    const step = Math.max(2, Math.ceil(snippet.length / 45));
    const id = setInterval(() => {
      setN((v) => {
        if (v + step >= snippet.length) clearInterval(id);
        return v + step;
      });
    }, 24);
    return () => clearInterval(id);
  }, [snippet]);

  return (
    <div dir="ltr" className="holo-code">
      <div className="flex items-center gap-1.5 border-b border-sky-300/10 px-3 py-1.5 font-mono text-[10px] text-slate-400">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        {file}
      </div>
      <pre className="h-[104px] overflow-hidden px-3 py-2 text-left font-mono text-[11px] leading-[18px] text-slate-200">
        <code>
          {highlight(snippet.slice(0, n), lang)}
          <span className="caret" />
        </code>
      </pre>
    </div>
  );
}

function Ring({ pct, color }: { pct: number; color: string }) {
  return (
    <span className="relative grid h-14 w-14 shrink-0 place-items-center" role="img" aria-label={`أنجزت ${pct}%`}>
      <svg viewBox="0 0 44 44" className="absolute inset-0 -rotate-90">
        <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(148,163,184,.18)" strokeWidth="3.5" />
        <circle
          cx="22"
          cy="22"
          r="18"
          fill="none"
          stroke={color}
          strokeWidth="3.5"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${pct} 100`}
          opacity={pct ? 1 : 0}
          style={{ filter: `drop-shadow(0 0 4px ${color})`, transition: "stroke-dasharray .6s" }}
        />
      </svg>
      <span className="font-mono text-[11px] font-bold">{pct}%</span>
    </span>
  );
}

function Hud({ id }: { id: TrackId }) {
  const { data, go } = useStore();
  const [preview, setPreview] = useState(false);
  const track = TRACK_MAP[id];
  const next = getActiveOrNextLesson(track, data);
  const stats = trackStats(track, data);
  const mine = GOAL_TRACKS[data.goal].includes(id);
  const open = () => go({ view: "course", trackId: id, lessonId: next.lesson.videoId });

  return (
    <aside className="holo-hud" style={{ ["--accent" as string]: track.accent }} aria-label={`مسار ${track.name}`}>
      <div key={id} className="anim-rise flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span dir="ltr" className="font-mono text-[10px] tracking-widest text-slate-400">
                MOD-0{TRACKS.indexOf(track) + 1} // {MODULE_CODES[id]}
              </span>
              {mine && <span className="mine-badge">ضمن مسارك</span>}
            </div>
            <h2 className="mt-1 font-display text-2xl font-black leading-snug">
              <bdi>{track.name}</bdi>
            </h2>
            <p className="text-xs leading-6 text-slate-300">{track.arabicName}</p>
          </div>
          <Ring pct={stats.pct} color={track.accent} />
        </div>

        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-300">
          <span className="flex items-center gap-1.5">
            <Clock size={13} strokeWidth={1.75} className="text-cyan-300" /> {hoursLabel(trackSeconds(track))}
          </span>
          <span className="flex items-center gap-1.5">
            <BookOpen size={13} strokeWidth={1.75} className="text-cyan-300" /> {coursesLabel(track.lessons.length)}
          </span>
          <span className="text-slate-400">{track.difficulty}</span>
        </div>

        <LiveSnippet code={next.lesson.code} lang={next.lesson.lang} file={track.fileName} />

        <p className="truncate text-xs text-slate-400">
          {next.complete ? "أتممت المسار بالكامل" : "الدرس التالي: "}
          {!next.complete && <span className="font-semibold text-slate-100">{next.lesson.title}</span>}
        </p>

        <div className="flex flex-col gap-2">
          <button onClick={open} className="btn-primary w-full py-3 text-[15px]">
            ادخل مسار الكورس <ArrowLeft size={18} strokeWidth={2} />
          </button>
          <div className="flex gap-2">
            <button onClick={() => setPreview(true)} className="btn-ghost flex-1">
              <Eye size={15} strokeWidth={1.75} className="text-cyan-300" /> معاينة الدرس القادم
            </button>
            {next.complete && (
              <button onClick={() => go({ view: "certs", trackId: id })} className="btn-ghost" aria-label="احصل على شهادتك" title="احصل على شهادتك">
                <Trophy size={16} strokeWidth={1.75} className="text-amber-300" />
              </button>
            )}
          </div>
        </div>
      </div>

      {preview && (
        <Modal title="معاينة الدرس القادم" onClose={() => setPreview(false)}>
          <button onClick={open} className="group relative block aspect-video w-full overflow-hidden rounded-xl" aria-label={`تشغيل: ${next.lesson.title}`}>
            <Thumbnail videoId={next.lesson.videoId} alt="" />
            <span className="absolute inset-0 grid place-items-center bg-black/20">
              <span className="play-orb h-14 w-14 group-hover:scale-110">
                <Play size={22} fill="currentColor" />
              </span>
            </span>
            <span dir="ltr" className="absolute bottom-2 left-2 rounded bg-black/80 px-1.5 font-mono text-xs">
              {next.lesson.duration}
            </span>
          </button>
          <p className="mt-4 text-xs text-cyan-300">{next.lesson.stage}</p>
          <h3 className="mt-1 font-bold leading-7">{next.lesson.title}</h3>
          <p className="text-xs text-slate-400">
            <bdi>{next.lesson.instructor}</bdi>
          </p>
          <ul className="mt-3 list-disc space-y-1 pr-5 text-sm leading-7 text-slate-300">
            {next.lesson.takeaways.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <button onClick={open} className="btn-primary mt-4 w-full py-3">
            ادخل مسار الكورس <ArrowLeft size={18} strokeWidth={2} />
          </button>
        </Modal>
      )}
    </aside>
  );
}

export default function LanguageStage3D({ ids, activeId, onActive, paused, onUnsupported }: Props) {
  const { data, go } = useStore();
  const mount = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const stage = useRef<StageController | null>(null);
  const [ready, setReady] = useState(false);
  const [armed, setArmed] = useState(!paused);

  // Latest values for callbacks living inside the WebGL loop.
  const live = useRef({ data, go, onActive, onUnsupported });
  live.current = { data, go, onActive, onUnsupported };
  const boot = useRef({ ids, activeId });
  boot.current = { ids, activeId };

  // Don't build the scene underneath the intro: it must have the GPU to itself.
  useEffect(() => {
    if (!paused) setArmed(true);
  }, [paused]);

  useEffect(() => {
    const el = mount.current;
    if (!el || !armed) return;
    const footers = Object.fromEntries(
      TRACKS.map((t) => [t.id, `${t.lessons.length} ${t.lessons.length === 1 ? "COURSE" : "COURSES"} · ${Math.max(1, Math.floor(trackSeconds(t) / 3600))}H+`]),
    ) as Record<TrackId, string>;
    try {
      stage.current = createLanguageStage(el, {
        tracks: TRACKS,
        footers,
        initial: boot.current.activeId,
        visible: boot.current.ids,
        onActive: (id) => live.current.onActive(id),
        onOpen: (id) => {
          const next = getActiveOrNextLesson(TRACK_MAP[id], live.current.data);
          live.current.go({ view: "course", trackId: id, lessonId: next.lesson.videoId });
        },
      });
      setReady(true);
    } catch {
      live.current.onUnsupported();
    }
    return () => {
      stage.current?.dispose();
      stage.current = null;
    };
  }, [armed]);

  const key = ids.join();
  useEffect(() => {
    stage.current?.setVisible(boot.current.ids, boot.current.activeId);
  }, [key]);
  useEffect(() => {
    stage.current?.setActive(activeId);
    const box = dock.current;
    const item = box?.querySelector<HTMLElement>(`[data-id="${activeId}"]`);
    if (box && item) {
      const a = item.getBoundingClientRect();
      const b = box.getBoundingClientRect();
      box.scrollBy({ left: a.left + a.width / 2 - (b.left + b.width / 2), behavior: "smooth" });
    }
  }, [activeId, ready]);
  useEffect(() => {
    stage.current?.setPaused(!!paused);
  }, [paused, ready]);

  const step = (dir: 1 | -1) => stage.current?.step(dir);

  return (
    <div className="stage-shell flex flex-col">
      {/* Mobile order: stage, dock, then HUD. From md up the HUD floats over the stage. */}
      <div className="contents md:relative md:block">
        <div className="relative">
        <div
          ref={mount}
          className="stage-canvas h-[360px] outline-none md:h-[520px] lg:h-[600px]"
          tabIndex={0}
          role="application"
          aria-label="المدار ثلاثي الأبعاد للغات. استخدم السهمين للتنقل وزر الإدخال لفتح المسار"
          onKeyDown={(e) => {
            // RTL: the next chip sits to the left.
            if (e.key === "ArrowLeft") step(1);
            else if (e.key === "ArrowRight") step(-1);
            else if (e.key === "Enter") go({ view: "course", trackId: activeId });
            else return;
            e.preventDefault();
          }}
        />
        {!ready && (
          <div className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="h-10 w-10 animate-spin rounded-full border-2 border-cyan-400/20 border-t-cyan-300" />
          </div>
        )}
        <span className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap text-[11px] text-slate-500 md:left-6 md:translate-x-0">
          <MoveHorizontal size={14} strokeWidth={1.75} /> اسحب لتدوير المدار
        </span>
        </div>
        <div className="order-last px-1 pt-3 md:pointer-events-none md:absolute md:inset-y-0 md:right-3 md:flex md:w-[300px] md:items-center md:p-0 xl:right-6 xl:w-[340px]">
          <Hud id={activeId} />
        </div>
      </div>

      <div className="stage-dock">
        <button onClick={() => step(-1)} className="orbit-arrow" aria-label="اللغة السابقة">
          <ChevronRight size={20} strokeWidth={2} />
        </button>
        <div ref={dock} className="no-scrollbar flex min-w-0 flex-1 overflow-x-auto">
          <div className="mx-auto flex gap-1.5 py-1">
            {ids.map((id) => (
              <button
                key={id}
                data-id={id}
                onClick={() => onActive(id)}
                aria-pressed={id === activeId}
                className={`dock-key ${id === activeId ? "dock-key-on" : ""}`}
                style={{ ["--accent" as string]: TRACK_MAP[id].accent }}
              >
                <LangEmblem id={id} size={28} />
                <bdi>{TRACK_MAP[id].name.split(" ")[0]}</bdi>
              </button>
            ))}
          </div>
        </div>
        <button onClick={() => step(1)} className="orbit-arrow" aria-label="اللغة التالية">
          <ChevronLeft size={20} strokeWidth={2} />
        </button>
      </div>
    </div>
  );
}
