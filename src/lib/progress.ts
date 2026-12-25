import { TRACKS, TRACK_MAP } from "../data/courses";
import type { Goal, Track, TrackId } from "../types";

export interface ProgressState {
  completed: Record<string, string>;
  lastLesson: Partial<Record<TrackId, string>>;
}

export const parseDuration = (d: string) => d.split(":").reduce((acc, part) => acc * 60 + Number(part), 0);

export const trackSeconds = (t: Track) => t.lessons.reduce((s, l) => s + parseDuration(l.duration), 0);

export function hoursLabel(seconds: number) {
  const h = Math.floor(seconds / 3600);
  if (h < 1) return `${Math.round(seconds / 60)} دقيقة`;
  return `${h} ساعة+`;
}

export function coursesLabel(n: number) {
  if (n === 1) return "كورس واحد";
  if (n === 2) return "كورسان";
  if (n <= 10) return `${n} كورسات`;
  return `${n} كورساً`;
}

export function trackStats(t: Track, p: ProgressState) {
  const done = t.lessons.filter((l) => p.completed[l.videoId]).length;
  return { done, total: t.lessons.length, pct: Math.round((done / t.lessons.length) * 100), complete: done === t.lessons.length };
}

/** Single source of truth for which lesson a track CTA should open. */
export function getActiveOrNextLesson(track: Track, progress: ProgressState) {
  const lastId = progress.lastLesson[track.id];
  const last = track.lessons.findIndex((l) => l.videoId === lastId);
  const firstOpen = track.lessons.findIndex((l) => !progress.completed[l.videoId]);
  const started = last >= 0 || track.lessons.some((l) => progress.completed[l.videoId]);

  let index = firstOpen < 0 ? 0 : firstOpen;
  if (last >= 0 && !progress.completed[track.lessons[last].videoId]) index = last;
  else if (last >= 0 && firstOpen >= 0) {
    const after = track.lessons.findIndex((l, i) => i > last && !progress.completed[l.videoId]);
    if (after >= 0) index = after;
  }

  const complete = firstOpen < 0;
  return {
    lesson: track.lessons[index],
    index,
    started,
    complete,
    cta: complete ? "راجع دروس المسار" : started ? "أكمل درسك الآن" : "ابدأ التعلم الآن",
  };
}

export const GOAL_TRACKS: Record<Goal, TrackId[]> = {
  web: ["html", "javascript", "react"],
  python: ["python", "sql"],
  mobile: ["flutter"],
  cs: ["cpp", "java", "git"],
  all: [],
};

export function primaryTrack(goal: Goal, p: ProgressState, lastTrack?: TrackId): Track {
  const list = GOAL_TRACKS[goal];
  if (!list.length) return TRACK_MAP[lastTrack ?? "html"];
  const open = list.find((id) => !trackStats(TRACK_MAP[id], p).complete);
  return TRACK_MAP[open ?? list[0]];
}

export function orderedTracks(goal: Goal): Track[] {
  const pri = GOAL_TRACKS[goal];
  return [...pri.map((id) => TRACK_MAP[id]), ...TRACKS.filter((t) => !pri.includes(t.id))];
}

export function computeXP(p: ProgressState) {
  const lessons = TRACKS.reduce((s, t) => s + trackStats(t, p).done, 0);
  const tracks = TRACKS.filter((t) => trackStats(t, p).complete).length;
  return { xp: lessons * 50 + tracks * 250, lessons, tracks };
}

export const RANKS = [
  { min: 0, name: "متدرّب كود" },
  { min: 300, name: "مطوّر صاعد" },
  { min: 1000, name: "مهندس برمجيات" },
  { min: 2200, name: "معماري أنظمة" },
];

export function rankFor(xp: number) {
  let i = 0;
  RANKS.forEach((r, idx) => {
    if (xp >= r.min) i = idx;
  });
  const next = RANKS[i + 1];
  const pct = next ? Math.round(((xp - RANKS[i].min) / (next.min - RANKS[i].min)) * 100) : 100;
  return { current: RANKS[i], index: i, next, pct };
}

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function streakFrom(days: string[]) {
  const set = new Set(days);
  const d = new Date();
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
