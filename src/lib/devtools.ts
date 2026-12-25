/* Pure utilities behind the Dev Lab. */

export interface JsonError {
  message: string;
  line: number;
  column: number;
}

/** Strict JSON scanner that reports the exact error position (browser messages differ too much). */
export function findJsonError(src: string): JsonError | null {
  let i = 0;
  class Fail extends Error {}
  const fail = (msg: string): never => {
    throw new Fail(msg);
  };
  const ws = () => {
    while (i < src.length && " \t\r\n".includes(src[i])) i++;
  };
  const shown = () => (i >= src.length ? "نهاية النص" : `«${src[i]}»`);
  const string = () => {
    i++;
    while (i < src.length) {
      const c = src[i];
      if (c === '"') {
        i++;
        return;
      }
      if (c === "\\") {
        const e = src[i + 1];
        if (e === "u") {
          if (!/^[0-9a-fA-F]{4}$/.test(src.slice(i + 2, i + 6))) fail("تسلسل \\u غير صالح");
          i += 6;
          continue;
        }
        if (!e || !'"\\/bfnrt'.includes(e)) fail("رمز هروب غير صالح داخل النص");
        i += 2;
        continue;
      }
      if (c < " ") fail("سطر جديد أو محرف تحكم داخل النص، هل نسيت علامة الإغلاق؟");
      i++;
    }
    fail("نص غير مغلق، تنقصه علامة \"");
  };
  const value = (depth: number) => {
    if (depth > 500) fail("التداخل عميق جداً");
    ws();
    const c = src[i];
    if (c === "{" || c === "[") {
      const close = c === "{" ? "}" : "]";
      i++;
      ws();
      if (src[i] === close) {
        i++;
        return;
      }
      for (;;) {
        ws();
        if (c === "{") {
          if (src[i] !== '"') fail(`المتوقع اسم خاصية بين علامتي تنصيص مزدوجتين، لكن وُجد ${shown()}`);
          string();
          ws();
          if (src[i] !== ":") fail(`المتوقع «:» بعد اسم الخاصية، لكن وُجد ${shown()}`);
          i++;
        }
        value(depth + 1);
        ws();
        if (src[i] === ",") {
          i++;
          ws();
          if (src[i] === close) fail("فاصلة زائدة قبل قوس الإغلاق");
          continue;
        }
        if (src[i] === close) {
          i++;
          return;
        }
        fail(`المتوقع «,» أو «${close}»، لكن وُجد ${shown()}`);
      }
    }
    if (c === '"') return string();
    const m = /^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(src.slice(i, i + 400));
    if (!m) fail(`قيمة غير متوقعة: ${shown()}`);
    else i += m[0].length;
  };

  try {
    value(0);
    ws();
    if (i < src.length) fail(`محتوى زائد بعد نهاية JSON: ${shown()}`);
    return null;
  } catch (e) {
    if (!(e instanceof Fail)) throw e;
    const before = src.slice(0, i).split("\n");
    return { message: e.message, line: before.length, column: before[before.length - 1].length + 1 };
  }
}

export type RGB = [number, number, number];

export function hexToRgb(hex: string): RGB | null {
  let h = hex.trim().replace(/^#/, "");
  if (/^[0-9a-f]{3}$/i.test(h)) h = [...h].map((c) => c + c).join("");
  if (!/^[0-9a-f]{6}$/i.test(h)) return null;
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as RGB;
}

export function rgbToHsl([r, g, b]: RGB): RGB {
  const [x, y, z] = [r / 255, g / 255, b / 255];
  const max = Math.max(x, y, z);
  const min = Math.min(x, y, z);
  const l = (max + min) / 2;
  const d = max - min;
  let h = 0;
  let s = 0;
  if (d) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = max === x ? ((y - z) / d) % 6 : max === y ? (z - x) / d + 2 : (x - y) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
}

export function luminance(rgb: RGB) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: RGB, b: RGB) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

export function toBase64(text: string) {
  let bin = "";
  new TextEncoder().encode(text).forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}

export function fromBase64(b64: string) {
  const bin = atob(b64.replace(/\s/g, ""));
  return new TextDecoder("utf-8", { fatal: true }).decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function randomInt(max: number) {
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= limit);
  return buf[0] % max;
}

export function uuidV4() {
  const b = crypto.getRandomValues(new Uint8Array(16));
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export const CHARSETS = {
  lower: "abcdefghijkmnopqrstuvwxyz",
  upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
  digits: "23456789",
  symbols: "!@#$%^&*()-_=+[]{}?",
};

export function password(length: number, sets: string[]) {
  if (!sets.length) return "";
  const all = sets.join("");
  const chars = sets.map((s) => s[randomInt(s.length)]);
  while (chars.length < length) chars.push(all[randomInt(all.length)]);
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}
