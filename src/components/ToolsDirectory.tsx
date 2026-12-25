import { useEffect, useState } from "react";
import { Bookmark, BookmarkCheck, ExternalLink, PackageOpen, Search } from "lucide-react";
import { TOOL_CATEGORIES, TOOLS, type DevTool, type ToolCategory } from "../data/tools";
import { useStore } from "../lib/store";

type Cat = "all" | "saved" | ToolCategory;

const SHAPES: Record<ToolCategory, string> = {
  ide: "M10 4h36l6 6v36l-6 6H10l-6-6V10Z",
  vcs: "M28 3 53 28 28 53 3 28Z",
  data: "M28 3 50 15.5v25L28 53 6 40.5v-25Z",
  ui: "M28 3a25 25 0 1 1 0 50 25 25 0 0 1 0-50Z",
  deploy: "M28 3 53 46 46 53H10l-7-7Z",
  ai: "M28 2c4 18 8 22 26 26-18 4-22 8-26 26-4-18-8-22-26-26C20 24 24 20 28 2Z",
};

function ToolEmblem({ tool }: { tool: DevTool }) {
  const color = TOOL_CATEGORIES.find((c) => c.id === tool.category)!.color;
  return (
    <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true" className="shrink-0" style={{ filter: `drop-shadow(0 4px 12px ${color}40)` }}>
      <path d={SHAPES[tool.category]} fill="#0B1224" stroke={color} strokeWidth="1.5" />
      <path d={SHAPES[tool.category]} fill={color} opacity=".14" transform="translate(5.6 5.6) scale(.8)" />
      <text x="28" y={tool.category === "deploy" ? 36 : 29} textAnchor="middle" dominantBaseline="central" direction="ltr" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize={tool.category === "ai" ? 13 : 15} fill="#F8FAFC">
        {tool.mono}
      </text>
    </svg>
  );
}

const PRICE_STYLE = {
  "مجاني": "bg-emerald-400/12 text-emerald-300",
  "مفتوح المصدر": "bg-cyan-400/12 text-cyan-300",
  Freemium: "bg-blue-500/15 text-blue-300",
};

export default function ToolsDirectory({ focusId }: { focusId?: string }) {
  const { data, toggleTool } = useStore();
  const [cat, setCat] = useState<Cat>("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!focusId) return;
    setCat("all");
    setQ("");
    const id = setTimeout(() => document.getElementById(`tool-${focusId}`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 120);
    return () => clearTimeout(id);
  }, [focusId]);

  const needle = q.trim().toLowerCase();
  const list = TOOLS.filter(
    (t) =>
      (cat === "all" || (cat === "saved" ? data.savedTools.includes(t.id) : t.category === cat)) &&
      (!needle || `${t.name} ${t.why} ${t.pricing} ${t.targets.join(" ")}`.toLowerCase().includes(needle)),
  );
  const cats: { id: Cat; label: string; count: number }[] = [
    { id: "all", label: "الكل", count: TOOLS.length },
    ...TOOL_CATEGORIES.map((c) => ({ id: c.id as Cat, label: c.label, count: TOOLS.filter((t) => t.category === c.id).length })),
    { id: "saved", label: "صندوق أدواتي المحفوظة", count: data.savedTools.length },
  ];

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="page-title">برامج وأدوات التطوير</h1>
          <p className="mt-2 text-slate-400">{TOOLS.length} برنامجاً أساسياً، مع سبب حاجتك لكل واحد ورابطه الرسمي. خطط الأسعار قد تتغير، فراجع الموقع الرسمي.</p>
        </div>
        <label className="field flex w-full items-center gap-2 md:w-80">
          <Search size={16} strokeWidth={1.75} className="text-cyan-300" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث في الأدوات..." className="min-w-0 flex-1 bg-transparent outline-none" aria-label="ابحث في الأدوات" />
        </label>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {cats.map((c) => (
          <button key={c.id} onClick={() => setCat(c.id)} aria-pressed={cat === c.id} className={`chip ${cat === c.id ? "chip-on" : ""}`}>
            {c.id === "saved" && <Bookmark size={13} strokeWidth={1.75} />}
            {c.label}
            <span className="font-mono text-[11px] opacity-60">{c.count}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="glass mt-6 rounded-2xl p-12 text-center text-slate-400">
          <PackageOpen size={32} strokeWidth={1.75} className="mx-auto mb-3 text-cyan-300" />
          {cat === "saved" && !needle ? "صندوقك فارغ. اضغط «حفظ في صندوقي» على أي أداة." : "لا توجد أدوات مطابقة لبحثك."}
        </div>
      ) : (
        <div key={cat} className="anim-fade mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {list.map((t) => {
            const saved = data.savedTools.includes(t.id);
            return (
              <article key={t.id} id={`tool-${t.id}`} className={`glass flex flex-col rounded-2xl p-5 transition hover:border-cyan-400/40 ${focusId === t.id ? "!border-cyan-400 shadow-[0_0_40px_-8px_#22d3ee99]" : ""}`}>
                <div className="flex items-center gap-3">
                  <ToolEmblem tool={t} />
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-bold leading-6">
                      <bdi dir="ltr">{t.name}</bdi>
                    </h2>
                    <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-bold ${PRICE_STYLE[t.pricing]}`}>{t.pricing}</span>
                  </div>
                </div>
                <h3 className="mt-4 text-xs font-bold text-cyan-300">ليه تحتاجه كمبرمج؟</h3>
                <p className="mt-1 flex-1 text-sm leading-7 text-slate-300">{t.why}</p>
                <div className="mt-3 flex flex-wrap gap-1.5" dir="ltr">
                  {t.targets.map((x) => (
                    <span key={x} className="rounded border border-sky-400/20 px-1.5 py-0.5 font-mono text-[11px] text-slate-400">
                      {x}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => toggleTool(t.id)} aria-pressed={saved} className={`btn-ghost flex-1 justify-center !px-2 ${saved ? "!border-cyan-400/60 !text-cyan-300" : ""}`}>
                    {saved ? <BookmarkCheck size={15} strokeWidth={1.75} /> : <Bookmark size={15} strokeWidth={1.75} />}
                    {saved ? "في صندوقي" : "حفظ في صندوقي"}
                  </button>
                  <a href={t.url} target="_blank" rel="noopener noreferrer" className="btn-ghost !px-3" aria-label={`الموقع الرسمي لـ ${t.name}`}>
                    <ExternalLink size={15} strokeWidth={1.75} /> الموقع
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
