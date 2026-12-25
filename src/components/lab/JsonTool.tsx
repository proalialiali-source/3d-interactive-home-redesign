import { useState } from "react";
import { AlertTriangle, CircleCheck, Copy, Eraser, FileJson, Minimize2, WandSparkles } from "lucide-react";
import { findJsonError, type JsonError } from "../../lib/devtools";
import { useStore } from "../../lib/store";

const SAMPLE = `{"platform":"NAWAH","version":1,"tracks":["python","react","flutter"],"student":{"name":"مبرمج","active":true,"xp":150},"mentor":null}`;

export default function JsonTool() {
  const { copy } = useStore();
  const [input, setInput] = useState(SAMPLE);
  const [output, setOutput] = useState("");
  const [indent, setIndent] = useState<2 | 4>(2);
  const [status, setStatus] = useState<{ ok: true; msg: string } | { ok: false; err: JsonError } | null>(null);

  const run = (mode: "format" | "minify" | "check", spaces = indent) => {
    if (!input.trim()) {
      setOutput("");
      setStatus({ ok: false, err: { message: "الحقل فارغ، الصق JSON أولاً", line: 1, column: 1 } });
      return;
    }
    const err = findJsonError(input);
    if (err) {
      setOutput("");
      setStatus({ ok: false, err });
      return;
    }
    const value = JSON.parse(input);
    if (mode === "minify") setOutput(JSON.stringify(value));
    else if (mode === "format") setOutput(JSON.stringify(value, null, spaces));
    setStatus({ ok: true, msg: mode === "minify" ? "تم الضغط، والصيغة صحيحة" : mode === "format" ? "تم التنسيق، والصيغة صحيحة" : "JSON صحيح" });
  };

  const errorLine = status && !status.ok ? input.split("\n")[status.err.line - 1] ?? "" : "";
  const from = status && !status.ok ? Math.max(0, status.err.column - 40) : 0;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <button className="btn-primary" onClick={() => run("format")}>
          <WandSparkles size={16} strokeWidth={1.75} /> تنسيق
        </button>
        <button className="btn-ghost" onClick={() => run("minify")}>
          <Minimize2 size={15} strokeWidth={1.75} /> ضغط
        </button>
        <button className="btn-ghost" onClick={() => run("check")}>
          <CircleCheck size={15} strokeWidth={1.75} /> فحص
        </button>
        <span className="flex gap-1" role="radiogroup" aria-label="مسافات التنسيق">
          {([2, 4] as const).map((n) => (
            <button
              key={n}
              role="radio"
              aria-checked={indent === n}
              onClick={() => {
                setIndent(n);
                if (output) run("format", n);
              }}
              className={`chip ${indent === n ? "chip-on" : ""}`}
            >
              {n} مسافات
            </button>
          ))}
        </span>
        <span className="mr-auto flex gap-2">
          <button className="btn-ghost" onClick={() => { setInput(SAMPLE); setOutput(""); setStatus(null); }}>
            <FileJson size={15} strokeWidth={1.75} /> مثال
          </button>
          <button className="btn-ghost" onClick={() => { setInput(""); setOutput(""); setStatus(null); }}>
            <Eraser size={15} strokeWidth={1.75} /> مسح
          </button>
        </span>
      </div>

      {status && (
        <div role="status" className={`mb-3 flex items-start gap-2 rounded-xl border p-3 text-sm ${status.ok ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-200" : "border-rose-400/35 bg-rose-500/10 text-rose-200"}`}>
          {status.ok ? <CircleCheck size={17} strokeWidth={1.75} className="mt-0.5 shrink-0" /> : <AlertTriangle size={17} strokeWidth={1.75} className="mt-0.5 shrink-0" />}
          {status.ok ? (
            status.msg
          ) : (
            <div className="min-w-0">
              <p>
                خطأ في السطر {status.err.line}، العمود {status.err.column}: {status.err.message}
              </p>
              <pre dir="ltr" className="mt-1 overflow-x-auto font-mono text-xs text-slate-300">
                {errorLine.slice(from, from + 80)}
                {"\n"}
                {" ".repeat(Math.max(0, status.err.column - 1 - from))}^
              </pre>
            </div>
          )}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <label className="block min-w-0">
          <span className="mb-1 block text-xs text-slate-400">المدخلات</span>
          <textarea dir="ltr" spellCheck={false} value={input} onChange={(e) => { setInput(e.target.value); setStatus(null); }} className="field scroll-thin h-[380px] w-full resize-y text-left font-mono text-[13px] leading-6" placeholder='{"key": "value"}' />
        </label>
        <div className="min-w-0">
          <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
            النتيجة
            <button disabled={!output} onClick={() => copy(output)} className="flex items-center gap-1 text-cyan-300 disabled:opacity-40">
              <Copy size={13} strokeWidth={1.75} /> نسخ
            </button>
          </div>
          <pre dir="ltr" className="field scroll-thin h-[380px] overflow-auto text-left font-mono text-[13px] leading-6 text-cyan-100">
            {output || <span className="text-slate-600">// formatted output</span>}
          </pre>
        </div>
      </div>
    </div>
  );
}
