import { useId } from "react";
import type { TrackId, Goal } from "../../types";
import { TRACK_MAP } from "../../data/courses";

export function BrandMark({ size = 34 }: { size?: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22D3EE" />
          <stop offset="1" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <path d="M24 3 42 13.5v21L24 45 6 34.5v-21Z" fill="#0B1224" stroke={`url(#${id})`} strokeWidth="2" />
      <path d="M24 14v-7M33 29l6 3.5M15 29l-6 3.5" stroke="#38BDF8" strokeWidth="1.5" opacity=".7" />
      <rect x="17" y="17" width="14" height="14" rx="3" transform="rotate(45 24 24)" fill={`url(#${id})`} />
      <circle cx="24" cy="24" r="3.5" fill="#F8FAFC" />
      {[
        [24, 6],
        [39.5, 33],
        [8.5, 33],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="2.2" fill="#22D3EE" />
      ))}
    </svg>
  );
}

function Glyph({ id }: { id: TrackId }) {
  const s = { stroke: "#F8FAFC", strokeWidth: 3.2, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const txt = (t: string, size: number) => (
    <text x="50" y="47" direction="ltr" textAnchor="middle" dominantBaseline="central" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize={size} fill="#F8FAFC">
      {t}
    </text>
  );
  switch (id) {
    case "python":
      return (
        <g strokeLinejoin="round">
          <path d="M50 27c-9 0-11 4-11 8v6h12v3H33c-6 0-7 5-7 9s2 9 8 9h5v-8c0-4 3-6 7-6h11c3 0 5-2 5-5v-8c0-5-4-8-12-8Z" fill="#60A5FA" />
          <path d="M50 70c9 0 11-4 11-8v-6H49v-3h18c6 0 7-5 7-9s-2-9-8-9h-5v8c0 4-3 6-7 6H43c-3 0-5 2-5 5v8c0 5 4 8 12 8Z" fill="#FACC15" />
          <circle cx="44" cy="33" r="2" fill="#0B1224" />
          <circle cx="56" cy="64" r="2" fill="#0B1224" />
        </g>
      );
    case "html":
      return <path {...s} d="M39 37 28 48l11 11M61 37l11 11-11 11M55 32 45 64" />;
    case "javascript":
      return txt("JS", 28);
    case "react":
      return (
        <g {...s} strokeWidth={2.4}>
          {[0, 60, 120].map((r) => (
            <ellipse key={r} cx="50" cy="48" rx="25" ry="9.5" transform={`rotate(${r} 50 48)`} />
          ))}
          <circle cx="50" cy="48" r="4" fill="#22D3EE" stroke="none" />
        </g>
      );
    case "cpp":
      return txt("C++", 23);
    case "java":
      return (
        <g {...s}>
          <path d="M34 48h28v7a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12ZM62 50h3a6 6 0 0 1 0 12h-5M33 73h32" />
          <path d="M43 28c-5 5 5 8 0 13M53 28c-5 5 5 8 0 13" stroke="#FB923C" />
        </g>
      );
    case "sql":
      return (
        <g {...s} strokeWidth={2.8}>
          <ellipse cx="50" cy="34" rx="18" ry="7" />
          <path d="M32 34v28c0 4 8 7 18 7s18-3 18-7V34M32 48c0 4 8 7 18 7s18-3 18-7" />
        </g>
      );
    case "flutter":
      return (
        <g>
          <path d="M58 26 32 52l8 8 34-34Z" fill="#7DD3FC" />
          <path d="M58 47 44 61l14 14h16L60 61l14-14Z" fill="#F8FAFC" />
          <path d="m44 61 8-8 8 8-8 8Z" fill="#0EA5E9" />
        </g>
      );
    case "git":
      return (
        <g {...s}>
          <path d="M39 38v22M39 46c0 8 22 2 22 12" />
          {[
            [39, 33],
            [39, 65],
            [61, 63],
          ].map(([x, y]) => (
            <circle key={`${x}-${y}`} cx={x} cy={y} r="5" fill="#0B1224" />
          ))}
        </g>
      );
  }
}

/** Layered isometric hexagonal emblem in each language's brand accent. */
export function LangEmblem({ id, size = 64 }: { id: TrackId; size?: number }) {
  const uid = useId();
  const t = TRACK_MAP[id];
  return (
    <svg width={size} height={size} viewBox="0 0 100 108" aria-hidden="true" className="emblem shrink-0" style={{ filter: `drop-shadow(0 8px 16px ${t.accent}45)` }}>
      <defs>
        <linearGradient id={`${uid}f`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={t.accent} stopOpacity=".55" />
          <stop offset="1" stopColor="#0B1224" />
        </linearGradient>
        <linearGradient id={`${uid}e`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.accent} />
          <stop offset="1" stopColor={t.accent2} />
        </linearGradient>
      </defs>
      <path d="M50 14 90 36v40L50 104 10 76V36Z" fill="#050A16" stroke={t.accent} strokeOpacity=".3" />
      <path d="M10 68 50 90l40-22v8L50 104 10 76Z" fill={t.accent} opacity=".22" />
      <path d="M50 4 90 26v44L50 92 10 70V26Z" fill="#0B1224" />
      <path d="M50 4 90 26v44L50 92 10 70V26Z" fill={`url(#${uid}f)`} stroke={`url(#${uid}e)`} strokeWidth="2.2" />
      <path d="M50 11 83 29.5v37L50 85 17 66.5v-37Z" fill="none" stroke="#F8FAFC" strokeOpacity=".12" />
      <Glyph id={id} />
    </svg>
  );
}

/** Dark-glass isometric illustration used by onboarding. */
export function TrackArt({ goal }: { goal: Goal }) {
  const icons: Record<Goal, string> = {
    web: "M48 27 40 34l8 7M72 27l8 7-8 7M65 22 55 46",
    python: "M60 20a14 14 0 1 0 .1 0M60 27v14M53 34h14M46 34H36M74 34h10M60 20V12",
    mobile: "M50 14h20a3 3 0 0 1 3 3v34a3 3 0 0 1-3 3H50a3 3 0 0 1-3-3V17a3 3 0 0 1 3-3ZM56 48h8",
    cs: "M60 18v10M60 28 44 42M60 28l16 14M60 14a4 4 0 1 0 .1 0M44 42a4 4 0 1 0 .1 0M76 42a4 4 0 1 0 .1 0",
    all: "M60 14 78 24v20L60 54 42 44V24ZM60 34V14M60 34l18 10M60 34 42 44",
  };
  return (
    <svg viewBox="0 0 120 90" className="h-16 w-24 shrink-0" aria-hidden="true">
      <path d="m60 52 46 17-46 17-46-17Z" fill="#3B82F6" fillOpacity=".12" stroke="#3B82F6" strokeOpacity=".5" />
      <path d="m60 43 46 17-46 17-46-17Z" fill="#0B1224" fillOpacity=".75" stroke="#38BDF8" strokeOpacity=".35" />
      <path d="M32 60h16l8 4h20M60 50v6" stroke="#22D3EE" strokeOpacity=".5" fill="none" />
      <rect x="30" y="6" width="60" height="56" rx="10" fill="#0B1224" fillOpacity=".82" stroke="#22D3EE" strokeOpacity=".45" />
      <path d={icons[goal]} fill="none" stroke="#67E8F9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="90" cy="62" r="2.5" fill="#10B981" />
      <circle cx="28" cy="56" r="2" fill="#22D3EE" />
    </svg>
  );
}
