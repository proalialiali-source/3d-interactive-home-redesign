import { Braces, Code2, Contrast, Layers, Regex, Zap } from "lucide-react";
import type { LabId } from "../types";

export const LAB_TOOLS: { id: LabId; title: string; desc: string; keywords: string; icon: typeof Code2 }[] = [
  { id: "sandbox", title: "محرر HTML / CSS / JS الحي", desc: "اكتب وشاهد النتيجة فوراً", keywords: "sandbox html css js editor محرر", icon: Code2 },
  { id: "json", title: "منسّق وفاحص JSON", desc: "تنسيق وضغط وكشف الأخطاء", keywords: "json formatter validator minify", icon: Braces },
  { id: "regex", title: "مختبر التعبيرات النمطية", desc: "جرّب Regex مع تظليل مباشر", keywords: "regex regexp تعبير نمطي", icon: Regex },
  { id: "glass", title: "مولّد Glassmorphism & Gradients", desc: "استوديو CSS بمعاينة حية", keywords: "glass gradient css tailwind زجاج تدرج", icon: Layers },
  { id: "color", title: "محوّل الألوان وفاحص التباين", desc: "HEX / RGB / HSL ومعيار WCAG", keywords: "color contrast wcag hex rgb hsl لون تباين", icon: Contrast },
  { id: "quick", title: "أدوات سريعة", desc: "Base64 وURL وUUID وكلمات المرور", keywords: "base64 url encode decode uuid password كلمة مرور", icon: Zap },
];
