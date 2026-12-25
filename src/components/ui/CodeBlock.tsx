import { useMemo } from "react";
import { Copy } from "lucide-react";
import type { CodeLang } from "../../types";
import { highlight } from "../../lib/highlight";
import { useStore } from "../../lib/store";

export function CodeBlock({ code, lang, title, className = "" }: { code: string; lang: CodeLang; title: string; className?: string }) {
  const { copy } = useStore();
  const nodes = useMemo(() => highlight(code, lang), [code, lang]);
  return (
    <div dir="ltr" className={`flex min-w-0 flex-col overflow-hidden rounded-xl border border-sky-400/15 bg-[#040812] ${className}`}>
      <div className="flex items-center justify-between border-b border-sky-400/10 px-3 py-1.5">
        <span className="font-mono text-xs text-slate-400">{title}</span>
        <button onClick={() => copy(code, "تم نسخ الكود")} className="flex items-center gap-1.5 rounded-md px-2 py-1 font-mono text-xs text-cyan-300 hover:bg-cyan-400/10" aria-label="نسخ الكود">
          <Copy size={13} strokeWidth={1.75} /> Copy
        </button>
      </div>
      <pre className="scroll-thin min-h-0 flex-1 overflow-auto p-4 text-left font-mono text-[12.5px] leading-6 text-slate-200">
        <code>{nodes}</code>
      </pre>
    </div>
  );
}
