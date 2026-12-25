import { useState } from "react";

/** HD YouTube thumbnail with mqdefault fallback over a dark blueprint backdrop (never a white box). */
export function Thumbnail({ videoId, alt, className = "" }: { videoId: string; alt: string; className?: string }) {
  const [stage, setStage] = useState(0);
  const src = `https://img.youtube.com/vi/${videoId}/${stage === 0 ? "hqdefault" : "mqdefault"}.jpg`;
  return (
    <div className={`blueprint-bg absolute inset-0 bg-[#04070F] ${className}`}>
      {stage < 2 && (
        <img
          key={src}
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          className="h-full w-full object-cover"
          onError={() => setStage((s) => s + 1)}
          onLoad={(e) => {
            // YouTube answers missing sizes with a 120px grey placeholder
            if (e.currentTarget.naturalWidth <= 120) setStage((s) => s + 1);
          }}
        />
      )}
    </div>
  );
}
