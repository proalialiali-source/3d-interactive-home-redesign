import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Award, Check, Copy, Download, Eye, Lock, RotateCcw, ShieldCheck, X } from "lucide-react";
import { TRACKS, TRACK_MAP } from "../data/courses";
import { QUIZZES } from "../data/quizzes";
import { drawCertificate, serialFor, arabicDate } from "../lib/certificate";
import { useStore, DEFAULT_DATA } from "../lib/store";
import { dayKey, trackSeconds, trackStats } from "../lib/progress";
import type { TrackId } from "../types";
import { Modal } from "./ui/Modal";
import { LangEmblem } from "./ui/Emblems";
import { Progress } from "./HomeHub";

function Quiz({ trackId, onPass, onClose }: { trackId: TrackId; onPass: () => void; onClose: () => void }) {
  const { update } = useStore();
  const questions = QUIZZES[trackId];
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const q = questions[i];
  const passed = score >= 2;

  const pick = (n: number) => {
    if (choice !== null) return;
    setChoice(n);
    if (n === q.answer) setScore((s) => s + 1);
  };

  const next = () => {
    if (i < questions.length - 1) {
      setI(i + 1);
      setChoice(null);
      return;
    }
    setFinished(true);
    if (passed) update((d) => ({ quizPassed: { ...d.quizPassed, [trackId]: { score, date: dayKey() } } }));
  };

  const retry = () => {
    setI(0);
    setChoice(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <Modal title={`اختبار الإتقان: ${TRACK_MAP[trackId].name}`} onClose={onClose}>
      {finished ? (
        <div className="py-4 text-center">
          <span className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full border ${passed ? "border-emerald-400 bg-emerald-400/15 text-emerald-300" : "border-rose-400/50 bg-rose-500/10 text-rose-300"}`}>
            {passed ? <ShieldCheck size={38} strokeWidth={1.75} /> : <RotateCcw size={34} strokeWidth={1.75} />}
          </span>
          <p className="mt-4 font-display text-2xl font-black">
            {score} من {questions.length}
          </p>
          <p className="mt-2 text-slate-400">{passed ? "اجتزت الاختبار، شهادتك جاهزة." : "تحتاج إجابتين صحيحتين على الأقل. راجع الدروس وحاول مجدداً."}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button className="btn-ghost" onClick={retry}>
              <RotateCcw size={15} strokeWidth={1.75} /> أعد المحاولة
            </button>
            {passed && (
              <button className="btn-primary" onClick={onPass}>
                اعرض شهادتي <ArrowLeft size={16} strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div key={i} className="anim-fade">
          <p className="text-xs font-bold text-cyan-300">
            السؤال {i + 1} من {questions.length}
          </p>
          <h3 className="mt-2 font-display text-lg font-bold leading-8">{q.q}</h3>
          <div className="mt-4 space-y-2">
            {q.options.map((o, n) => {
              const right = choice !== null && n === q.answer;
              const wrong = choice === n && n !== q.answer;
              return (
                <button key={o} onClick={() => pick(n)} disabled={choice !== null} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-right ${right ? "border-emerald-400 bg-emerald-400/10" : wrong ? "border-rose-400 bg-rose-500/10" : "border-sky-400/15 enabled:hover:border-cyan-400/60"}`}>
                  <bdi className="flex-1 font-mono text-sm">{o}</bdi>
                  {right && <Check size={17} strokeWidth={1.75} className="text-emerald-300" />}
                  {wrong && <X size={17} strokeWidth={1.75} className="text-rose-300" />}
                </button>
              );
            })}
          </div>
          {choice !== null && (
            <div className="anim-rise mt-4" role="status">
              <p className={`text-sm ${choice === q.answer ? "text-emerald-300" : "text-rose-300"}`}>
                <strong>{choice === q.answer ? "إجابة صحيحة. " : "إجابة غير صحيحة. "}</strong>
                <span className="text-slate-300">{q.why}</span>
              </p>
              <button className="btn-primary mt-4 w-full" onClick={next} autoFocus>
                {i < questions.length - 1 ? "السؤال التالي" : "اعرض النتيجة"}
              </button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

function CertificateView({ trackId, preview, onClose }: { trackId: TrackId; preview: boolean; onClose: () => void }) {
  const { data, update, copy, toast } = useStore();
  const track = TRACK_MAP[trackId];
  const canvas = useRef<HTMLCanvasElement>(null);
  const [name, setName] = useState(data.name);
  const [trackName, setTrackName] = useState(track.name);
  const [date, setDate] = useState(data.quizPassed[trackId]?.date ?? dayKey());
  const [ready, setReady] = useState(false);
  const shownName = name.trim() || DEFAULT_DATA.name;
  const shownTrack = trackName.trim() || track.name;
  const serial = preview ? "NWH-PREVIEW" : serialFor(shownName, shownTrack, date);

  useEffect(() => {
    let stale = false;
    setReady(false);
    if (canvas.current) {
      drawCertificate(
        canvas.current,
        { name: shownName, trackName: shownTrack, trackArabic: track.arabicName, accent: track.accent, date, courses: track.lessons.length, hours: Math.max(1, Math.round(trackSeconds(track) / 3600)), preview },
        () => stale,
      ).then(() => !stale && setReady(true));
    }
    return () => {
      stale = true;
    };
  }, [shownName, shownTrack, date, preview, track]);

  const download = () => {
    canvas.current?.toBlob((blob) => {
      if (!blob) return toast("تعذر إنشاء الصورة", false);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `nawah-certificate-${trackId}${preview ? "-preview" : ""}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      toast("بدأ تحميل الشهادة");
    }, "image/png");
  };

  const share = preview
    ? `أتعلم مسار ${shownTrack} على منصة نَواة للبرمجة.`
    : `أتممت مسار ${shownTrack} على منصة نَواة للبرمجة بتاريخ ${arabicDate(date)}.\nالرقم التسلسلي: ${serial}`;

  return (
    <Modal title={preview ? "معاينة نموذج شهادة" : "شهادتك جاهزة"} onClose={onClose} wide>
      <canvas ref={canvas} width={1600} height={1130} className="h-auto w-full rounded-xl border border-sky-400/20 bg-[#03060E]" role="img" aria-label={`شهادة إتمام ${shownTrack} باسم ${shownName}`} />
      {preview && <p className="mt-2 text-xs text-slate-400">هذه معاينة بعلامة مائية. أكمل دروس المسار واجتز الاختبار لتحصل على نسختك.</p>}
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <label className="text-xs text-slate-400">
          اسم الطالب
          <input
            value={name}
            maxLength={40}
            onChange={(e) => {
              setName(e.target.value);
              const v = e.target.value.trim();
              if (v) update(() => ({ name: v }));
            }}
            className="field mt-1 w-full text-sm text-slate-100"
          />
        </label>
        <label className="text-xs text-slate-400">
          اسم المسار
          <input value={trackName} maxLength={50} dir="auto" onChange={(e) => setTrackName(e.target.value)} className="field mt-1 w-full text-sm text-slate-100" />
        </label>
        <label className="text-xs text-slate-400">
          تاريخ الإتمام
          <input type="date" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} className="field mt-1 w-full text-sm text-slate-100 [color-scheme:dark]" />
        </label>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        الرقم التسلسلي: <bdi dir="ltr" className="font-mono text-slate-300">{serial}</bdi>
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button className="btn-primary" onClick={download} disabled={!ready}>
          <Download size={16} strokeWidth={1.75} /> تحميل الشهادة كصورة (PNG)
        </button>
        <button className="btn-ghost" onClick={() => copy(share, "تم نسخ نص المشاركة")}>
          <Copy size={15} strokeWidth={1.75} /> نسخ نص المشاركة
        </button>
      </div>
    </Modal>
  );
}

export default function Certificates({ focusTrack }: { focusTrack?: TrackId }) {
  const { data, go } = useStore();
  const [quiz, setQuiz] = useState<TrackId | null>(() => (focusTrack && trackStats(TRACK_MAP[focusTrack], data).complete && !data.quizPassed[focusTrack] ? focusTrack : null));
  const [cert, setCert] = useState<{ id: TrackId; preview: boolean } | null>(() => (focusTrack && data.quizPassed[focusTrack] && trackStats(TRACK_MAP[focusTrack], data).complete ? { id: focusTrack, preview: false } : null));
  const earned = TRACKS.filter((t) => trackStats(t, data).complete && data.quizPassed[t.id]).length;

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="page-title">شهاداتي</h1>
          <p className="mt-2 text-slate-400">أكمل 100% من دروس المسار، ثم اجتز اختباراً من 3 أسئلة (إجابتان صحيحتان على الأقل).</p>
          <p className="mt-1 text-sm font-bold text-cyan-300">
            حصلت على {earned} من {TRACKS.length} شهادات
          </p>
        </div>
        <button className="btn-ghost" onClick={() => setCert({ id: focusTrack ?? data.lastTrack ?? "python", preview: true })}>
          <Eye size={16} strokeWidth={1.75} className="text-cyan-300" /> معاينة نموذج شهادة
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {TRACKS.map((t) => {
          const s = trackStats(t, data);
          const passed = s.complete && !!data.quizPassed[t.id];
          return (
            <article key={t.id} className={`glass flex flex-col rounded-2xl p-5 ${passed ? "!border-emerald-400/45" : ""}`}>
              <div className="flex items-center gap-3">
                <LangEmblem id={t.id} size={56} />
                <div className="min-w-0 flex-1">
                  <h2 className="font-display font-bold">
                    <bdi>{t.name}</bdi>
                  </h2>
                  <p className="flex items-center gap-1.5 text-xs text-slate-400">
                    {passed ? <Award size={13} strokeWidth={1.75} className="text-emerald-300" /> : s.complete ? <ShieldCheck size={13} strokeWidth={1.75} className="text-cyan-300" /> : <Lock size={13} strokeWidth={1.75} />}
                    {passed ? "حصلت على الشهادة" : s.complete ? "الاختبار متاح الآن" : `باقي ${s.total - s.done} من ${s.total} دروس`}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <Progress value={s.pct} />
                <span className="font-mono text-xs text-slate-400">{s.pct}%</span>
              </div>
              <div className="mt-4 flex gap-2">
                {passed ? (
                  <>
                    <button className="btn-primary flex-1" onClick={() => setCert({ id: t.id, preview: false })}>
                      <Award size={16} strokeWidth={1.75} /> عرض الشهادة
                    </button>
                    <button className="btn-ghost" onClick={() => setQuiz(t.id)}>
                      إعادة الاختبار
                    </button>
                  </>
                ) : s.complete ? (
                  <button className="btn-primary flex-1" onClick={() => setQuiz(t.id)}>
                    ابدأ اختبار الإتقان
                  </button>
                ) : (
                  <>
                    <button className="btn-ghost flex-1 justify-center" onClick={() => go({ view: "course", trackId: t.id })}>
                      تابع المسار <ArrowLeft size={15} strokeWidth={1.75} />
                    </button>
                    <button className="btn-ghost" onClick={() => setCert({ id: t.id, preview: true })} aria-label={`معاينة شهادة ${t.name}`}>
                      <Eye size={15} strokeWidth={1.75} />
                    </button>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {quiz && (
        <Quiz
          key={quiz}
          trackId={quiz}
          onClose={() => setQuiz(null)}
          onPass={() => {
            setCert({ id: quiz, preview: false });
            setQuiz(null);
          }}
        />
      )}
      {cert && <CertificateView trackId={cert.id} preview={cert.preview} onClose={() => setCert(null)} />}
    </div>
  );
}
