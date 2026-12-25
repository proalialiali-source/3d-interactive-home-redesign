import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

export function Modal({ title, onClose, children, wide }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, []);

  return (
    <div className="anim-fade fixed inset-0 z-[70] flex items-end justify-center bg-[#02040A]/80 p-2 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} className={`anim-rise glass-strong flex max-h-[92vh] w-full flex-col rounded-2xl outline-none ${wide ? "max-w-5xl" : "max-w-xl"}`}>
        <div className="flex items-center justify-between gap-4 border-b border-sky-400/15 px-5 py-3.5">
          <h2 className="font-display text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="btn-icon" aria-label="إغلاق">
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>
        <div className="scroll-thin overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
