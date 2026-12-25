import type { Track, TrackId } from "../types";

export const MODULE_CODES: Record<TrackId, string> = {
  python: "PY",
  html: "HT",
  javascript: "JS",
  react: "RX",
  cpp: "CP",
  java: "JV",
  sql: "DB",
  flutter: "FL",
  git: "GT",
};

export const FACE_W = 768;
export const FACE_H = 992;

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

/** Deterministic noise so each chip keeps the same circuit layout between redraws. */
function seeded(seed: number) {
  let s = seed * 9973 + 17;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function hexPath(g: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 3;
    g[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  g.closePath();
}

/** Same vector glyphs as <LangEmblem/>, drawn in its 100×108 coordinate space. */
function drawGlyph(g: CanvasRenderingContext2D, id: TrackId) {
  const stroke = (d: string, w = 3.2, color = "#F8FAFC") => {
    g.strokeStyle = color;
    g.lineWidth = w;
    g.stroke(new Path2D(d));
  };
  const fill = (d: string, color: string) => {
    g.fillStyle = color;
    g.fill(new Path2D(d));
  };
  const dot = (x: number, y: number, r: number, color: string) => {
    g.fillStyle = color;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  };
  const text = (t: string, size: number) => {
    g.fillStyle = "#F8FAFC";
    g.font = `700 ${size}px "JetBrains Mono", monospace`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(t, 50, 49);
  };
  g.lineCap = "round";
  g.lineJoin = "round";

  switch (id) {
    case "python":
      fill("M50 27c-9 0-11 4-11 8v6h12v3H33c-6 0-7 5-7 9s2 9 8 9h5v-8c0-4 3-6 7-6h11c3 0 5-2 5-5v-8c0-5-4-8-12-8Z", "#60A5FA");
      fill("M50 70c9 0 11-4 11-8v-6H49v-3h18c6 0 7-5 7-9s-2-9-8-9h-5v8c0 4-3 6-7 6H43c-3 0-5 2-5 5v8c0 5 4 8 12 8Z", "#FACC15");
      dot(44, 33, 2, "#0B1224");
      dot(56, 64, 2, "#0B1224");
      break;
    case "html":
      stroke("M39 37 28 48l11 11M61 37l11 11-11 11M55 32 45 64", 3.6);
      break;
    case "javascript":
      text("JS", 28);
      break;
    case "react":
      for (const r of [0, 60, 120]) {
        g.strokeStyle = "#F8FAFC";
        g.lineWidth = 2.4;
        g.beginPath();
        g.ellipse(50, 48, 25, 9.5, (r * Math.PI) / 180, 0, Math.PI * 2);
        g.stroke();
      }
      dot(50, 48, 4.5, "#22D3EE");
      break;
    case "cpp":
      text("C++", 23);
      break;
    case "java":
      stroke("M34 48h28v7a12 12 0 0 1-12 12h-4a12 12 0 0 1-12-12ZM62 50h3a6 6 0 0 1 0 12h-5M33 73h32");
      stroke("M43 28c-5 5 5 8 0 13M53 28c-5 5 5 8 0 13", 3.2, "#FB923C");
      break;
    case "sql":
      stroke("M32 34a18 7 0 1 0 36 0a18 7 0 1 0-36 0M32 34v28c0 4 8 7 18 7s18-3 18-7V34M32 48c0 4 8 7 18 7s18-3 18-7", 2.8);
      break;
    case "flutter":
      fill("M58 26 32 52l8 8 34-34Z", "#7DD3FC");
      fill("M58 47 44 61l14 14h16L60 61l14-14Z", "#F8FAFC");
      fill("m44 61 8-8 8 8-8 8Z", "#0EA5E9");
      break;
    case "git":
      stroke("M39 38v22M39 46c0 8 22 2 22 12");
      for (const [x, y] of [
        [39, 33],
        [39, 65],
        [61, 63],
      ]) {
        dot(x, y, 5, "#0B1224");
        stroke(`M${x - 5} ${y}a5 5 0 1 0 10 0a5 5 0 1 0-10 0`);
      }
      break;
  }
}

/** Floating glossy emblem (transparent background) that sits in front of the chip face. */
export function drawEmblem(track: Track) {
  const [c, g] = canvas(512, 512);
  const k = 512 / 108;
  g.translate((512 - 100 * k) / 2, 0);
  g.scale(k, k);

  const edge = g.createLinearGradient(10, 8, 90, 92);
  edge.addColorStop(0, track.accent);
  edge.addColorStop(1, track.accent2);

  const hex = new Path2D("M50 8 88 29v43L50 93 12 72V29Z");
  g.save();
  g.shadowColor = track.accent;
  g.shadowBlur = 34;
  g.fillStyle = "#081022";
  g.fill(hex);
  g.restore();

  const body = g.createLinearGradient(12, 8, 88, 93);
  body.addColorStop(0, `${track.accent}b0`);
  body.addColorStop(0.55, `${track.accent}22`);
  body.addColorStop(1, "#050a16");
  g.fillStyle = body;
  g.fill(hex);
  g.lineWidth = 2.6;
  g.strokeStyle = edge;
  g.stroke(hex);
  g.lineWidth = 0.7;
  g.strokeStyle = "rgba(248,250,252,.28)";
  g.stroke(new Path2D("M50 14 83 32v37L50 87 17 69V32Z"));

  // gloss
  g.save();
  g.clip(hex);
  const gloss = g.createLinearGradient(0, 8, 0, 52);
  gloss.addColorStop(0, "rgba(255,255,255,.3)");
  gloss.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gloss;
  g.beginPath();
  g.ellipse(36, 12, 62, 36, -0.35, 0, Math.PI * 2);
  g.fill();
  g.restore();

  g.translate(0, 2);
  g.shadowColor = "rgba(0,0,0,.6)";
  g.shadowBlur = 10;
  g.shadowOffsetY = 8;
  drawGlyph(g, track.id);
  return c;
}

/** Chip face: sapphire-dark substrate, circuit traces, die socket, engraved labels. */
export function drawFace(track: Track, index: number, footer: string) {
  const [c, g] = canvas(FACE_W, FACE_H);
  const rnd = seeded(index + 1);

  const base = g.createLinearGradient(0, 0, FACE_W, FACE_H);
  base.addColorStop(0, "#111d38");
  base.addColorStop(0.5, "#070d1d");
  base.addColorStop(1, "#0b142a");
  g.fillStyle = base;
  g.fillRect(0, 0, FACE_W, FACE_H);

  const cx = FACE_W / 2;
  const cy = FACE_H * 0.43;
  const glow = g.createRadialGradient(cx, cy, 20, cx, cy, 480);
  glow.addColorStop(0, `${track.accent}66`);
  glow.addColorStop(0.55, `${track.accent}14`);
  glow.addColorStop(1, `${track.accent}00`);
  g.fillStyle = glow;
  g.fillRect(0, 0, FACE_W, FACE_H);

  // blueprint grid
  g.strokeStyle = "rgba(125,211,252,.07)";
  g.lineWidth = 1;
  for (let x = 0; x <= FACE_W; x += 48) g.strokeRect(x, 0, 0.1, FACE_H);
  for (let y = 0; y <= FACE_H; y += 48) g.strokeRect(0, y, FACE_W, 0.1);

  // 45° circuit traces running from the die socket to the edges
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + rnd() * 0.15;
    let x = cx + Math.cos(a) * 215;
    let y = cy + Math.sin(a) * 215;
    g.beginPath();
    g.moveTo(x, y);
    const horizontal = Math.abs(Math.cos(a)) > Math.abs(Math.sin(a));
    const sx = Math.sign(Math.cos(a)) || 1;
    const sy = Math.sign(Math.sin(a)) || 1;
    const run = 30 + rnd() * 70;
    if (horizontal) x += sx * run;
    else y += sy * run;
    g.lineTo(x, y);
    const diag = 20 + rnd() * 60;
    x += sx * diag;
    y += sy * diag;
    g.lineTo(x, y);
    if (horizontal) x += sx * rnd() * 110;
    else y += sy * rnd() * 110;
    g.lineTo(x, y);
    const hot = rnd() > 0.55;
    g.strokeStyle = hot ? `${track.accent}cc` : `${track.accent}55`;
    g.lineWidth = hot ? 3 : 2;
    g.stroke();
    g.beginPath();
    g.arc(x, y, hot ? 7 : 5, 0, Math.PI * 2);
    g.fillStyle = "#050a16";
    g.fill();
    g.stroke();
  }

  // die socket
  hexPath(g, cx, cy, 232);
  g.fillStyle = "rgba(4,8,18,.82)";
  g.fill();
  g.strokeStyle = `${track.accent}88`;
  g.lineWidth = 3;
  g.stroke();
  g.setLineDash([4, 12]);
  hexPath(g, cx, cy, 256);
  g.strokeStyle = `${track.accent2}77`;
  g.stroke();
  g.setLineDash([]);

  // header
  g.direction = "ltr";
  g.textBaseline = "middle";
  g.textAlign = "left";
  g.font = `600 30px "JetBrains Mono", monospace`;
  g.fillStyle = "rgba(186,230,253,.75)";
  g.fillText(`MOD-0${index + 1} // ${MODULE_CODES[track.id]}`, 48, 62);
  g.fillStyle = track.accent2;
  g.shadowColor = track.accent2;
  g.shadowBlur = 18;
  g.fillRect(FACE_W - 100, 52, 52, 16);
  g.shadowBlur = 0;

  // name plate
  g.textAlign = "center";
  let size = 82;
  do {
    g.font = `700 ${size}px "JetBrains Mono", monospace`;
    size -= 2;
  } while (g.measureText(track.name).width > FACE_W - 90);
  g.fillStyle = "#f8fafc";
  g.shadowColor = track.accent;
  g.shadowBlur = 24;
  g.fillText(track.name, cx, FACE_H - 190);
  g.shadowBlur = 0;

  const bar = g.createLinearGradient(160, 0, FACE_W - 160, 0);
  bar.addColorStop(0, track.accent);
  bar.addColorStop(1, track.accent2);
  g.fillStyle = bar;
  g.fillRect(cx - 120, FACE_H - 128, 240, 6);

  g.font = `500 28px "JetBrains Mono", monospace`;
  g.fillStyle = "rgba(203,213,225,.75)";
  g.fillText(footer, cx, FACE_H - 78);

  // metallic sheen
  const sheen = g.createLinearGradient(0, 0, FACE_W, FACE_H * 0.8);
  sheen.addColorStop(0.18, "rgba(255,255,255,0)");
  sheen.addColorStop(0.32, "rgba(224,242,254,.1)");
  sheen.addColorStop(0.42, "rgba(255,255,255,0)");
  sheen.addColorStop(0.6, "rgba(255,255,255,0)");
  sheen.addColorStop(0.66, "rgba(224,242,254,.045)");
  sheen.addColorStop(0.72, "rgba(255,255,255,0)");
  g.fillStyle = sheen;
  g.fillRect(0, 0, FACE_W, FACE_H);
  return c;
}

/** Radial falloff used for halos, floor pools and dust. */
export function drawGlow() {
  const [c, g] = canvas(256, 256);
  const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  r.addColorStop(0, "rgba(255,255,255,1)");
  r.addColorStop(0.35, "rgba(255,255,255,.35)");
  r.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 256, 256);
  return c;
}

/** Fade mask for the mirrored chip reflection (strong at the floor line). */
export function drawReflectionMask() {
  const [c, g] = canvas(4, 256);
  const l = g.createLinearGradient(0, 256, 0, 0);
  l.addColorStop(0, "#fff");
  l.addColorStop(0.65, "#000");
  g.fillStyle = l;
  g.fillRect(0, 0, 4, 256);
  return c;
}

export function drawObsidian() {
  const [c, g] = canvas(512, 512);
  const r = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  r.addColorStop(0, "rgba(10,20,44,.96)");
  r.addColorStop(0.45, "rgba(5,11,26,.88)");
  r.addColorStop(1, "rgba(3,6,14,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 512, 512);
  return c;
}

/** Concentric blueprint rings etched into the floor. */
export function drawRings() {
  const S = 1024;
  const [c, g] = canvas(S, S);
  const m = S / 2;
  const ring = (r: number, alpha: number, width = 2, dash: number[] = []) => {
    g.setLineDash(dash);
    g.lineWidth = width;
    g.strokeStyle = `rgba(56,189,248,${alpha})`;
    g.beginPath();
    g.arc(m, m, r, 0, Math.PI * 2);
    g.stroke();
  };
  ring(90, 0.9, 3);
  ring(112, 0.35, 10, [3, 9]);
  ring(178, 0.5);
  ring(255, 0.28, 2, [26, 14]);
  ring(340, 0.34);
  ring(354, 0.14, 14, [2, 16]);
  ring(440, 0.16);
  g.setLineDash([]);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    g.strokeStyle = `rgba(56,189,248,${i % 6 === 0 ? 0.3 : 0.1})`;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(m + Math.cos(a) * 115, m + Math.sin(a) * 115);
    g.lineTo(m + Math.cos(a) * 470, m + Math.sin(a) * 470);
    g.stroke();
  }
  // fade toward the rim
  g.globalCompositeOperation = "destination-in";
  const f = g.createRadialGradient(m, m, 80, m, m, m);
  f.addColorStop(0, "#000");
  f.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = f;
  g.fillRect(0, 0, S, S);
  return c;
}

/** Fine horizontal streaks for the brushed-titanium roughness. */
export function drawBrushed() {
  const [c, g] = canvas(256, 256);
  const rnd = seeded(42);
  g.fillStyle = "#8a8a8a";
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = Math.floor(80 + rnd() * 150);
    g.fillStyle = `rgba(${v},${v},${v},.45)`;
    g.fillRect(rnd() * 256 - 40, rnd() * 256, 30 + rnd() * 90, 1);
  }
  return c;
}
