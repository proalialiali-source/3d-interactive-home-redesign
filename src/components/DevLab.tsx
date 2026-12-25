import { useState, useEffect } from "react";
import { LAB_TOOLS } from "../data/lab";
import type { LabId } from "../types";
import Sandbox from "./lab/Sandbox";
import JsonTool from "./lab/JsonTool";
import RegexTool from "./lab/RegexTool";
import GlassTool from "./lab/GlassTool";
import ColorTool from "./lab/ColorTool";
import QuickTools from "./lab/QuickTools";

const COMPONENTS: Record<LabId, () => React.ReactNode> = {
  sandbox: Sandbox,
  json: JsonTool,
  regex: RegexTool,
  glass: GlassTool,
  color: ColorTool,
  quick: QuickTools,
};

export default function DevLab({ labId }: { labId?: LabId }) {
  const [active, setActive] = useState<LabId>(labId ?? "sandbox");
  // keep visited tools mounted so their input survives tab switches
  const [visited, setVisited] = useState<LabId[]>([labId ?? "sandbox"]);

  const select = (id: LabId) => {
    setActive(id);
    setVisited((v) => (v.includes(id) ? v : [...v, id]));
  };
  useEffect(() => {
    if (labId) select(labId);
  }, [labId]);

  return (
    <div>
      <h1 className="page-title">مختبر المبرمج</h1>
      <p className="mt-2 text-slate-400">ست أدوات تعمل بالكامل داخل متصفحك، ولا يُرسل ما تكتبه إلى أي خادم.</p>
      <div className="mt-5 grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6" role="tablist">
        {LAB_TOOLS.map((t) => (
          <button key={t.id} role="tab" aria-selected={active === t.id} onClick={() => select(t.id)} className={`glass flex min-w-0 flex-col items-start gap-2 rounded-2xl p-3 text-right transition ${active === t.id ? "!border-cyan-400 !bg-cyan-400/10" : "hover:!border-sky-400/40"}`}>
            <t.icon size={20} strokeWidth={1.75} className={active === t.id ? "text-cyan-300" : "text-slate-400"} />
            <span className="text-xs font-bold leading-5 sm:text-[13px]">{t.title}</span>
            <span className="hidden text-[11px] text-slate-500 sm:block">{t.desc}</span>
          </button>
        ))}
      </div>
      {LAB_TOOLS.filter((t) => visited.includes(t.id)).map((t) => {
        const Tool = COMPONENTS[t.id];
        return (
          <section key={t.id} role="tabpanel" hidden={active !== t.id} className="glass anim-fade mt-4 rounded-3xl p-4 sm:p-6">
            <h2 className="mb-4 font-display text-lg font-bold">{t.title}</h2>
            <Tool />
          </section>
        );
      })}
    </div>
  );
}
