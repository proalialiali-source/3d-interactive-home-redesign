import { useMemo, useState, type ReactNode } from "react";
import { AlertTriangle, Copy } from "lucide-react";
import { useStore } from "../../lib/store";

const PRESETS = [
  { name: "البريد الإلكتروني", pattern: "[\\w.+-]+@[\\w-]+(?:\\.[\\w-]+)+", flags: "gi", text: "راسلنا على support@example.com أو sara.ali@uni.edu.eg\nوهذا ليس بريداً: hello@world" },
  { name: "رقم موبايل مصري", pattern: "(?<!\\d)(?:\\+20|0020|0)1[0125]\\d{8}(?!\\d)", flags: "g", text: "01012345678\n+201123456789\n00201556667777\n01312345678 (بادئة غير صحيحة)" },
  { name: "الروابط", pattern: "https?:\\/\\/[^\\s<>\"']+", flags: "gi", text: "التوثيق: https://developer.mozilla.org/ar/\nوالمستودع http://example.com/repo?tab=code" },
  { name: "النصوص العربية", pattern: "[\\u0621-\\u0652]+(?:[ \\t]+[\\u0621-\\u0652]+)*", flags: "g", text: "Hello مرحباً بكم في عالم البرمجة 2026\nconst name = 'نواة';" },
];

const MAX = 20000;

export default function RegexTool() {
  const { copy } = useStore();
  const [pattern, setPattern] = useState(PRESETS[0].pattern);
  const [flags, setFlags] = useState(PRESETS[0].flags);
  const [text, setText] = useState(PRESETS[0].text);

  const result = useMemo(() => {
    if (!pattern) return { matches: [] as RegExpMatchArray[], error: "" };
    try {
      const re = new RegExp(pattern, flags);
      let matches: RegExpMatchArray[];
      if (flags.includes("g")) matches = Array.from(text.matchAll(re)).slice(0, 1000);
      else {
        const m = re.exec(text);
        matches = m ? [m] : [];
      }
      return { matches, error: "" };
    } catch (e) {
      return { matches: [] as RegExpMatchArray[], error: (e as Error).message };
    }
  }, [pattern, flags, text]);

  const highlighted: ReactNode[] = [];
  let last = 0;
  result.matches.forEach((m, i) => {
    const at = m.index ?? 0;
    if (!m[0]) return;
    highlighted.push(text.slice(last, at));
    highlighted.push(
      <mark key={i} className="rounded-sm bg-cyan-400/30 text-cyan-50 ring-1 ring-cyan-400/60">
        {m[0]}
      </mark>,
    );
    last = at + m[0].length;
  });
  highlighted.push(text.slice(last));

  const toggle = (f: string) => setFlags((v) => (v.includes(f) ? v.replace(f, "") : v + f));

  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            className={`chip ${pattern === p.pattern ? "chip-on" : ""}`}
            onClick={() => {
              setPattern(p.pattern);
              setFlags(p.flags);
              setText(p.text);
            }}
          >
            {p.name}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3 md:flex-row">
        <div dir="ltr" className="field flex min-w-0 flex-1 items-center gap-1 font-mono">
          <span className="text-slate-500">/</span>
          <input value={pattern} onChange={(e) => setPattern(e.target.value)} spellCheck={false} aria-label="النمط" className="min-w-0 flex-1 bg-transparent text-cyan-200 outline-none" placeholder="pattern" />
          <span className="text-slate-500">/{flags}</span>
          <button onClick={() => copy(`/${pattern}/${flags}`)} className="btn-icon !h-7 !w-7" aria-label="نسخ التعبير">
            <Copy size={14} strokeWidth={1.75} />
          </button>
        </div>
        <div className="flex gap-2" dir="ltr">
          {["g", "i", "m"].map((f) => (
            <button key={f} onClick={() => toggle(f)} aria-pressed={flags.includes(f)} className={`chip w-11 justify-center font-mono ${flags.includes(f) ? "chip-on" : ""}`} title={{ g: "كل المطابقات", i: "تجاهل حالة الأحرف", m: "متعدد الأسطر" }[f]}>
              {f}
            </button>
          ))}
        </div>
      </div>
      {result.error && (
        <p className="mt-3 flex items-center gap-2 rounded-xl border border-rose-400/35 bg-rose-500/10 p-3 text-sm text-rose-200">
          <AlertTriangle size={16} strokeWidth={1.75} className="shrink-0" />
          نمط غير صالح: <bdi dir="ltr" className="font-mono text-xs">{result.error}</bdi>
        </p>
      )}
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <label className="block min-w-0">
          <span className="mb-1 block text-xs text-slate-400">نص الاختبار</span>
          <textarea dir="auto" value={text} maxLength={MAX} onChange={(e) => setText(e.target.value)} className="field h-56 w-full resize-y font-mono text-[13px] leading-7" />
        </label>
        <div className="min-w-0">
          <p className="mb-1 flex justify-between text-xs text-slate-400">
            المطابقات
            <span className="font-bold text-cyan-300">عدد المطابقات: {result.matches.length}</span>
          </p>
          <div dir="auto" className="field scroll-thin h-56 overflow-auto whitespace-pre-wrap break-words font-mono text-[13px] leading-7">
            {highlighted}
          </div>
        </div>
      </div>
      {result.matches.length > 0 && (
        <ol className="scroll-thin mt-3 flex max-h-32 flex-wrap gap-2 overflow-y-auto">
          {result.matches.slice(0, 60).map((m, i) => (
            <li key={i} className="rounded-lg border border-sky-400/20 px-2 py-1 font-mono text-xs">
              <span className="text-slate-500">{i + 1}. </span>
              <bdi>{m[0] || "(فارغ)"}</bdi>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
