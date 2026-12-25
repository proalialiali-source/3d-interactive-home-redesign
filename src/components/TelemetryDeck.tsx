import { ArrowLeft, FlaskConical, Flame, Target, Wrench, Zap } from "lucide-react";
import { ALL_LESSONS } from "../data/courses";
import { TOOLS } from "../data/tools";
import { useStore } from "../lib/store";
import { computeXP, dayKey, parseDuration, rankFor, RANKS, streakFrom } from "../lib/progress";

function Reactor({ mastery, rank }: { mastery: number; rank: string }) {
  const ticks = Array.from({ length: 60 }, (_, i) => i);
  return (
    <div className="reactor" role="img" aria-label={`الإتقان العام ${mastery}%، الرتبة ${rank}`}>
      <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="reactor-arc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#67e8f9" />
            <stop offset="1" stopColor="#3b82f6" />
          </linearGradient>
          <radialGradient id="reactor-core">
            <stop offset="0" stopColor="#22d3ee" stopOpacity=".3" />
            <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
          </radialGradient>
        </defs>
        {ticks.map((i) => (
          <line key={i} x1="120" y1="6" x2="120" y2={i % 5 ? 11 : 16} stroke={(i / 60) * 100 < mastery ? "#67e8f9" : "#334155"} strokeWidth="1.5" transform={`rotate(${i * 6} 120 120)`} />
        ))}
        <circle className="spin-slow" cx="120" cy="120" r="96" fill="none" stroke="#38bdf8" strokeOpacity=".35" strokeDasharray="2 7 40 7" />
        <circle cx="120" cy="120" r="84" fill="none" stroke="#0f1d38" strokeWidth="13" />
        <circle
          cx="120"
          cy="120"
          r="84"
          fill="none"
          stroke="url(#reactor-arc)"
          strokeWidth="13"
          pathLength={100}
          strokeDasharray={`${Math.max(mastery, 0.6)} 100`}
          transform="rotate(-90 120 120)"
          style={{ filter: "drop-shadow(0 0 7px #22d3ee)", transition: "stroke-dasharray 1s" }}
        />
        <circle className="spin-rev" cx="120" cy="120" r="70" fill="none" stroke="#3b82f6" strokeOpacity=".55" strokeWidth="2" strokeDasharray="44 22 8 22" />
        <circle className="reactor-pulse" cx="120" cy="120" r="64" fill="url(#reactor-core)" />
      </svg>
      <div className="relative text-center">
        <p dir="ltr" className="font-mono text-4xl font-bold text-slate-50">
          {mastery}
          <span className="text-lg text-cyan-300">%</span>
        </p>
        <p className="text-[11px] text-slate-400">الإتقان العام</p>
        <p className="mt-1 font-display text-sm font-black text-cyan-200">{rank}</p>
      </div>
    </div>
  );
}

export default function TelemetryDeck() {
  const { data, update, go } = useStore();
  const { xp, lessons, tracks } = computeXP(data);
  const rank = rankFor(xp);
  const streak = streakFrom(data.activity);
  const today = dayKey();
  const minutes = Math.round(
    ALL_LESSONS.filter(({ lesson }) => data.completed[lesson.videoId] === today).reduce((s, { lesson }) => s + parseDuration(lesson.duration), 0) / 60,
  );
  const mastery = Math.round((lessons / ALL_LESSONS.length) * 100);
  const goalPct = Math.min(100, Math.round((minutes / data.dailyGoal) * 100));

  const jumps = [
    { icon: FlaskConical, title: "مختبر المبرمج الحي", sub: "6 أدوات تعمل داخل المتصفح", run: () => go({ view: "lab" }) },
    { icon: Wrench, title: "برامج التطوير", sub: `${TOOLS.length} برنامج وأداة`, run: () => go({ view: "tools" }) },
  ];

  return (
    <section className="deck" aria-labelledby="deck-h">
      <div className="deck-inner">
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-300/10 px-5 py-3 sm:px-7">
          <h2 id="deck-h" className="flex items-center gap-2.5 font-display text-lg font-black">
            <span className="mod-led" style={{ ["--accent" as string]: "#34d399" }} />
            وحدة حالة النواة
          </h2>
          <p className="text-xs text-slate-400">50 نقطة خبرة لكل درس، و250 إضافية لكل مسار تنهيه</p>
        </header>

        <div className="grid lg:grid-cols-[1fr_auto_1fr] lg:items-stretch">
          {/* daily goal + streak */}
          <div className="order-2 flex flex-col justify-center gap-6 border-t border-sky-300/10 p-5 sm:p-7 lg:order-1 lg:border-t-0">
            <div>
              <div className="flex items-center justify-between">
                <p className="stat-label">
                  <Target size={15} strokeWidth={1.75} className="text-emerald-400" /> هدف الدراسة اليومي
                </p>
                <span className="text-xs text-slate-400">{minutes >= data.dailyGoal ? "حققت هدف اليوم" : `${minutes} / ${data.dailyGoal} دقيقة`}</span>
              </div>
              <div className="hw-switch mt-3" role="radiogroup" aria-label="هدف الدراسة اليومي">
                {([20, 45, 90] as const).map((g) => (
                  <button key={g} role="radio" aria-checked={data.dailyGoal === g} onClick={() => update(() => ({ dailyGoal: g }))}>
                    {g} د
                  </button>
                ))}
              </div>
              <div className="seg-bar mt-3" style={{ ["--accent" as string]: "#10b981" }} role="progressbar" aria-label="تقدم هدف اليوم" aria-valuenow={goalPct} aria-valuemin={0} aria-valuemax={100}>
                {Array.from({ length: 24 }, (_, k) => (
                  <span key={k} className={k < Math.round((goalPct / 100) * 24) ? "on" : ""} />
                ))}
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <p className="stat-label">
                  <Flame size={15} strokeWidth={1.75} className="text-amber-300" /> سلسلة الأيام
                </p>
                <span className="font-mono text-2xl font-bold">{streak}</span>
              </div>
              <div className="mt-2 flex gap-2" aria-hidden="true">
                {Array.from({ length: 7 }, (_, i) => {
                  const d = new Date();
                  d.setDate(d.getDate() - (6 - i));
                  return <span key={i} className={`streak-cell ${data.activity.includes(dayKey(d)) ? "on" : ""}`} />;
                })}
              </div>
              <p className="mt-2 text-xs text-slate-400">{streak ? "أيام متتالية أكملت فيها درساً" : "أكمل درساً اليوم لتبدأ سلسلتك"}</p>
            </div>
          </div>

          {/* reactor */}
          <div className="deck-core order-1 flex flex-col items-center justify-center gap-4 p-5 sm:px-10 sm:py-7 lg:order-2">
            <Reactor mastery={mastery} rank={rank.current.name} />
            <ol className="flex w-full max-w-[260px] gap-1.5" aria-label="سلم الرتب">
              {RANKS.map((r, i) => (
                <li key={r.name} title={r.name} className={`h-1.5 flex-1 rounded-sm ${i <= rank.index ? "bg-cyan-300 shadow-[0_0_8px_#22d3ee]" : "bg-slate-700/60"}`}>
                  <span className="sr-only">{r.name}</span>
                </li>
              ))}
            </ol>
            <p className="flex items-center gap-1.5 text-xs text-slate-400">
              <Zap size={13} strokeWidth={1.75} className="text-cyan-300" />
              <bdi dir="ltr" className="font-mono font-bold text-cyan-300">
                {xp} XP
              </bdi>
              {rank.next ? `· باقي ${rank.next.min - xp} إلى ${rank.next.name}` : "· أعلى رتبة"}
            </p>
            <p className="-mt-2 text-[11px] text-slate-500">
              دروس مكتملة: {lessons} من {ALL_LESSONS.length} · مسارات منتهية: {tracks}
            </p>
          </div>

          {/* quick jumps */}
          <div className="order-3 flex flex-col justify-center gap-4 border-t border-sky-300/10 p-5 sm:p-7 lg:border-t-0">
            {jumps.map((j) => (
              <button key={j.title} onClick={j.run} className="jump-key group">
                <span className="jump-icon">
                  <j.icon size={22} strokeWidth={1.6} />
                </span>
                <span className="min-w-0 flex-1 text-right">
                  <span className="block font-display font-black">{j.title}</span>
                  <span className="block text-xs text-slate-400">{j.sub}</span>
                </span>
                <ArrowLeft size={18} strokeWidth={2} className="text-slate-500 transition group-hover:-translate-x-1 group-hover:text-cyan-300" />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
