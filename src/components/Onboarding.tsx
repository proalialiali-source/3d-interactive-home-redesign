import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import type { Goal, Level } from "../types";
import { useStore, DEFAULT_DATA } from "../lib/store";
import { TrackArt, BrandMark } from "./ui/Emblems";

const GOALS: { id: Goal; title: string; hint: string }[] = [
  { id: "web", title: "تطوير الويب \u2067(\u2066Frontend & Full-Stack\u2069)\u2069", hint: "HTML & CSS ثم JavaScript ثم React.js" },
  { id: "python", title: "بايثون والذكاء الاصطناعي والبيانات", hint: "Python و SQL & Databases" },
  { id: "mobile", title: "تطوير تطبيقات الموبايل", hint: "Flutter لأندرويد وiOS" },
  { id: "cs", title: "أساسيات علوم الحاسب وحل المشكلات", hint: "C++ و Java و Git & GitHub" },
  { id: "all", title: "استكشف المنظومة بالكامل", hint: "كل المسارات بنفس الأولوية" },
];

const LEVELS: { id: Level; title: string }[] = [
  { id: "beginner", title: "مبتدئ من الصفر" },
  { id: "basics", title: "أعرف أساسيات" },
  { id: "builder", title: "أبني مشاريع" },
];

export default function Onboarding({ onClose }: { onClose: () => void }) {
  const { data, update } = useStore();
  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState<Goal>(data.goal);
  const [name, setName] = useState(data.name === DEFAULT_DATA.name ? "" : data.name);
  const [level, setLevel] = useState<Level>(data.level);

  const save = () => {
    update(() => ({ goal, level, name: name.trim() || DEFAULT_DATA.name, onboarded: true }));
    onClose();
  };
  const dismiss = () => {
    update(() => ({ onboarded: true }));
    onClose();
  };

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  return (
    <div className="anim-fade fixed inset-0 z-[75] flex items-center justify-center bg-[#02040A]/85 p-3 backdrop-blur-md">
      <div role="dialog" aria-modal="true" aria-label="إعداد مسارك" className="anim-rise glass-strong flex max-h-[94vh] w-full max-w-3xl flex-col rounded-3xl">
        <div className="flex items-center justify-between border-b border-sky-400/15 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BrandMark size={30} />
            <span className="font-mono text-xs text-cyan-300">
              <span dir="ltr">STEP 0{step} / 02</span>
            </span>
          </div>
          <button onClick={dismiss} className="btn-icon" aria-label="تخطي الإعداد">
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>

        <div className="scroll-thin overflow-y-auto p-5 sm:p-7">
          {step === 1 ? (
            <>
              <h2 className="font-display text-xl font-black sm:text-2xl">إيه المجال البرمجي اللي حابب تبدأ بيه؟</h2>
              <p className="mt-1 text-sm text-slate-400">نرتّب لك الصفحة الرئيسية، وكل المسارات تظل متاحة، وتقدر تغيّر اختيارك في أي وقت.</p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2" role="radiogroup">
                {GOALS.map((g) => (
                  <button
                    key={g.id}
                    role="radio"
                    aria-checked={goal === g.id}
                    onClick={() => setGoal(g.id)}
                    className={`flex items-center gap-3 rounded-2xl border p-3 text-right transition ${g.id === "all" ? "sm:col-span-2" : ""} ${goal === g.id ? "border-cyan-400 bg-cyan-400/10 shadow-[0_0_30px_-8px_#22d3ee80]" : "border-sky-400/15 bg-white/[0.02] hover:border-sky-400/40"}`}
                  >
                    <TrackArt goal={g.id} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-sm font-bold sm:text-base">{g.title}</span>
                      <span className="block text-xs text-slate-400">{g.hint}</span>
                    </span>
                    <Check size={18} strokeWidth={1.75} className={`shrink-0 text-cyan-300 ${goal === g.id ? "" : "invisible"}`} />
                  </button>
                ))}
              </div>
            </>
          ) : (
            <form
              id="ob-form"
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <h2 className="font-display text-xl font-black sm:text-2xl">عرّفنا بنفسك</h2>
              <p className="mt-1 text-sm text-slate-400">يظهر اسمك في التحية وعلى شهادات الإتمام، ويُحفظ على جهازك فقط.</p>
              <label className="mt-5 block text-sm font-semibold" htmlFor="ob-name">
                اسمك
              </label>
              <input id="ob-name" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder={DEFAULT_DATA.name} className="field mt-2 w-full text-base" autoFocus />
              <p className="mt-5 text-sm font-semibold">مستواك الحالي</p>
              <div className="mt-2 grid gap-3 sm:grid-cols-3" role="radiogroup">
                {LEVELS.map((l, i) => (
                  <button
                    type="button"
                    key={l.id}
                    role="radio"
                    aria-checked={level === l.id}
                    onClick={() => setLevel(l.id)}
                    className={`flex flex-col items-center gap-3 rounded-2xl border p-4 transition ${level === l.id ? "border-cyan-400 bg-cyan-400/10" : "border-sky-400/15 hover:border-sky-400/40"}`}
                  >
                    <svg viewBox="0 0 80 50" className="h-12 w-20" aria-hidden="true">
                      {[0, 1, 2].map((b) => (
                        <g key={b}>
                          <rect x={14 + b * 20} y={32 - b * 12} width="14" height={14 + b * 12} rx="3" fill={b <= i ? "#22D3EE" : "#0B1224"} fillOpacity={b <= i ? 0.75 : 1} stroke="#38BDF8" strokeOpacity=".5" />
                          <path d={`M${14 + b * 20} ${32 - b * 12}l4-4h14l-4 4Z`} fill="#3B82F6" fillOpacity={b <= i ? 0.8 : 0.2} />
                        </g>
                      ))}
                    </svg>
                    <span className="font-display text-sm font-bold">{l.title}</span>
                  </button>
                ))}
              </div>
            </form>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-sky-400/15 px-5 py-4">
          {step === 2 ? (
            <button className="btn-ghost" onClick={() => setStep(1)}>
              <ArrowRight size={16} strokeWidth={1.75} /> رجوع
            </button>
          ) : (
            <button className="text-sm text-slate-400 hover:text-slate-100" onClick={dismiss}>
              لاحقاً
            </button>
          )}
          {step === 1 ? (
            <button key="next" type="button" className="btn-primary" onClick={() => setStep(2)}>
              التالي <ArrowLeft size={17} strokeWidth={1.75} />
            </button>
          ) : (
            <button key="save" type="submit" form="ob-form" className="btn-primary">
              ادخل لوحتي <ArrowLeft size={17} strokeWidth={1.75} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
