import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, SkipForward } from "lucide-react";
import { createIntroScene, type FrameInfo, type IntroController } from "../lib/introScene";
import { BrandMark } from "./ui/Emblems";

const ACTS = [
  { tag: "01 // شرارة المنطق", title: "كل سطر كود... يبني عالماً", sub: "لغات البرمجة، برامج التطوير، كورسات عملية، ومختبر أدوات حي في منصة واحدة." },
  { tag: "02 // تفكيك المنظومة", title: "افهم البرمجة من الجذور", sub: "خمس طبقات تتكامل معاً، من لغة البرمجة الأولى حتى خارطة الطريق." },
  { tag: "03 // هندسة المطور", title: "منظومة متكاملة من أول سطر لحد الإطلاق", sub: "" },
  { tag: "04 // ابدأ البناء", title: "نواتك البرمجية جاهزة", sub: "اختر مسارك وابدأ أول درس الآن." },
];

const CALLOUTS = [
  "01 // لغات البرمجة والمسارات",
  "02 // دليل برامج وأدوات التطوير",
  "03 // كورسات عربية عملية مدمجة",
  "04 // مختبر أدوات المبرمج الحية",
  "05 // خرائط الطريق والشهادات",
];

export default function Intro3D({ onDone }: { onDone: () => void }) {
  const mount = useRef<HTMLDivElement>(null);
  const controller = useRef<IntroController | null>(null);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const lines = useRef<(SVGPolylineElement | null)[]>([]);
  const dots = useRef<(SVGCircleElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const [act, setAct] = useState(0);
  const [diving, setDiving] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const done = useRef(false);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  const finish = useCallback(() => {
    if (done.current) return;
    done.current = true;
    setLeaving(true);
    setTimeout(() => doneRef.current(), 650);
  }, []);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    let lastAct = -1;

    const onFrame = (f: FrameInfo) => {
      if (f.act !== lastAct) {
        lastAct = f.act;
        setAct(f.act);
      }
      const h = el.clientHeight;
      const w = el.clientWidth;
      const top = w < 640 ? h * 0.31 : Math.max(150, h * 0.27);
      const bottom = w < 640 ? h * 0.76 : h - Math.max(110, h * 0.13);
      CALLOUTS.forEach((_, i) => {
        const label = labels.current[i];
        const line = lines.current[i];
        const dot = dots.current[i];
        if (!label || !line || !dot) return;
        const alpha = f.callouts[i];
        const y = top + ((bottom - top) / 4) * i;
        const x = w < 640 ? 10 : Math.max(24, w * 0.07);
        label.style.opacity = String(alpha);
        label.style.transform = `translate(${x - (1 - alpha) * 24}px, ${y}px) translateY(-50%)`;
        const start = x + label.offsetWidth + 2;
        const a = f.anchors[i];
        const elbow = Math.max(start + 8, start + (a.x - start) * 0.4);
        const endX = start + (a.x - start) * alpha;
        line.setAttribute("points", `${start},${y} ${Math.min(elbow, endX)},${y} ${endX},${y + (a.y - y) * alpha}`);
        line.style.opacity = String(alpha);
        dot.setAttribute("cx", String(a.x));
        dot.setAttribute("cy", String(a.y));
        dot.style.opacity = String(alpha > 0.9 ? 1 : 0);
      });
      if (f.dive > 0.55 && root.current) root.current.style.opacity = String(Math.max(0, 1 - (f.dive - 0.55) / 0.45));
    };

    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      controller.current = createIntroScene(el, onFrame, () => doneRef.current(), reduced ? 12.5 : 0);
    } catch {
      setFailed(true);
    }
    return () => {
      controller.current?.dispose();
      controller.current = null;
    };
  }, []);

  useEffect(() => {
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && finish();
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener("keydown", key);
    };
  }, [finish]);

  const enter = () => {
    if (controller.current) {
      setDiving(true);
      controller.current.dive();
    } else finish();
  };

  const shown = failed ? 3 : act;
  const current = ACTS[shown];

  return (
    <div ref={root} className={`fixed inset-0 z-[80] overflow-hidden bg-[#03060E] ${leaving ? "pointer-events-none opacity-0 transition-opacity duration-700" : ""}`} role="dialog" aria-label="التتر الافتتاحي لمنظومة نواة">
      <div ref={mount} className="absolute inset-0" />

      <div className={`transition-opacity duration-500 ${diving ? "pointer-events-none opacity-0" : ""}`}>
        <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
          {CALLOUTS.map((c, i) => (
            <g key={c}>
              <polyline ref={(n) => { lines.current[i] = n; }} fill="none" stroke="#22D3EE" strokeWidth="1" style={{ opacity: 0 }} />
              <circle ref={(n) => { dots.current[i] = n; }} r="3.5" fill="#22D3EE" style={{ opacity: 0, filter: "drop-shadow(0 0 6px #22D3EE)" }} />
            </g>
          ))}
        </svg>
        {CALLOUTS.map((c, i) => (
          <div key={c} ref={(n) => { labels.current[i] = n; }} className="glass-strong pointer-events-none absolute left-0 top-0 max-w-[136px] rounded-lg px-2.5 py-1.5 text-[11px] font-bold leading-5 text-slate-50 sm:max-w-none sm:px-4 sm:py-2 sm:text-sm" style={{ opacity: 0 }}>
            <span className="font-mono text-cyan-300">{c.slice(0, 2)}</span>{c.slice(2)}
          </div>
        ))}

        {/* headline with scrim */}
        <div
          className={`pointer-events-none absolute inset-x-0 flex px-5 sm:px-10 lg:px-16 ${
            shown === 2
              ? "top-0 justify-center bg-gradient-to-b from-[#03060E] via-[#03060E]/70 to-transparent pb-12 pt-16 text-center sm:pt-12"
              : shown === 3
                ? "bottom-0 justify-center bg-gradient-to-t from-[#03060E] via-[#03060E]/80 to-transparent pb-24 pt-20 text-center"
                : "bottom-0 justify-start bg-gradient-to-t from-[#03060E] via-[#03060E]/75 to-transparent pb-28 pt-24"
          }`}
        >
          <div key={shown} className="anim-rise max-w-3xl">
            <p className="text-xs font-semibold text-cyan-300 sm:text-sm">
              {shown === 0 ? (
                <span dir="ltr" className="font-mono tracking-widest">NAWAH DEV OS // 01</span>
              ) : (
                <>
                  <span className="font-mono">{current.tag.slice(0, 2)}</span>{current.tag.slice(2)}
                </>
              )}
            </p>
            <h1 className={`mt-2 font-display font-black leading-[1.35] text-slate-50 ${shown === 2 ? "text-xl sm:text-3xl" : "text-3xl sm:text-5xl"}`}>{current.title}</h1>
            {current.sub && <p className="mt-2 text-sm text-slate-300 sm:text-lg">{current.sub}</p>}
            {shown === 3 && (
              <button onClick={enter} className="btn-primary pointer-events-auto mt-6 px-9 py-3.5 text-base sm:text-lg" autoFocus>
                ادخل منظومة نَواة
                <ArrowLeft size={20} strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>

        <div className="absolute right-4 top-4 flex items-center gap-2 sm:right-6">
          <BrandMark size={30} />
          <span className="hidden font-display text-sm font-bold text-slate-100 sm:inline">نَـواة</span>
        </div>
        <button onClick={finish} className="btn-ghost absolute left-4 top-4 sm:left-6">
          <SkipForward size={15} strokeWidth={1.75} />
          تخطي التتر
        </button>

        <div className="absolute inset-x-0 bottom-5 flex justify-center gap-2" dir="ltr">
          {ACTS.map((a, i) => (
            <button
              key={a.tag}
              onClick={() => controller.current?.seek(i)}
              aria-label={`المشهد ${a.tag}`}
              aria-current={shown === i}
              className={`group flex flex-col items-center gap-1.5 px-2 py-1 font-mono text-xs ${shown === i ? "text-cyan-300" : "text-slate-500 hover:text-slate-200"}`}
            >
              0{i + 1}
              <span className={`h-0.5 w-10 rounded-full transition-colors ${i <= shown ? "bg-cyan-400" : "bg-slate-700 group-hover:bg-slate-500"}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
