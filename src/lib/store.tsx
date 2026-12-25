import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, Info } from "lucide-react";
import type { Goal, Level, NavTarget, TrackId } from "../types";
import { dayKey } from "./progress";

export interface AppData {
  version: 1;
  introSeen: boolean;
  onboarded: boolean;
  name: string;
  level: Level;
  goal: Goal;
  completed: Record<string, string>;
  lastLesson: Partial<Record<TrackId, string>>;
  lastTrack?: TrackId;
  bookmarks: string[];
  notes: Record<string, string>;
  savedTools: string[];
  mastered: Record<string, boolean>;
  quizPassed: Partial<Record<TrackId, { score: number; date: string }>>;
  grid: boolean;
  dailyGoal: 20 | 45 | 90;
  activity: string[];
}

export const DEFAULT_DATA: AppData = {
  version: 1,
  introSeen: false,
  onboarded: false,
  name: "يا مبرمج",
  level: "beginner",
  goal: "all",
  completed: {},
  lastLesson: {},
  bookmarks: [],
  notes: {},
  savedTools: [],
  mastered: {},
  quizPassed: {},
  grid: true,
  dailyGoal: 45,
  activity: [],
};

const KEY = "nawah:v1";

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const strArr = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const strRec = (v: unknown) =>
  isObj(v) ? (Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === "string")) as Record<string, string>) : {};

/** Coerces untrusted JSON (storage or imported backup) into a safe shape. */
export function sanitize(raw: unknown): AppData {
  if (!isObj(raw)) return { ...DEFAULT_DATA };
  const pick = <T,>(v: unknown, allowed: readonly T[], fallback: T) => (allowed.includes(v as T) ? (v as T) : fallback);
  return {
    version: 1,
    introSeen: raw.introSeen === true,
    onboarded: raw.onboarded === true,
    name: typeof raw.name === "string" && raw.name.trim() ? raw.name.slice(0, 40) : DEFAULT_DATA.name,
    level: pick(raw.level, ["beginner", "basics", "builder"] as const, "beginner"),
    goal: pick(raw.goal, ["web", "python", "mobile", "cs", "all"] as const, "all"),
    completed: strRec(raw.completed),
    lastLesson: strRec(raw.lastLesson),
    lastTrack: pick(raw.lastTrack, ["python", "html", "javascript", "react", "cpp", "java", "sql", "flutter", "git", undefined] as const, undefined),
    bookmarks: strArr(raw.bookmarks),
    notes: strRec(raw.notes),
    savedTools: strArr(raw.savedTools),
    mastered: isObj(raw.mastered) ? (raw.mastered as Record<string, boolean>) : {},
    quizPassed: isObj(raw.quizPassed) ? (raw.quizPassed as AppData["quizPassed"]) : {},
    grid: raw.grid !== false,
    dailyGoal: pick(raw.dailyGoal, [20, 45, 90] as const, 45),
    activity: strArr(raw.activity),
  };
}

function load(): AppData {
  try {
    const s = localStorage.getItem(KEY);
    return s ? sanitize(JSON.parse(s)) : { ...DEFAULT_DATA };
  } catch {
    return { ...DEFAULT_DATA };
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

interface Store {
  data: AppData;
  update: (fn: (d: AppData) => Partial<AppData>) => void;
  replace: (d: AppData) => void;
  toggleComplete: (videoId: string) => void;
  toggleBookmark: (videoId: string) => void;
  toggleTool: (id: string) => void;
  visitLesson: (trackId: TrackId, videoId: string) => void;
  toast: (msg: string, ok?: boolean) => void;
  copy: (text: string, msg?: string) => void;
  go: (t: NavTarget) => void;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children, onNavigate }: { children: ReactNode; onNavigate: (t: NavTarget) => void }) {
  const [data, setData] = useState<AppData>(load);
  const [toasts, setToasts] = useState<{ id: number; msg: string; ok: boolean }[]>([]);
  const nextId = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      /* storage unavailable (private mode): the session still works in memory */
    }
  }, [data]);

  const update = useCallback((fn: (d: AppData) => Partial<AppData>) => setData((d) => ({ ...d, ...fn(d) })), []);

  const toast = useCallback((msg: string, ok = true) => {
    const id = ++nextId.current;
    setToasts((t) => [...t.slice(-2), { id, msg, ok }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2600);
  }, []);

  const store = useMemo<Store>(() => {
    const withToday = (d: AppData) => (d.activity.includes(dayKey()) ? d.activity : [...d.activity, dayKey()]);
    const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
    return {
      data,
      update,
      replace: setData,
      toast,
      toggleComplete: (id) =>
        update((d) => {
          const completed = { ...d.completed };
          if (completed[id]) {
            delete completed[id];
            return { completed };
          }
          completed[id] = dayKey();
          return { completed, activity: withToday(d) };
        }),
      toggleBookmark: (id) => update((d) => ({ bookmarks: flip(d.bookmarks, id) })),
      toggleTool: (id) => update((d) => ({ savedTools: flip(d.savedTools, id) })),
      visitLesson: (trackId, videoId) =>
        update((d) => ({ lastLesson: { ...d.lastLesson, [trackId]: videoId }, lastTrack: trackId })),
      copy: (text, msg = "تم النسخ إلى الحافظة") => {
        copyText(text).then((ok) => toast(ok ? msg : "تعذر النسخ، حدّد النص وانسخه يدوياً", ok));
      },
      go: onNavigate,
    };
  }, [data, update, toast, onNavigate]);

  return (
    <Ctx.Provider value={store}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-28 z-[90] flex flex-col items-center gap-2 px-4 lg:bottom-14" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="anim-rise glass-strong flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-50">
            {t.ok ? <Check size={16} strokeWidth={1.75} className="text-emerald-400" /> : <Info size={16} strokeWidth={1.75} className="text-cyan-300" />}
            {t.msg}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore must be used inside StoreProvider");
  return s;
}
