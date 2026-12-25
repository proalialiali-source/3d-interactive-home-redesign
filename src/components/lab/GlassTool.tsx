import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { CodeBlock } from "../ui/CodeBlock";

const DEFAULTS = { blur: 14, alpha: 0.12, border: 0.25, angle: 135, stops: ["#06B6D4", "#3B82F6", "#10B981"], pos: [0, 55, 100] };

function Slider({ label, value, min, max, step = 1, unit = "", onChange }: { label: string; value: number; min: number; max: number; step?: number; unit?: string; onChange: (v: number) => void }) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm">
        {label}
        <bdi dir="ltr" className="font-mono text-xs text-cyan-300">
          {value}
          {unit}
        </bdi>
      </span>
      <input type="range" dir="ltr" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="range mt-1 w-full" />
    </label>
  );
}

export default function GlassTool() {
  const [s, setS] = useState(DEFAULTS);
  const set = (p: Partial<typeof DEFAULTS>) => setS((v) => ({ ...v, ...p }));
  const gradient = `linear-gradient(${s.angle}deg, ${s.stops.map((c, i) => `${c} ${s.pos[i]}%`).join(", ")})`;
  const css = `.backdrop {
  background: ${gradient};
}

.glass {
  background: rgba(255, 255, 255, ${s.alpha});
  backdrop-filter: blur(${s.blur}px);
  -webkit-backdrop-filter: blur(${s.blur}px);
  border: 1px solid rgba(255, 255, 255, ${s.border});
  border-radius: 20px;
  box-shadow: 0 8px 32px rgba(2, 6, 23, 0.25);
}`;
  const tw = `<div class="bg-[${gradient.replace(/, /g, ",").replace(/ /g, "_")}]">
  <div class="rounded-[20px] border border-white/[${s.border}] bg-white/[${s.alpha}] backdrop-blur-[${s.blur}px] shadow-[0_8px_32px_rgba(2,6,23,0.25)]">
  </div>
</div>`;

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div className="space-y-4">
        <Slider label="التمويه Blur" value={s.blur} min={0} max={40} unit="px" onChange={(blur) => set({ blur })} />
        <Slider label="شفافية الخلفية" value={s.alpha} min={0} max={0.6} step={0.01} onChange={(alpha) => set({ alpha })} />
        <Slider label="شفافية الحدود" value={s.border} min={0} max={1} step={0.01} onChange={(border) => set({ border })} />
        <Slider label="زاوية التدرج" value={s.angle} min={0} max={360} unit="deg" onChange={(angle) => set({ angle })} />
        {s.stops.map((c, i) => (
          <div key={i} className="flex items-end gap-3">
            <input type="color" value={c} aria-label={`لون التدرج ${i + 1}`} onChange={(e) => set({ stops: s.stops.map((x, j) => (j === i ? e.target.value.toUpperCase() : x)) })} className="swatch" />
            <div className="flex-1">
              <Slider label={`موضع اللون ${i + 1}`} value={s.pos[i]} min={0} max={100} unit="%" onChange={(v) => set({ pos: s.pos.map((x, j) => (j === i ? v : x)) })} />
            </div>
          </div>
        ))}
        <button className="btn-ghost w-full justify-center" onClick={() => setS(DEFAULTS)}>
          <RotateCcw size={15} strokeWidth={1.75} /> القيم الافتراضية
        </button>
      </div>
      <div className="min-w-0 space-y-4">
        <div className="relative flex h-72 items-center justify-center overflow-hidden rounded-2xl" style={{ background: gradient }}>
          <span className="float-a absolute right-[14%] top-8 h-24 w-24 rounded-full bg-white/80" />
          <span className="float-b absolute bottom-6 left-[16%] h-32 w-32 rounded-3xl bg-[#03060E]/70" />
          <div
            className="relative w-[min(80%,320px)] p-6"
            style={{ background: `rgba(255,255,255,${s.alpha})`, backdropFilter: `blur(${s.blur}px)`, WebkitBackdropFilter: `blur(${s.blur}px)`, border: `1px solid rgba(255,255,255,${s.border})`, borderRadius: 20, boxShadow: "0 8px 32px rgba(2,6,23,0.25)" }}
          >
            <p className="font-display text-lg font-black drop-shadow">بطاقة زجاجية عائمة</p>
            <p className="mt-1 text-sm text-white drop-shadow">هذه المعاينة تتغير مع كل حركة للمؤشرات.</p>
          </div>
        </div>
        <CodeBlock code={css} lang="css" title="glass.css" className="max-h-72" />
        <CodeBlock code={tw} lang="html" title="tailwind.html" />
      </div>
    </div>
  );
}
