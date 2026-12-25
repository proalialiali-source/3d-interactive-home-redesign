import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, CornerDownLeft, FlaskConical, Layers, Search, Wrench } from "lucide-react";
import type { NavTarget } from "../types";
import { ALL_LESSONS, TRACKS } from "../data/courses";
import { TOOLS } from "../data/tools";
import { LAB_TOOLS } from "../data/lab";
import { useStore } from "../lib/store";

interface Item {
  key: string;
  group: "المسارات" | "مختبر المبرمج" | "الدروس" | "برامج وأدوات";
  title: string;
  sub: string;
  hay: string;
  target: NavTarget;
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0640]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

const ITEMS: Item[] = [
  ...TRACKS.map((t): Item => ({ key: `t-${t.id}`, group: "المسارات", title: t.name, sub: t.arabicName, hay: norm(`${t.name} ${t.arabicName} ${t.id}`), target: { view: "course", trackId: t.id } })),
  ...LAB_TOOLS.map((l): Item => ({ key: `l-${l.id}`, group: "مختبر المبرمج", title: l.title, sub: l.desc, hay: norm(`${l.title} ${l.desc} ${l.keywords}`), target: { view: "lab", labId: l.id } })),
  ...ALL_LESSONS.map(({ track, lesson }): Item => ({ key: `v-${lesson.videoId}`, group: "الدروس", title: lesson.title, sub: `${track.name} · ${lesson.instructor} · ${lesson.duration}`, hay: norm(`${lesson.title} ${lesson.instructor} ${track.name}`), target: { view: "course", trackId: track.id, lessonId: lesson.videoId } })),
  ...TOOLS.map((t): Item => ({ key: `s-${t.id}`, group: "برامج وأدوات", title: t.name, sub: t.why, hay: norm(`${t.name} ${t.why} ${t.targets.join(" ")}`), target: { view: "tools", toolId: t.id } })),
];

const ICONS = { "المسارات": Layers, "مختبر المبرمج": FlaskConical, "الدروس": BookOpen, "برامج وأدوات": Wrench };

export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const { go } = useStore();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const list = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const words = norm(q).split(/\s+/).filter(Boolean);
    return words.length ? ITEMS.filter((i) => words.every((w) => i.hay.includes(w))) : ITEMS;
  }, [q]);

  useEffect(() => {
    list.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, []);

  const run = (item?: Item) => {
    if (!item) return;
    onClose();
    go(item.target);
  };

  return (
    <div className="anim-fade fixed inset-0 z-[72] flex items-start justify-center bg-[#02040A]/75 p-3 pt-[8vh] backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label="البحث السريع" className="anim-rise glass-strong flex max-h-[76vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl">
        <div className="flex items-center gap-3 border-b border-sky-400/15 px-4">
          <Search size={18} strokeWidth={1.75} className="text-cyan-300" />
          <input
            autoFocus
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                const step = e.key === "ArrowDown" ? 1 : -1;
                setSel((s) => (results.length ? (s + step + results.length) % results.length : 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                run(results[sel]);
              } else if (e.key === "Escape") onClose();
              else if (e.key === "Tab") e.preventDefault();
            }}
            placeholder="ابحث عن لغة، درس، برنامج، أو أداة..."
            className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-slate-500"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={results[sel] ? `opt-${results[sel].key}` : undefined}
          />
          <button onClick={onClose} className="rounded border border-sky-400/25 px-2 py-0.5 font-mono text-[11px] text-slate-400">
            Esc
          </button>
        </div>
        <div ref={list} id="palette-list" role="listbox" className="scroll-thin overflow-y-auto p-2">
          {results.length === 0 && <p className="p-8 text-center text-sm text-slate-400">لا نتائج لعبارة «{q}». جرّب اسم لغة أو أداة.</p>}
          {results.map((r, i) => {
            const Icon = ICONS[r.group];
            return (
              <div key={r.key}>
                {r.group !== results[i - 1]?.group && <p className="px-3 pb-1 pt-3 text-xs font-bold text-slate-500">{r.group}</p>}
                <button
                  id={`opt-${r.key}`}
                  data-i={i}
                  role="option"
                  aria-selected={i === sel}
                  onMouseMove={() => setSel(i)}
                  onClick={() => run(r)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-right ${i === sel ? "bg-cyan-400/12 ring-1 ring-cyan-400/30" : ""}`}
                >
                  <Icon size={16} strokeWidth={1.75} className="shrink-0 text-cyan-300" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold">{r.title}</span>
                    <span className="block truncate text-xs text-slate-400">{r.sub}</span>
                  </span>
                  {i === sel && <CornerDownLeft size={14} strokeWidth={1.75} className="shrink-0 text-slate-400" />}
                </button>
              </div>
            );
          })}
        </div>
        <div className="flex justify-between border-t border-sky-400/15 px-4 py-2 text-xs text-slate-500">
          <span>الأسهم للتنقل، Enter للفتح</span>
          <span>{results.length} نتيجة</span>
        </div>
      </div>
    </div>
  );
}
