import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Award, Download, FlaskConical, Home, Map as MapIcon, Network, RotateCcw, Route, Search, Settings, Upload, Wrench } from "lucide-react";
import type { View } from "../types";
import { sanitize, useStore } from "../lib/store";
import { dayKey } from "../lib/progress";
import { BrandMark } from "./ui/Emblems";

export const NAV: { view: View; label: string; short: string; icon: typeof Home }[] = [
  { view: "home", label: "الرئيسية والمسارات", short: "الرئيسية", icon: Home },
  { view: "tools", label: "برامج وأدوات التطوير", short: "الأدوات", icon: Wrench },
  { view: "lab", label: "مختبر المبرمج", short: "المختبر", icon: FlaskConical },
  { view: "roadmaps", label: "خرائط الطريق", short: "الخرائط", icon: MapIcon },
  { view: "certs", label: "شهاداتي", short: "شهاداتي", icon: Award },
];

interface Props {
  view: View;
  onSearch: () => void;
  onReplay: () => void;
  onChangePath: () => void;
}

export default function Navbar({ view, onSearch, onReplay, onChangePath }: Props) {
  const { data, go, update, replace, toast } = useStore();
  const [menu, setMenu] = useState(false);
  const [bar, setBar] = useState({ x: 0, w: 0 });
  const tabs = useRef<Record<string, HTMLButtonElement | null>>({});
  const navRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const active: View = view === "course" ? "home" : view;

  useLayoutEffect(() => {
    const measure = () => {
      const el = tabs.current[active];
      if (el) setBar({ x: el.offsetLeft + 10, w: Math.max(0, el.offsetWidth - 20) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (navRef.current) ro.observe(navRef.current);
    Object.values(tabs.current).forEach((el) => el && ro.observe(el));
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [active]);

  useEffect(() => {
    if (!menu) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !menuRef.current?.contains(e.target as Node)) setMenu(false);
    };
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", close);
    };
  }, [menu]);

  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `nawah-backup-${dayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    toast("تم تجهيز ملف النسخة الاحتياطية");
  };

  const importData = async (f: File) => {
    try {
      const raw = JSON.parse(await f.text());
      if (!raw || raw.version !== 1 || typeof raw.completed !== "object") throw new Error("format");
      replace({ ...sanitize(raw), introSeen: true, onboarded: true });
      toast("تم استيراد بياناتك بنجاح");
    } catch {
      toast("الملف ليس نسخة احتياطية صالحة من نواة", false);
    }
  };

  const item = "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-cyan-400/10";

  return (
    <header className="sticky top-0 z-40 w-full border-b border-sky-300/15 bg-[#050A16]/60 shadow-[inset_0_-1px_0_rgba(224,242,254,0.04),0_12px_32px_-18px_rgba(34,211,238,0.35)] backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex h-16 w-full max-w-[1480px] items-center gap-2 px-4 sm:px-6 lg:gap-4 lg:px-10 xl:px-12">
        <button onClick={() => go({ view: "home" })} className="flex shrink-0 items-center gap-2.5" aria-label="نواة، الصفحة الرئيسية">
          <BrandMark />
          <span className="flex items-baseline gap-2">
            <span className="font-display text-xl font-black">نَـواة</span>
            <span className="hidden border-r border-sky-400/25 pr-2 font-mono text-[11px] tracking-[0.2em] text-slate-400 sm:inline lg:hidden xl:inline">NAWAH</span>
          </span>
        </button>

        <nav ref={navRef} className="relative mx-auto hidden h-full items-stretch lg:flex" aria-label="التنقل الرئيسي">
          {NAV.map((n) => (
            <button
              key={n.view}
              ref={(el) => {
                tabs.current[n.view] = el;
              }}
              onClick={() => go({ view: n.view })}
              aria-current={active === n.view ? "page" : undefined}
              className={`flex items-center gap-1.5 whitespace-nowrap px-2.5 text-[13px] font-semibold transition-colors xl:px-3.5 xl:text-sm ${active === n.view ? "text-cyan-300" : "text-slate-400 hover:text-slate-100"}`}
            >
              <n.icon size={15} strokeWidth={1.75} className="hidden xl:block" />
              {n.label}
            </button>
          ))}
          <span aria-hidden="true" className="absolute bottom-0 left-0 h-0.5 rounded-full bg-cyan-400 shadow-[0_0_12px_#22d3ee] transition-all duration-300" style={{ transform: `translateX(${bar.x}px)`, width: bar.w }} />
        </nav>

        <div className="mr-auto flex shrink-0 items-center gap-2 lg:mr-0">
          <button onClick={onSearch} className="flex h-9 items-center gap-2 rounded-full border border-sky-400/20 bg-white/[0.03] px-3 text-sm text-slate-300 hover:border-cyan-400/50" aria-label="بحث سريع (Ctrl+K)">
            <Search size={15} strokeWidth={1.75} />
            <span className="hidden sm:inline lg:hidden 2xl:inline">بحث سريع</span>
            <kbd dir="ltr" className="hidden rounded border border-sky-400/25 px-1.5 font-mono text-[10px] text-slate-400 md:inline">
              Ctrl+K
            </kbd>
          </button>
          <button onClick={onReplay} className="btn-ghost hidden h-9 md:inline-flex" aria-label="إعادة التتر" title="إعادة التتر">
            <RotateCcw size={15} strokeWidth={1.75} />
            <span className="lg:hidden 2xl:inline">إعادة التتر</span>
          </button>
          <div ref={menuRef} className="relative">
            <button onClick={() => setMenu((m) => !m)} className="btn-icon" aria-label="الإعدادات" aria-expanded={menu}>
              <Settings size={18} strokeWidth={1.75} />
            </button>
            {menu && (
              <div className="anim-rise glass-strong absolute left-0 top-12 w-64 rounded-2xl p-2">
                <button className={item} onClick={() => update((d) => ({ grid: !d.grid }))} role="switch" aria-checked={data.grid}>
                  <Network size={16} strokeWidth={1.75} className="text-cyan-300" />
                  الشبكة الخلفية
                  <span className={`mr-auto rounded-full px-2 py-0.5 font-mono text-[11px] ${data.grid ? "bg-emerald-400/15 text-emerald-300" : "bg-slate-500/20 text-slate-400"}`}>{data.grid ? "On" : "Off"}</span>
                </button>
                <button className={item} onClick={() => { setMenu(false); onReplay(); }}>
                  <RotateCcw size={16} strokeWidth={1.75} className="text-cyan-300" /> إعادة التتر
                </button>
                <button className={item} onClick={() => { setMenu(false); onChangePath(); }}>
                  <Route size={16} strokeWidth={1.75} className="text-cyan-300" /> تغيير مساري
                </button>
                <div className="my-1 border-t border-sky-400/15" />
                <button className={item} onClick={exportData}>
                  <Download size={16} strokeWidth={1.75} className="text-cyan-300" /> تصدير نسخة احتياطية JSON
                </button>
                <button className={item} onClick={() => file.current?.click()}>
                  <Upload size={16} strokeWidth={1.75} className="text-cyan-300" /> استيراد نسخة احتياطية
                </button>
                <input
                  ref={file}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) importData(f);
                    e.target.value = "";
                    setMenu(false);
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export function MobileNav({ view }: { view: View }) {
  const { go } = useStore();
  const active: View = view === "course" ? "home" : view;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid h-16 grid-cols-5 border-t border-sky-400/15 bg-[#050A16]/95 backdrop-blur-xl lg:hidden" aria-label="تنقل الجوال">
      {NAV.map((n) => (
        <button key={n.view} onClick={() => go({ view: n.view })} aria-current={active === n.view ? "page" : undefined} className={`relative flex min-w-0 flex-col items-center justify-center gap-1 text-[11px] font-semibold ${active === n.view ? "text-cyan-300" : "text-slate-400"}`}>
          {active === n.view && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-cyan-400" />}
          <n.icon size={20} strokeWidth={1.75} />
          {n.short}
        </button>
      ))}
    </nav>
  );
}
