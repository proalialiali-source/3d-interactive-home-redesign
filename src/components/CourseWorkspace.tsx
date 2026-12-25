import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Check, CircleCheck, Clock, ExternalLink, Maximize2, Minimize2, NotebookPen, Play, SquareTerminal, Target, Trophy, User } from "lucide-react";
import { TRACKS } from "../data/courses";
import { useStore } from "../lib/store";
import { getActiveOrNextLesson, trackStats } from "../lib/progress";
import type { Track } from "../types";
import { LangEmblem } from "./ui/Emblems";
import { Thumbnail } from "./ui/Thumbnail";
import { CodeBlock } from "./ui/CodeBlock";
import { Progress } from "./HomeHub";

type Tab = "summary" | "code" | "notes";

export default function CourseWorkspace({ track, lessonId }: { track: Track; lessonId?: string }) {
  const { data, go, update, toggleBookmark, toggleComplete, visitLesson, toast } = useStore();
  const resolve = () => (lessonId && track.lessons.some((l) => l.videoId === lessonId) ? lessonId : getActiveOrNextLesson(track, data).lesson.videoId);
  const [currentId, setCurrentId] = useState(resolve);
  const [playing, setPlaying] = useState(false);
  const [theater, setTheater] = useState(false);
  const [tab, setTab] = useState<Tab>("summary");
  const [burst, setBurst] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  const index = Math.max(0, track.lessons.findIndex((l) => l.videoId === currentId));
  const lesson = track.lessons[index];
  const done = !!data.completed[lesson.videoId];
  const saved = data.bookmarks.includes(lesson.videoId);
  const stats = trackStats(track, data);

  useEffect(() => {
    visitLesson(track.id, currentId);
    const list = listRef.current;
    const el = list?.querySelector<HTMLElement>('[aria-current="true"]');
    if (list && el) list.scrollTo({ top: el.offsetTop - list.clientHeight / 3, behavior: "smooth" });
    // only react to the lesson changing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId, track.id]);

  const open = (id: string) => {
    setCurrentId(id);
    setPlaying(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const complete = () => {
    toggleComplete(lesson.videoId);
    if (!done) {
      setBurst((b) => b + 1);
      const last = stats.done + 1 === stats.total;
      toast(last ? "أنهيت المسار بالكامل! \u2066+300 XP\u2069" : "أحسنت! \u2066+50 XP\u2069");
    }
  };

  const tabs: [Tab, string, typeof Target][] = [
    ["summary", "ملخص الدرس والتطبيق العملي", Target],
    ["code", "كود تطبيقي سريع", SquareTerminal],
    ["notes", "ملاحظاتي البرمجية", NotebookPen],
  ];

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button onClick={() => go({ view: "home" })} className="btn-ghost">
          <ArrowRight size={16} strokeWidth={1.75} /> كل المسارات
        </button>
        <LangEmblem id={track.id} size={44} />
        <div className="min-w-0 flex-1 xl:flex-none">
          <h1 className="font-display text-xl font-black">
            <bdi>{track.name}</bdi>
          </h1>
          <p className="line-clamp-2 text-xs text-slate-400">{track.arabicName}</p>
        </div>
        <div className="no-scrollbar flex w-full gap-1.5 overflow-x-auto xl:mr-auto xl:w-auto">
          {TRACKS.map((t) => (
            <button key={t.id} onClick={() => go({ view: "course", trackId: t.id })} className={`chip shrink-0 !px-2.5 !py-1 ${t.id === track.id ? "chip-on" : ""}`}>
              <bdi>{t.name}</bdi>
            </button>
          ))}
        </div>
      </div>

      <div className={`grid gap-5 ${theater ? "grid-cols-1" : "lg:grid-cols-[minmax(0,1fr)_400px]"}`}>
        <div className="min-w-0">
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-sky-400/20 bg-[#04070F] shadow-2xl shadow-black/50" style={theater ? { maxHeight: "82vh" } : undefined}>
            {playing ? (
              <iframe
                key={lesson.videoId}
                src={`https://www.youtube-nocookie.com/embed/${lesson.videoId}?autoplay=1&rel=0&modestbranding=1`}
                title={lesson.title}
                className="absolute inset-0 h-full w-full border-0 bg-[#04070F]"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            ) : (
              <button onClick={() => setPlaying(true)} className="group absolute inset-0 h-full w-full" aria-label={`تشغيل الدرس: ${lesson.title}`}>
                <Thumbnail key={lesson.videoId} videoId={lesson.videoId} alt="" />
                <span className="absolute inset-0 bg-gradient-to-t from-[#03060E] via-[#03060E]/55 to-[#03060E]/25" />
                <span className="play-orb absolute left-1/2 top-[45%] h-16 w-16 -translate-x-1/2 -translate-y-1/2 group-hover:scale-110 sm:h-20 sm:w-20">
                  <Play size={30} strokeWidth={1.75} fill="currentColor" />
                </span>
                <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-3 text-right sm:p-5">
                  <span className="min-w-0">
                    <span className="line-clamp-1 font-display text-sm font-bold sm:text-lg">{lesson.title}</span>
                    <span className="flex items-center gap-1.5 text-xs text-slate-300">
                      <User size={12} strokeWidth={1.75} /> {lesson.instructor}
                    </span>
                  </span>
                  <span dir="ltr" className="shrink-0 rounded-md border border-cyan-400/30 bg-black/70 px-2 py-1 font-mono text-xs text-cyan-200">
                    {lesson.duration}
                  </span>
                </span>
              </button>
            )}
          </div>

          <div className="mt-4">
            <p className="text-xs font-bold text-cyan-300">
              {lesson.stage} · الدرس {index + 1} من {track.lessons.length}
            </p>
            <h2 className="mt-1 font-display text-lg font-black leading-8 sm:text-2xl">{lesson.title}</h2>
            <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-400">
              <span className="flex items-center gap-1.5">
                <User size={14} strokeWidth={1.75} /> {lesson.instructor}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock size={14} strokeWidth={1.75} /> <bdi dir="ltr">{lesson.duration}</bdi>
              </span>
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="relative">
              <button onClick={complete} aria-pressed={done} className={done ? "btn-ghost !border-emerald-400/50 !bg-emerald-400/12 !text-emerald-300" : "btn-primary"}>
                {done ? <CircleCheck size={17} strokeWidth={1.75} /> : <Check size={17} strokeWidth={1.75} />}
                {done ? "تم إكمال الدرس" : "تحديد كمكتمل"}
              </button>
              {burst > 0 && (
                <span key={burst} className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true">
                  {Array.from({ length: 28 }, (_, i) => {
                    const a = (i / 28) * Math.PI * 2;
                    const r = 55 + (i % 4) * 22;
                    return <span key={i} className="spark" style={{ ["--x" as string]: `${Math.cos(a) * r}px`, ["--y" as string]: `${Math.sin(a) * r}px`, background: i % 3 ? "#22D3EE" : "#10B981" }} />;
                  })}
                </span>
              )}
            </span>
            <button onClick={() => toggleBookmark(lesson.videoId)} aria-pressed={saved} className={`btn-ghost ${saved ? "!border-cyan-400/60 !text-cyan-300" : ""}`}>
              {saved ? <BookmarkCheck size={16} strokeWidth={1.75} /> : <Bookmark size={16} strokeWidth={1.75} />}
              {saved ? "محفوظ للمراجعة" : "حفظ للمراجعة"}
            </button>
            <button onClick={() => setTheater((v) => !v)} aria-pressed={theater} className="btn-ghost">
              {theater ? <Minimize2 size={16} strokeWidth={1.75} /> : <Maximize2 size={16} strokeWidth={1.75} />}
              {theater ? "الوضع العادي" : "وضع السينما"}
            </button>
            <a href={`https://www.youtube.com/watch?v=${lesson.videoId}`} target="_blank" rel="noopener noreferrer" className="btn-ghost">
              <ExternalLink size={16} strokeWidth={1.75} /> فتح على يوتيوب
            </a>
          </div>
          <div className="mt-3 flex justify-between gap-2 border-t border-sky-400/12 pt-3">
            <button onClick={() => open(track.lessons[index - 1].videoId)} disabled={index === 0} className="btn-ghost">
              <ArrowRight size={16} strokeWidth={1.75} /> الدرس السابق
            </button>
            <button onClick={() => open(track.lessons[index + 1].videoId)} disabled={index === track.lessons.length - 1} className="btn-ghost">
              الدرس التالي <ArrowLeft size={16} strokeWidth={1.75} />
            </button>
          </div>

          <div className="glass mt-5 rounded-2xl">
            <div className="no-scrollbar flex overflow-x-auto border-b border-sky-400/15" role="tablist">
              {tabs.map(([id, label, Icon]) => (
                <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-bold ${tab === id ? "border-cyan-400 text-cyan-300" : "border-transparent text-slate-400 hover:text-slate-200"}`}>
                  <Icon size={15} strokeWidth={1.75} /> {label}
                </button>
              ))}
            </div>
            <div key={`${tab}-${lesson.videoId}`} className="anim-fade p-4 sm:p-5">
              {tab === "summary" && (
                <div className="grid gap-5 xl:grid-cols-[1.3fr_1fr]">
                  <ul className="space-y-3">
                    {lesson.takeaways.map((t, i) => (
                      <li key={t} className="flex gap-3 leading-7">
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-cyan-400/30 font-mono text-xs text-cyan-300">{i + 1}</span>
                        {t}
                      </li>
                    ))}
                  </ul>
                  <div className="rounded-xl border border-emerald-400/25 bg-emerald-400/[0.06] p-4">
                    <h3 className="flex items-center gap-2 font-display text-sm font-bold text-emerald-300">
                      <Target size={15} strokeWidth={1.75} /> تحدي التطبيق
                    </h3>
                    <p className="mt-2 leading-7">{lesson.challenge}</p>
                  </div>
                </div>
              )}
              {tab === "code" && <CodeBlock code={lesson.code} lang={lesson.lang} title={`snippet.${lesson.lang === "bash" ? "sh" : lesson.lang}`} />}
              {tab === "notes" && (
                <div>
                  <label htmlFor="note" className="text-sm text-slate-400">
                    ملاحظاتك على هذا الدرس (تُحفظ تلقائياً على جهازك)
                  </label>
                  <textarea
                    id="note"
                    dir="auto"
                    value={data.notes[lesson.videoId] ?? ""}
                    onChange={(e) => {
                      const v = e.target.value;
                      update((d) => ({ notes: { ...d.notes, [lesson.videoId]: v } }));
                    }}
                    rows={8}
                    placeholder="أفكار، أوامر مهمة، أسئلة تريد البحث عنها..."
                    className="field mt-2 w-full resize-y leading-7"
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        <aside className={`glass flex flex-col rounded-2xl ${theater ? "" : "lg:sticky lg:top-20 lg:max-h-[calc(100vh-8.5rem)] lg:self-start"}`} aria-label="قائمة الدروس">
          <div className="border-b border-sky-400/15 p-4">
            <div className="flex items-center justify-between text-sm">
              <h2 className="font-display font-bold">قائمة الدروس</h2>
              <span className="font-mono text-xs text-slate-400">
                {stats.done}/{stats.total}
              </span>
            </div>
            <div className="mt-2">
              <Progress value={stats.pct} />
            </div>
            {stats.complete && (
              <button onClick={() => go({ view: "certs", trackId: track.id })} className="btn-primary mt-3 w-full">
                <Trophy size={16} strokeWidth={1.75} /> اختبر نفسك واحصل على الشهادة
              </button>
            )}
          </div>
          <ol ref={listRef} className="scroll-thin relative min-h-0 flex-1 overflow-y-auto p-2">
            {track.lessons.map((l, i) => (
              <li key={l.videoId}>
                {l.stage !== track.lessons[i - 1]?.stage && <p className="px-2 pb-1 pt-3 text-xs font-bold text-slate-500">{l.stage}</p>}
                <button onClick={() => open(l.videoId)} aria-current={l.videoId === currentId} className={`flex w-full gap-3 rounded-xl p-2 text-right ${l.videoId === currentId ? "bg-cyan-400/10 ring-1 ring-cyan-400/35" : "hover:bg-white/[0.04]"}`}>
                  <span className="relative block h-[58px] w-[102px] shrink-0 overflow-hidden rounded-lg">
                    <Thumbnail videoId={l.videoId} alt="" />
                    <span dir="ltr" className="absolute bottom-1 left-1 rounded bg-black/80 px-1 font-mono text-[10px]">
                      {l.duration}
                    </span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-[13px] font-semibold leading-5">{l.title}</span>
                    <span className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-400">
                      {data.completed[l.videoId] && <CircleCheck size={12} strokeWidth={1.75} className="shrink-0 text-emerald-400" />}
                      {data.bookmarks.includes(l.videoId) && <Bookmark size={11} strokeWidth={1.75} className="shrink-0 text-cyan-300" />}
                      <span className="truncate">{l.instructor}</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </div>
  );
}
