import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, RotateCcw, Terminal } from "lucide-react";
import { useStore } from "../../lib/store";

interface Code {
  html: string;
  css: string;
  js: string;
}

const base = `body {
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #070d1d;
  color: #f8fafc;
  font-family: system-ui, sans-serif;
}`;

const TEMPLATES: { id: string; name: string; code: Code }[] = [
  {
    id: "glass",
    name: "بطاقة زجاجية",
    code: {
      html: `<div class="orb"></div>
<article class="card">
  <h2>بطاقة زجاجية</h2>
  <p>غيّر قيمة blur وشاهد الفرق فوراً.</p>
  <button>اعرف أكثر</button>
</article>`,
      css: `${base}
.orb {
  position: absolute;
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: linear-gradient(135deg, #22d3ee, #3b82f6);
  transform: translate(70px, -60px);
}
.card {
  position: relative;
  width: 260px;
  padding: 28px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(14px);
}
button {
  border: 0;
  border-radius: 10px;
  padding: 10px 18px;
  background: #22d3ee;
  font-weight: 700;
  cursor: pointer;
}`,
      js: `document.querySelector("button").addEventListener("click", () => {
  console.log("تم الضغط على البطاقة");
});`,
    },
  },
  {
    id: "counter",
    name: "عدّاد تفاعلي",
    code: {
      html: `<main>
  <output id="value">0</output>
  <div>
    <button data-step="-1">-1</button>
    <button data-step="0">تصفير</button>
    <button data-step="1">+1</button>
  </div>
</main>`,
      css: `${base}
main { text-align: center; }
output {
  display: block;
  font-size: 96px;
  font-weight: 800;
  color: #22d3ee;
}
button {
  margin: 4px;
  padding: 12px 20px;
  border-radius: 12px;
  border: 1px solid #38bdf855;
  background: #0b1224;
  color: white;
  cursor: pointer;
}`,
      js: `const output = document.getElementById("value");
let count = 0;

document.querySelectorAll("button").forEach((btn) => {
  btn.addEventListener("click", () => {
    const step = Number(btn.dataset.step);
    count = step === 0 ? 0 : count + step;
    output.textContent = count;
    console.log("count =", count);
  });
});`,
    },
  },
  {
    id: "neon",
    name: "زر نيون",
    code: {
      html: `<button class="neon">أطلق المشروع</button>`,
      css: `${base}
.neon {
  padding: 18px 42px;
  font-size: 22px;
  font-weight: 800;
  color: #67e8f9;
  background: transparent;
  border: 2px solid #22d3ee;
  border-radius: 14px;
  box-shadow: 0 0 12px #22d3ee, inset 0 0 12px #22d3ee55;
  cursor: pointer;
  transition: 0.25s;
}
.neon:hover {
  background: #22d3ee;
  color: #03060e;
  box-shadow: 0 0 40px #22d3ee;
}`,
      js: `const button = document.querySelector(".neon");

button.addEventListener("click", () => {
  button.textContent = "تم الإطلاق";
});`,
    },
  },
];

const TABS: [keyof Code, string][] = [
  ["html", "HTML"],
  ["css", "CSS"],
  ["js", "JavaScript"],
];

const KEY = "nawah:sandbox";

function initial(): Code {
  try {
    const s = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (s && typeof s.html === "string" && typeof s.css === "string" && typeof s.js === "string") return s;
  } catch {
    /* fall back to the first template */
  }
  return TEMPLATES[0].code;
}

export default function Sandbox() {
  const { copy } = useStore();
  const [code, setCode] = useState<Code>(initial);
  const [tab, setTab] = useState<keyof Code>("html");
  const [logs, setLogs] = useState<string[]>([]);
  const [live, setLive] = useState(code);
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setLogs([]);
      setLive(code);
      try {
        localStorage.setItem(KEY, JSON.stringify(code));
      } catch {
        /* storage unavailable */
      }
    }, 350);
    return () => clearTimeout(id);
  }, [code]);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || e.data?.source !== "nawah-sandbox") return;
      setLogs((l) => [...l.slice(-49), String(e.data.text)]);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const doc = useMemo(() => {
    const bridge = `<script>(function(){function s(t){parent.postMessage({source:"nawah-sandbox",text:t},"*")}
["log","warn","error","info"].forEach(function(k){console[k]=function(){s([].map.call(arguments,function(a){try{return typeof a==="object"?JSON.stringify(a):String(a)}catch(e){return String(a)}}).join(" "))}});
window.onerror=function(m){s("Error: "+m)};})();<\/script>`;
    return `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${live.css}</style></head><body>${live.html}${bridge}<script>${live.js.replace(/<\/script/gi, "<\\/script")}<\/script></body></html>`;
  }, [live]);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-sm text-slate-400">قوالب البداية:</span>
        {TEMPLATES.map((t) => (
          <button key={t.id} onClick={() => setCode(t.code)} className={`chip ${code === t.code ? "chip-on" : ""}`}>
            {t.name}
          </button>
        ))}
        <span className="mr-auto flex gap-2">
          <button className="btn-ghost" onClick={() => copy(`<style>\n${code.css}\n</style>\n\n${code.html}\n\n<script>\n${code.js}\n</script>`, "تم نسخ الكود كاملاً")}>
            <Copy size={15} strokeWidth={1.75} /> نسخ
          </button>
          <button className="btn-ghost" onClick={() => setCode(TEMPLATES[0].code)}>
            <RotateCcw size={15} strokeWidth={1.75} /> إعادة ضبط
          </button>
        </span>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div dir="ltr" className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-sky-400/15 bg-[#040812]">
          <div className="flex border-b border-sky-400/12" role="tablist">
            {TABS.map(([id, label]) => (
              <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`border-b-2 px-4 py-2 font-mono text-xs ${tab === id ? "border-cyan-400 text-cyan-300" : "border-transparent text-slate-500"}`}>
                {label}
              </button>
            ))}
          </div>
          <textarea
            value={code[tab]}
            onChange={(e) => setCode((c) => ({ ...c, [tab]: e.target.value }))}
            onKeyDown={(e) => {
              if (e.key === "Tab" && !e.shiftKey) {
                e.preventDefault();
                const el = e.currentTarget;
                el.setRangeText("  ", el.selectionStart, el.selectionEnd, "end");
                setCode((c) => ({ ...c, [tab]: el.value }));
              }
            }}
            spellCheck={false}
            aria-label={`محرر ${tab}`}
            className="scroll-thin h-[420px] w-full resize-none bg-transparent p-4 text-left font-mono text-[13px] leading-6 text-slate-200 outline-none"
          />
        </div>

        <div className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-sky-400/15 bg-[#070D1D]">
          <div className="flex items-center gap-2 border-b border-sky-400/12 px-4 py-2 text-xs text-slate-400">
            <span className="h-2 w-2 rounded-full bg-emerald-400" /> معاينة حية
          </div>
          <iframe ref={frame} title="معاينة المحرر الحي" sandbox="allow-scripts" srcDoc={doc} className="h-[330px] w-full border-0 bg-[#070D1D]" />
          <div dir="ltr" className="scroll-thin h-[90px] overflow-y-auto border-t border-sky-400/12 bg-[#040812] px-3 py-2 font-mono text-xs text-slate-300" aria-label="console">
            <p className="mb-1 flex items-center gap-1.5 text-slate-500">
              <Terminal size={12} strokeWidth={1.75} /> console
            </p>
            {logs.map((l, i) => (
              <p key={i} dir="auto" className={l.startsWith("Error") ? "text-rose-300" : ""}>
                {l}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
