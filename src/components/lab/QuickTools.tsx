import { useState } from "react";
import { Copy, KeyRound, RefreshCw, Fingerprint } from "lucide-react";
import { CHARSETS, fromBase64, password, toBase64, uuidV4 } from "../../lib/devtools";
import { useStore } from "../../lib/store";

function Codec() {
  const { copy } = useStore();
  const [kind, setKind] = useState<"base64" | "url">("base64");
  const [dir, setDir] = useState<"encode" | "decode">("encode");
  const [input, setInput] = useState("مرحباً يا مبرمج!");

  let output = "";
  let error = "";
  try {
    if (kind === "base64") output = dir === "encode" ? toBase64(input) : fromBase64(input);
    else output = dir === "encode" ? encodeURIComponent(input) : decodeURIComponent(input);
  } catch {
    error = kind === "base64" ? "هذا ليس Base64 صالحاً لنص UTF-8" : "ترميز URL غير صالح";
  }

  return (
    <section className="rounded-2xl border border-sky-400/15 p-4 lg:col-span-2">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="ml-auto font-display font-bold">Base64 / URL</h3>
        {(["base64", "url"] as const).map((k) => (
          <button key={k} onClick={() => setKind(k)} aria-pressed={kind === k} className={`chip ${kind === k ? "chip-on" : ""}`}>
            {k === "base64" ? "Base64" : "URL"}
          </button>
        ))}
        <span className="h-5 w-px bg-sky-400/20" />
        {(["encode", "decode"] as const).map((d) => (
          <button
            key={d}
            onClick={() => {
              if (d !== dir && !error) setInput(output);
              setDir(d);
            }}
            aria-pressed={dir === d}
            className={`chip ${dir === d ? "chip-on" : ""}`}
          >
            {d === "encode" ? "ترميز" : "فك الترميز"}
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-3 md:grid-cols-2">
        <textarea dir="auto" value={input} onChange={(e) => setInput(e.target.value)} className="field h-32 w-full font-mono text-[13px]" aria-label="المدخل" />
        <div className="relative min-w-0">
          <div dir="auto" className={`field scroll-thin h-32 overflow-auto break-all font-mono text-[13px] ${error ? "!border-rose-400/40 text-rose-300" : "text-cyan-100"}`}>
            {error || output}
          </div>
          <button disabled={!!error || !output} onClick={() => copy(output)} className="btn-icon absolute bottom-2 left-2 bg-[#0B1224] disabled:opacity-40" aria-label="نسخ النتيجة">
            <Copy size={15} strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </section>
  );
}

function Uuid() {
  const { copy } = useStore();
  const [ids, setIds] = useState(() => [uuidV4(), uuidV4(), uuidV4()]);
  return (
    <section className="rounded-2xl border border-sky-400/15 p-4">
      <h3 className="flex items-center gap-2 font-display font-bold">
        <Fingerprint size={17} strokeWidth={1.75} className="text-cyan-300" /> مولّد UUID v4
      </h3>
      <ul className="mt-3 space-y-2" dir="ltr">
        {ids.map((id) => (
          <li key={id} className="field flex items-center gap-2 !py-2 font-mono text-xs">
            <span className="min-w-0 flex-1 truncate">{id}</span>
            <button onClick={() => copy(id)} className="text-cyan-300" aria-label="نسخ UUID">
              <Copy size={14} strokeWidth={1.75} />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex gap-2">
        <button className="btn-primary" onClick={() => setIds([uuidV4(), uuidV4(), uuidV4()])}>
          <RefreshCw size={15} strokeWidth={1.75} /> توليد جديد
        </button>
        <button className="btn-ghost" onClick={() => copy(ids.join("\n"))}>
          <Copy size={15} strokeWidth={1.75} /> نسخ الكل
        </button>
      </div>
    </section>
  );
}

const LABELS = { lower: "a-z", upper: "A-Z", digits: "0-9", symbols: "!@#" };
type SetKey = keyof typeof CHARSETS;

function Password() {
  const { copy } = useStore();
  const [length, setLength] = useState(18);
  const [on, setOn] = useState<Record<SetKey, boolean>>({ lower: true, upper: true, digits: true, symbols: true });
  const make = (len: number, flags: Record<SetKey, boolean>) => password(len, (Object.keys(CHARSETS) as SetKey[]).filter((k) => flags[k]).map((k) => CHARSETS[k]));
  const [value, setValue] = useState(() => make(18, on));

  const pool = (Object.keys(CHARSETS) as SetKey[]).reduce((n, k) => n + (on[k] ? CHARSETS[k].length : 0), 0);
  const bits = Math.round(length * Math.log2(pool || 1));
  const strength = bits >= 90 ? ["قوية جداً", "#10B981"] : bits >= 65 ? ["قوية", "#22D3EE"] : bits >= 45 ? ["متوسطة", "#60A5FA"] : ["ضعيفة", "#FB7185"];

  return (
    <section className="rounded-2xl border border-sky-400/15 p-4">
      <h3 className="flex items-center gap-2 font-display font-bold">
        <KeyRound size={17} strokeWidth={1.75} className="text-emerald-400" /> مولّد كلمات مرور قوية
      </h3>
      <div className="field mt-3 flex items-center gap-2" dir="ltr">
        <span className="min-w-0 flex-1 break-all font-mono text-sm text-emerald-200">{value}</span>
        <button onClick={() => copy(value, "تم نسخ كلمة المرور")} className="text-cyan-300" aria-label="نسخ كلمة المرور">
          <Copy size={15} strokeWidth={1.75} />
        </button>
      </div>
      <p className="mt-2 text-xs" style={{ color: strength[1] }}>
        القوة: {strength[0]} (نحو {bits} بت)
      </p>
      <label className="mt-2 block text-sm">
        الطول: <span className="font-mono text-cyan-300">{length}</span>
        <input
          type="range"
          dir="ltr"
          min={8}
          max={48}
          value={length}
          onChange={(e) => {
            const n = Number(e.target.value);
            setLength(n);
            setValue(make(n, on));
          }}
          className="range mt-1 w-full"
        />
      </label>
      <div className="mt-2 flex flex-wrap gap-2" dir="ltr">
        {(Object.keys(LABELS) as SetKey[]).map((k) => (
          <button
            key={k}
            aria-pressed={on[k]}
            onClick={() => {
              const next = { ...on, [k]: !on[k] };
              if (!Object.values(next).some(Boolean)) return;
              setOn(next);
              setValue(make(length, next));
            }}
            className={`chip font-mono ${on[k] ? "chip-on" : ""}`}
          >
            {LABELS[k]}
          </button>
        ))}
      </div>
      <button className="btn-primary mt-3" onClick={() => setValue(make(length, on))}>
        <RefreshCw size={15} strokeWidth={1.75} /> توليد كلمة جديدة
      </button>
    </section>
  );
}

export default function QuickTools() {
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Codec />
      <Uuid />
      <Password />
    </div>
  );
}
