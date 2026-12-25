export const CERT_W = 1600;
export const CERT_H = 1130;

export interface CertificateData {
  name: string;
  trackName: string;
  trackArabic: string;
  accent: string;
  date: string; // yyyy-mm-dd
  courses: number;
  hours: number;
  preview: boolean;
}

export function serialFor(name: string, track: string, date: string) {
  let h = 2166136261;
  for (const ch of `${name}|${track}|${date}`) h = Math.imul(h ^ ch.codePointAt(0)!, 16777619);
  const s = (h >>> 0).toString(16).toUpperCase().padStart(8, "0");
  return `NWH-${date.slice(0, 4)}-${s.slice(0, 4)}-${s.slice(4)}`;
}

export const arabicDate = (iso: string) => {
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat("ar-EG", { day: "numeric", month: "long", year: "numeric" }).format(d);
};

async function ensureFonts() {
  const sample = "شهادة إتمام NAWAH 0123";
  await Promise.all(
    ["900 70px Cairo", "700 40px Cairo", "400 28px 'IBM Plex Sans Arabic'", "600 24px 'JetBrains Mono'"].map((f) => document.fonts.load(f, sample).catch(() => [])),
  );
  await document.fonts.ready;
}

export async function drawCertificate(canvas: HTMLCanvasElement, data: CertificateData, isStale: () => boolean = () => false) {
  await ensureFonts();
  if (isStale()) return;
  canvas.width = CERT_W;
  canvas.height = CERT_H;
  const c = canvas.getContext("2d");
  if (!c) return;
  const W = CERT_W;
  const H = CERT_H;

  const bg = c.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#03060E");
  bg.addColorStop(0.55, "#09142D");
  bg.addColorStop(1, "#03060E");
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);

  c.strokeStyle = "rgba(56,189,248,0.06)";
  c.lineWidth = 1;
  c.beginPath();
  for (let x = 0; x <= W; x += 40) {
    c.moveTo(x + 0.5, 0);
    c.lineTo(x + 0.5, H);
  }
  for (let y = 0; y <= H; y += 40) {
    c.moveTo(0, y + 0.5);
    c.lineTo(W, y + 0.5);
  }
  c.stroke();

  const glow = c.createRadialGradient(W / 2, 430, 0, W / 2, 430, 620);
  glow.addColorStop(0, "rgba(34,211,238,0.13)");
  glow.addColorStop(1, "rgba(34,211,238,0)");
  c.fillStyle = glow;
  c.fillRect(0, 0, W, H);

  const platinum = c.createLinearGradient(0, 0, W, H);
  ["#E2E8F0", "#22D3EE", "#94A3B8", "#3B82F6", "#E2E8F0"].forEach((col, i) => platinum.addColorStop(i / 4, col));
  c.strokeStyle = platinum;
  c.lineWidth = 4;
  c.strokeRect(36, 36, W - 72, H - 72);
  c.lineWidth = 1.2;
  c.strokeRect(54, 54, W - 108, H - 108);

  // circuit traces in the four corners
  for (const [ox, oy, sx, sy] of [
    [54, 54, 1, 1],
    [W - 54, 54, -1, 1],
    [54, H - 54, 1, -1],
    [W - 54, H - 54, -1, -1],
  ]) {
    c.save();
    c.translate(ox, oy);
    c.scale(sx, sy);
    c.strokeStyle = "#22D3EE";
    c.fillStyle = "#22D3EE";
    c.lineWidth = 2;
    for (const pts of [
      [[0, 30], [60, 30], [90, 60], [210, 60]],
      [[30, 0], [30, 90], [60, 120], [60, 190]],
      [[0, 70], [20, 70], [110, 160]],
      [[100, 0], [130, 30], [270, 30]],
    ]) {
      c.beginPath();
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
      const [ex, ey] = pts[pts.length - 1];
      c.beginPath();
      c.arc(ex, ey, 5, 0, Math.PI * 2);
      c.fill();
    }
    c.restore();
  }

  const hex = (cx: number, cy: number, r: number) => {
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 2;
      if (i) c.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      else c.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    }
    c.closePath();
  };
  hex(W / 2, 148, 56);
  c.fillStyle = "#0B1224";
  c.fill();
  c.strokeStyle = platinum;
  c.lineWidth = 4;
  c.stroke();
  c.save();
  c.translate(W / 2, 148);
  c.rotate(Math.PI / 4);
  c.fillStyle = "#22D3EE";
  c.fillRect(-20, -20, 40, 40);
  c.restore();
  c.fillStyle = "#F8FAFC";
  c.beginPath();
  c.arc(W / 2, 148, 8, 0, Math.PI * 2);
  c.fill();

  const text = (t: string, x: number, y: number, font: string, color: string, dir: CanvasDirection = "rtl", max = 1280) => {
    c.direction = dir;
    c.font = font;
    c.fillStyle = color;
    c.textAlign = "center";
    c.textBaseline = "alphabetic";
    c.fillText(t, x, y, max);
  };
  const cairo = "Cairo, sans-serif";
  const plex = "'IBM Plex Sans Arabic', Cairo, sans-serif";
  const mono = "'JetBrains Mono', monospace";

  text("NAWAH DEV ECOSYSTEM", W / 2, 248, `600 22px ${mono}`, "#67E8F9", "ltr");
  text("شهادة إتمام مسار برمجي", W / 2, 342, `900 68px ${cairo}`, "#F8FAFC");
  text("تشهد منصة نَـواة بأن", W / 2, 424, `400 30px ${plex}`, "#94A3B8");
  text(data.name, W / 2, 530, `900 76px ${cairo}`, "#67E8F9", "rtl", 1100);
  const line = c.createLinearGradient(400, 0, 1200, 0);
  line.addColorStop(0, "rgba(34,211,238,0)");
  line.addColorStop(0.5, "#22D3EE");
  line.addColorStop(1, "rgba(34,211,238,0)");
  c.fillStyle = line;
  c.fillRect(400, 564, 800, 2);
  text("قد أتمّ بنجاح جميع دروس مسار", W / 2, 630, `400 30px ${plex}`, "#94A3B8");
  text(data.trackName, W / 2, 718, `900 62px ${cairo}`, "#F8FAFC", "ltr");
  c.fillStyle = data.accent;
  c.fillRect(W / 2 - 60, 742, 120, 5);
  text(data.trackArabic, W / 2, 796, `700 30px ${cairo}`, "#CBD5E1");
  const courses = data.courses === 1 ? "كورس واحد" : `${data.courses} كورسات`;
  text(`${courses}، بإجمالي ${data.hours} ساعة تقريباً من المحتوى، مع اجتياز اختبار الإتقان`, W / 2, 846, `400 25px ${plex}`, "#94A3B8");

  text("تاريخ الإتمام", 1260, 950, `400 22px ${plex}`, "#64748B");
  text(arabicDate(data.date), 1260, 992, `700 30px ${cairo}`, "#F8FAFC", "rtl", 340);
  text("الرقم التسلسلي", 340, 950, `400 22px ${plex}`, "#64748B");
  text(data.preview ? "NWH-PREVIEW" : serialFor(data.name, data.trackName, data.date), 340, 992, `600 24px ${mono}`, "#E2E8F0", "ltr", 360);
  text("شهادة تعلّم ذاتي من منصة نواة، وليست اعتماداً أكاديمياً أو مهنياً", W / 2, 1046, `400 20px ${plex}`, "#64748B");

  if (data.preview) {
    c.save();
    c.translate(W / 2, H / 2 + 40);
    c.rotate(-0.36);
    text("نموذج معاينة", 0, 40, `900 190px ${cairo}`, "rgba(148,163,184,0.16)");
    c.restore();
  }
}
