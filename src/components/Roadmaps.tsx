import { useState } from "react";
import { ArrowLeft, Check, Circle } from "lucide-react";
import { ROADMAPS } from "../data/roadmaps";
import { ALL_LESSONS } from "../data/courses";
import { useStore } from "../lib/store";
import { Progress } from "./HomeHub";
import { LangEmblem } from "./ui/Emblems";

export default function Roadmaps({ roadmapId }: { roadmapId?: string }) {
  const { data, update, go } = useStore();
  const [active, setActive] = useState(roadmapId ?? (data.goal === "python" ? "ai" : data.goal === "mobile" ? "mobile" : "frontend"));
  const map = ROADMAPS.find((r) => r.id === active) ?? ROADMAPS[0];
  const done = map.nodes.filter((n) => data.mastered[n.id]).length;
  const pct = Math.round((done / map.nodes.length) * 100);

  return (
    <div>
      <h1 className="page-title">خرائط الطريق</h1>
      <p className="mt-2 text-slate-400">اختر مساراً مهنياً، واضغط على أي محطة لتعلّمها «أتقنتها»، أو افتح الكورس المرتبط بها.</p>
      <div className="mt-5 grid gap-2 sm:grid-cols-2 xl:grid-cols-4" role="tablist">
        {ROADMAPS.map((r) => {
          const d = r.nodes.filter((n) => data.mastered[n.id]).length;
          return (
            <button key={r.id} role="tab" aria-selected={r.id === map.id} onClick={() => setActive(r.id)} className={`glass rounded-2xl p-4 text-right ${r.id === map.id ? "!border-cyan-400 !bg-cyan-400/10" : "hover:!border-sky-400/40"}`}>
              <span className="block text-sm font-bold leading-6">{r.title}</span>
              <span className="mt-2 flex items-center gap-2">
                <Progress value={(d / r.nodes.length) * 100} />
                <span className="font-mono text-xs text-slate-400">{Math.round((d / r.nodes.length) * 100)}%</span>
              </span>
            </button>
          );
        })}
      </div>

      <div className="glass mt-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div>
          <p className="text-sm text-slate-400">{map.summary}</p>
          <p className="mt-1 font-display text-lg font-bold">
            أتقنت {done} من {map.nodes.length} محطات
          </p>
        </div>
        <div className="text-left">
          <p className="text-xs text-slate-400">جاهزية المسار</p>
          <p className="font-mono text-4xl font-bold text-cyan-300">{pct}%</p>
        </div>
      </div>

      <ol key={map.id} className="anim-fade relative mx-auto mt-8 max-w-5xl">
        <span className="absolute bottom-4 right-5 top-4 w-px bg-sky-400/20 lg:right-1/2" aria-hidden="true" />
        {map.nodes.map((n, i) => {
          const on = !!data.mastered[n.id];
          const info = ALL_LESSONS.find((l) => l.lesson.videoId === n.lessonId)!;
          const left = i % 2 === 1;
          const toggle = () => update((d) => ({ mastered: { ...d.mastered, [n.id]: !d.mastered[n.id] } }));
          return (
            <li key={n.id} className={`relative pb-5 pr-14 lg:w-1/2 lg:pr-0 ${left ? "lg:mr-auto lg:pr-12" : "lg:pl-12"} ${i ? "lg:-mt-10" : ""}`}>
              <span
                className={`absolute right-5 top-6 z-10 flex h-9 w-9 translate-x-1/2 items-center justify-center rounded-xl border font-mono text-xs transition ${on ? "border-emerald-400 bg-emerald-500 text-[#03120C] shadow-[0_0_18px_#10b98188]" : "border-sky-400/40 bg-[#0B1224] text-cyan-300"} ${left ? "lg:right-0" : "lg:right-full"}`}
                aria-hidden="true"
              >
                {on ? <Check size={17} strokeWidth={2.2} /> : i + 1}
              </span>
              {/* connector */}
              <span aria-hidden="true" className={`connector absolute top-10 h-px w-9 ${on ? "connector-on" : ""} right-5 lg:w-12 ${left ? "lg:right-0" : "lg:left-0 lg:right-auto"}`} />
              <article className={`glass relative rounded-2xl p-4 transition ${on ? "!border-emerald-400/45" : "hover:!border-cyan-400/40"}`}>
                <button onClick={toggle} aria-pressed={on} className="flex w-full items-start gap-3 text-right">
                  <LangEmblem id={info.track.id} size={42} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-display font-bold">{n.title}</span>
                    <span className="block text-xs leading-6 text-slate-400">{n.desc}</span>
                  </span>
                  <span className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold ${on ? "border-emerald-400/40 bg-emerald-400/15 text-emerald-300" : "border-sky-400/20 text-slate-400"}`}>
                    {on ? <Check size={13} strokeWidth={1.75} /> : <Circle size={11} strokeWidth={1.75} />}
                    {on ? "أتقنتها" : "لم تتقنها"}
                  </span>
                </button>
                <button onClick={() => go({ view: "course", trackId: info.track.id, lessonId: n.lessonId })} className="mt-3 flex w-full items-center justify-between gap-2 rounded-xl border border-sky-400/15 bg-white/[0.02] px-3 py-2 text-right hover:border-cyan-400/50">
                  <span className="min-w-0">
                    <span className="block text-xs font-bold text-cyan-300">افتح الكورس المرتبط</span>
                    <span className="block truncate text-xs text-slate-400">{info.lesson.title}</span>
                  </span>
                  <ArrowLeft size={16} strokeWidth={1.75} className="shrink-0 text-cyan-300" />
                </button>
              </article>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
