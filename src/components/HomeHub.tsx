import { useEffect, useState } from "react";
import { Bookmark, Box, Cpu, GitCompareArrows, Orbit } from "lucide-react";
import { ALL_LESSONS } from "../data/courses";
import { useStore } from "../lib/store";
import { orderedTracks, primaryTrack } from "../lib/progress";
import type { TrackCategory, TrackId } from "../types";
import { Thumbnail } from "./ui/Thumbnail";
import Comparator from "./Comparator";
import LanguageStage3D from "./LanguageStage3D";
import HardwareModules from "./HardwareModules";
import TelemetryDeck from "./TelemetryDeck";
import "../home.css";

type Filter = "all" | TrackCategory | "saved";

const FILTERS: { id: Exclude<Filter, "saved">; label: string }[] = [
  { id: "all", label: "الكل" },
  { id: "web", label: "الويب" },
  { id: "mobile", label: "الموبايل" },
  { id: "data", label: "البيانات والـ AI" },
  { id: "cs", label: "الأساسيات" },
];

export function Progress({ value, color }: { value: number; color?: string }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-700/50" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gradient-to-l from-cyan-400 to-blue-500 transition-all duration-500" style={{ width: `${value}%`, ...(color ? { background: color } : {}) }} />
    </div>
  );
}

function SavedShelf() {
  const { data, go, toggleBookmark } = useStore();
  const saved = ALL_LESSONS.filter(({ lesson }) => data.bookmarks.includes(lesson.videoId));

  if (!saved.length)
    return (
      <div className="glass rounded-2xl p-10 text-center text-slate-400">
        <Bookmark size={28} strokeWidth={1.75} className="mx-auto mb-3 text-cyan-300" />
        لم تحفظ أي درس بعد. افتح أي كورس واضغط «حفظ للمراجعة».
      </div>
    );

  return (
    <div className="anim-fade grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
      {saved.map(({ lesson, track }) => (
        <article key={lesson.videoId} className="glass overflow-hidden rounded-2xl">
          <button onClick={() => go({ view: "course", trackId: track.id, lessonId: lesson.videoId })} className="relative block aspect-video w-full overflow-hidden" aria-label={lesson.title}>
            <Thumbnail videoId={lesson.videoId} alt="" />
            <span dir="ltr" className="absolute bottom-2 left-2 rounded bg-black/80 px-1.5 font-mono text-xs">
              {lesson.duration}
            </span>
          </button>
          <div className="p-3">
            <h3 className="line-clamp-2 text-sm font-bold leading-6">{lesson.title}</h3>
            <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
              <bdi>{track.name}</bdi>
              <button onClick={() => toggleBookmark(lesson.videoId)} className="text-cyan-300 hover:underline">
                إزالة
              </button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

export default function HomeHub({ paused }: { paused?: boolean }) {
  const { data } = useStore();
  const primary = primaryTrack(data.goal, data, data.lastTrack);
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<"orbit" | "modules">("orbit");
  const [active, setActive] = useState<TrackId>(primary.id);
  const [compare, setCompare] = useState(false);
  const [noWebgl, setNoWebgl] = useState(false);

  // Follow the learner's path when it changes (e.g. after onboarding).
  useEffect(() => setActive(primary.id), [primary.id]);

  const idsFor = (f: Filter) =>
    orderedTracks(data.goal)
      .filter((t) => f === "all" || (f !== "saved" && t.categories.includes(f)))
      .map((t) => t.id);
  const ids = idsFor(filter);

  const pickFilter = (f: Filter) => {
    setFilter(f);
    const next = idsFor(f);
    if (next.length && !next.includes(active)) setActive(next[0]);
  };

  const shown = noWebgl ? "modules" : view;
  const savedCount = data.bookmarks.length;

  return (
    <div className="home-room">
      <div className="horizon" aria-hidden="true">
        <div className="horizon-glow" />
        <div className="horizon-floor" />
        <span className="shaft shaft-a" />
        <span className="shaft shaft-b" />
        <span className="shaft shaft-c" />
      </div>

      <div className="relative">
        <header className="relative z-10 flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-sm text-cyan-300">
              أهلاً <span className="font-bold">{data.name}</span>
            </p>
            <h1 className="mt-0.5 font-display text-base font-black leading-[1.7] sm:text-2xl 2xl:text-3xl">ابدأ البرمجة من الصفر... وامتلك أدوات المطورين في مكان واحد</h1>
          </div>
          <div className="flex items-center gap-2">
            {!noWebgl && (
              <div className="hw-switch" role="radiogroup" aria-label="طريقة العرض">
                <button role="radio" aria-checked={shown === "orbit"} onClick={() => setView("orbit")}>
                  <Orbit size={15} strokeWidth={1.75} /> المدار 3D
                </button>
                <button role="radio" aria-checked={shown === "modules"} onClick={() => setView("modules")}>
                  <Cpu size={15} strokeWidth={1.75} /> وحدات المعالجات 3D
                </button>
              </div>
            )}
            <button onClick={() => setCompare(true)} className="btn-ghost h-[42px] shrink-0" aria-label="قارن بين اللغات" title="قارن بين اللغات">
              <GitCompareArrows size={16} strokeWidth={1.75} className="text-cyan-300" /> <span className="hidden sm:inline">قارن بين اللغات</span>
            </button>
          </div>
        </header>

        <div className="no-scrollbar relative z-10 mt-3 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="تصفية اللغات">
          {FILTERS.map((f) => (
            <button key={f.id} onClick={() => pickFilter(f.id)} aria-pressed={filter === f.id} className={`chip shrink-0 ${filter === f.id ? "chip-on" : ""}`}>
              {f.id === "all" && <Box size={13} strokeWidth={1.75} />}
              {f.label}
            </button>
          ))}
          <button onClick={() => pickFilter("saved")} aria-pressed={filter === "saved"} className={`chip mr-auto shrink-0 ${filter === "saved" ? "chip-on" : ""}`}>
            <Bookmark size={13} strokeWidth={1.75} />
            دروسي المحفوظة
            {savedCount > 0 && <span className="font-mono">({savedCount})</span>}
          </button>
        </div>

        <section className={shown === "orbit" && filter !== "saved" ? "mt-2 md:-mt-10" : "mt-4"} aria-label="اللغات والمسارات">
          {filter === "saved" ? (
            <SavedShelf />
          ) : shown === "orbit" ? (
            <LanguageStage3D ids={ids} activeId={ids.includes(active) ? active : ids[0]} onActive={setActive} paused={paused || compare} onUnsupported={() => setNoWebgl(true)} />
          ) : (
            <HardwareModules key={filter} ids={ids} />
          )}
        </section>

        <TelemetryDeck />
      </div>
      {compare && <Comparator onClose={() => setCompare(false)} />}
    </div>
  );
}
