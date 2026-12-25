import { useState } from "react";
import { TRACKS, TRACK_MAP } from "../data/courses";
import type { Track, TrackId } from "../types";
import { Modal } from "./ui/Modal";
import { LangEmblem } from "./ui/Emblems";
import { useStore } from "../lib/store";

function Meter({ value, color }: { value: number; color: string }) {
  return (
    <span className="flex gap-1" dir="ltr" role="img" aria-label={`${value} من 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span key={i} className="h-2 w-5 rounded-sm" style={{ background: i <= value ? color : "#1e293b" }} />
      ))}
    </span>
  );
}

const ROWS: { label: string; render: (t: Track) => React.ReactNode }[] = [
  { label: "الصعوبة", render: (t) => (<><Meter value={t.compare.difficulty} color="#22D3EE" /><span className="mt-1 block text-xs text-slate-400">{t.difficulty}</span></>) },
  { label: "سرعة التنفيذ", render: (t) => (<><Meter value={t.compare.speed} color="#10B981" /><span className="mt-1 block text-xs text-slate-400">{t.compare.speedNote}</span></>) },
  { label: "أهم الاستخدامات", render: (t) => t.compare.uses },
  { label: "أشهر الأدوات والأطر", render: (t) => <bdi dir="ltr" className="font-mono text-xs text-cyan-200">{t.compare.frameworks}</bdi> },
  { label: "أنسب أول مشروع", render: (t) => t.compare.firstProject },
];

export default function Comparator({ onClose }: { onClose: () => void }) {
  const { go } = useStore();
  const [picked, setPicked] = useState<TrackId[]>(["python", "javascript"]);

  const toggle = (id: TrackId) =>
    setPicked((p) => (p.includes(id) ? (p.length > 2 ? p.filter((x) => x !== id) : p) : p.length < 3 ? [...p, id] : [...p.slice(1), id]));

  return (
    <Modal title="مقارنة اللغات جنباً إلى جنب" onClose={onClose} wide>
      <p className="mb-3 text-sm text-slate-400">اختر لغتين أو ثلاثاً. التقييمات تقريبية وإرشادية وتختلف بحسب طبيعة المشروع.</p>
      <div className="flex flex-wrap gap-2">
        {TRACKS.map((t) => (
          <button key={t.id} onClick={() => toggle(t.id)} aria-pressed={picked.includes(t.id)} className={`chip ${picked.includes(t.id) ? "chip-on" : ""}`}>
            <bdi>{t.name}</bdi>
          </button>
        ))}
      </div>
      <div className="scroll-thin mt-5 overflow-x-auto">
        <table className="w-full table-fixed border-collapse text-sm" style={{ minWidth: 120 + picked.length * 170 }}>
          <thead>
            <tr>
              <th className="w-28" />
              {picked.map((id) => (
                <th key={id} className="p-3 align-bottom">
                  <span className="flex flex-col items-center gap-2">
                    <LangEmblem id={id} size={52} />
                    <bdi className="font-display font-bold">{TRACK_MAP[id].name}</bdi>
                    <button onClick={() => { onClose(); go({ view: "course", trackId: id }); }} className="text-xs font-semibold text-cyan-300 hover:underline">
                      افتح المسار
                    </button>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((r) => (
              <tr key={r.label} className="border-t border-sky-400/12">
                <th className="py-3 text-right align-top text-xs font-bold text-slate-400">{r.label}</th>
                {picked.map((id) => (
                  <td key={id} className="p-3 align-top leading-6">
                    <div className="flex flex-col items-start">{r.render(TRACK_MAP[id])}</div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Modal>
  );
}
