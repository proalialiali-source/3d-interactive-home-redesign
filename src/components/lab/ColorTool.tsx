import { useEffect, useState } from "react";
import { ArrowUpDown, Check, Copy, X } from "lucide-react";
import { contrastRatio, hexToRgb, rgbToHsl } from "../../lib/devtools";
import { useStore } from "../../lib/store";

function ColorInput({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const { copy } = useStore();
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const rgb = hexToRgb(value)!;
  const hsl = rgbToHsl(rgb);
  const formats = [
    ["HEX", value],
    ["RGB", `rgb(${rgb.join(", ")})`],
    ["HSL", `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)`],
  ];

  return (
    <fieldset className="min-w-0 rounded-2xl border border-sky-400/15 p-4">
      <legend className="px-2 text-sm font-bold">{label}</legend>
      <div className="flex items-center gap-3">
        <input type="color" value={value} onChange={(e) => onChange(e.target.value.toUpperCase())} aria-label={label} className="swatch !h-12 !w-14" />
        <input
          dir="ltr"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            const parsed = hexToRgb(e.target.value);
            if (parsed && e.target.value.replace("#", "").length === 6) onChange(`#${e.target.value.replace("#", "").toUpperCase()}`);
          }}
          onBlur={() => {
            const p = hexToRgb(text);
            if (p) onChange(`#${p.map((n) => n.toString(16).padStart(2, "0")).join("").toUpperCase()}`);
            else setText(value);
          }}
          className="field min-w-0 flex-1 text-left font-mono"
          aria-label={`قيمة HEX لـ ${label}`}
        />
      </div>
      <ul className="mt-3 space-y-1" dir="ltr">
        {formats.map(([k, v]) => (
          <li key={k} className="flex items-center gap-2 rounded-lg bg-white/[0.03] px-3 py-1.5 font-mono text-xs">
            <span className="w-8 text-slate-500">{k}</span>
            <span className="min-w-0 flex-1 truncate">{v}</span>
            <button onClick={() => copy(v)} className="text-cyan-300" aria-label={`نسخ ${k}`}>
              <Copy size={13} strokeWidth={1.75} />
            </button>
          </li>
        ))}
      </ul>
    </fieldset>
  );
}

export default function ColorTool() {
  const [fg, setFg] = useState("#F8FAFC");
  const [bg, setBg] = useState("#070D1D");
  const ratio = contrastRatio(hexToRgb(fg)!, hexToRgb(bg)!);
  const checks = [
    ["AA — نص عادي", 4.5],
    ["AAA — نص عادي", 7],
    ["AA — نص كبير", 3],
    ["AAA — نص كبير", 4.5],
    ["AA — عناصر الواجهة", 3],
  ] as const;

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_1fr]">
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <ColorInput label="لون النص" value={fg} onChange={setFg} />
          <ColorInput label="لون الخلفية" value={bg} onChange={setBg} />
        </div>
        <button
          className="btn-ghost"
          onClick={() => {
            setFg(bg);
            setBg(fg);
          }}
        >
          <ArrowUpDown size={15} strokeWidth={1.75} /> تبديل اللونين
        </button>
      </div>
      <div className="space-y-4">
        <div className="rounded-2xl border border-sky-400/20 p-6" style={{ background: bg, color: fg }}>
          <p className="font-display text-2xl font-black">نص كبير للمعاينة</p>
          <p className="mt-2 text-base">هذا نص بحجم عادي لتختبر وضوح القراءة بعينك أيضاً. The quick brown fox.</p>
        </div>
        <div className="flex items-baseline gap-3">
          <span className="text-sm text-slate-400">نسبة التباين (WCAG 2.1)</span>
          <bdi dir="ltr" className="font-mono text-3xl font-bold text-cyan-300">
            {(Math.floor(ratio * 100) / 100).toFixed(2)}:1
          </bdi>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {checks.map(([label, min]) => {
            const pass = ratio >= min;
            return (
              <li key={label} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-sm ${pass ? "border-emerald-400/30 bg-emerald-400/10" : "border-rose-400/30 bg-rose-500/10"}`}>
                {pass ? <Check size={15} strokeWidth={1.75} className="text-emerald-300" /> : <X size={15} strokeWidth={1.75} className="text-rose-300" />}
                <span className="flex-1">{label}</span>
                <span className={`font-mono text-xs font-bold ${pass ? "text-emerald-300" : "text-rose-300"}`}>{pass ? "Pass" : "Fail"}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
