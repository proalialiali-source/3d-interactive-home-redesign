import { useEffect, useState } from "react";
import { Activity, BookOpen, Clock, Cpu, Flame, Wifi, WifiOff, Wrench, Zap } from "lucide-react";
import { ALL_LESSONS, TRACKS } from "../data/courses";
import { TOOLS } from "../data/tools";
import { useStore } from "../lib/store";
import { computeXP, streakFrom, trackSeconds } from "../lib/progress";

const TOTAL_HOURS = Math.round(TRACKS.reduce((s, t) => s + trackSeconds(t), 0) / 3600);

export default function Ticker() {
  const { data } = useStore();
  const [now, setNow] = useState(new Date());
  const [online, setOnline] = useState(navigator.onLine);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    const sync = () => setOnline(navigator.onLine);
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      clearInterval(id);
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  const { xp, lessons } = computeXP(data);
  const items = [
    { icon: Cpu, text: `${TRACKS.length} مسارات برمجية` },
    { icon: BookOpen, text: `${ALL_LESSONS.length} كورساً عربياً، نحو ${TOTAL_HOURS} ساعة` },
    { icon: Activity, text: `أنهيت ${lessons} من ${ALL_LESSONS.length}` },
    { icon: Zap, text: `\u2066${xp} XP\u2069` },
    { icon: Flame, text: `سلسلة الأيام: ${streakFrom(data.activity)}` },
    { icon: Wrench, text: `${TOOLS.length} أداة تطوير، ${data.savedTools.length} في صندوقك` },
  ];

  return (
    <footer className="fixed inset-x-0 bottom-16 z-30 flex h-8 w-full items-center border-t border-sky-400/15 bg-[#040914]/95 text-xs text-slate-400 lg:bottom-0" dir="ltr">
      <div className="z-10 flex h-full shrink-0 items-center gap-1.5 border-r border-sky-400/15 bg-[#040914] px-3 font-mono">
        {online ? <Wifi size={13} strokeWidth={1.75} className="text-emerald-400" /> : <WifiOff size={13} strokeWidth={1.75} className="text-rose-400" />}
        <span className={online ? "text-emerald-300" : "text-rose-300"}>{online ? "ONLINE" : "OFFLINE"}</span>
      </div>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="ticker-track flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 gap-10 px-5" aria-hidden={copy === 1}>
              {[...items, ...items].map((it, i) => (
                <span key={i} dir="rtl" className="flex items-center gap-1.5 whitespace-nowrap">
                  <it.icon size={13} strokeWidth={1.75} className="text-cyan-400" />
                  {it.text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="z-10 flex h-full shrink-0 items-center gap-1.5 border-l border-sky-400/15 bg-[#040914] px-3 font-mono tabular-nums">
        <Clock size={13} strokeWidth={1.75} />
        {now.toLocaleTimeString("en-GB")}
      </div>
    </footer>
  );
}
