export interface RoadmapNode {
  id: string;
  title: string;
  desc: string;
  lessonId: string;
}

export interface Roadmap {
  id: string;
  title: string;
  short: string;
  summary: string;
  nodes: RoadmapNode[];
}

export const ROADMAPS: Roadmap[] = [
  {
    id: "frontend",
    title: "مسار مطوّر واجهات الويب (Frontend Developer)",
    short: "Frontend",
    summary: "من أول وسم HTML حتى نشر تطبيق React متكامل.",
    nodes: [
      { id: "fe-1", title: "HTML الدلالي", desc: "هيكلة المحتوى والنماذج وإمكانية الوصول.", lessonId: "q3yFo-t1ykw" },
      { id: "fe-2", title: "CSS والتخطيط", desc: "نموذج الصندوق وFlexbox والألوان والخطوط.", lessonId: "Pwatx1n1Ws0" },
      { id: "fe-3", title: "التصميم المتجاوب", desc: "Grid وMedia Queries لكل الشاشات.", lessonId: "aHzw_8wWl48" },
      { id: "fe-4", title: "أساسيات JavaScript", desc: "الأنواع والدوال والمصفوفات والكائنات.", lessonId: "efz9Ylw7_qk" },
      { id: "fe-5", title: "DOM والأحداث", desc: "بناء واجهات تتفاعل مع المستخدم.", lessonId: "NKY0Fx68OlE" },
      { id: "fe-6", title: "Git وGitHub", desc: "حفظ العمل والتعاون عبر الفروع.", lessonId: "N7qWNQxFq90" },
      { id: "fe-7", title: "React والـ Hooks", desc: "المكوّنات والحالة والخصائص.", lessonId: "fJSFus0pxZI" },
      { id: "fe-8", title: "APIs وإدارة الحالة", desc: "جلب البيانات ومشاركتها بين المكوّنات.", lessonId: "nFIVU4ni9Gk" },
      { id: "fe-9", title: "مشروع ونشر", desc: "تطبيق متعدد الصفحات منشور على الإنترنت.", lessonId: "Irl-SwccVUA" },
    ],
  },
  {
    id: "backend",
    title: "مسار مطوّر الخلفية وقواعد البيانات (Backend Developer)",
    short: "Backend",
    summary: "لغة قوية، ثم قواعد البيانات وتصميمها، ثم العمل ضمن فريق.",
    nodes: [
      { id: "be-1", title: "أساسيات البرمجة", desc: "المتغيرات والشروط والحلقات ببايثون.", lessonId: "8QQdIieD4tw" },
      { id: "be-2", title: "هياكل البيانات والدوال", desc: "القوائم والقواميس وتنظيم الكود.", lessonId: "eeRw__TlgmQ" },
      { id: "be-3", title: "البرمجة الكائنية", desc: "الأصناف والوحدات والملفات.", lessonId: "ij6qQQlGKtE" },
      { id: "be-4", title: "Git وسير العمل", desc: "الفروع وحل التعارضات.", lessonId: "6NoflyMMP0U" },
      { id: "be-5", title: "أنواع قواعد البيانات", desc: "العلائقية مقابل NoSQL ومتى تختار.", lessonId: "GBeWKa1Lc6I" },
      { id: "be-6", title: "SQL وتصميم الجداول", desc: "المفاتيح والعلاقات والتطبيع.", lessonId: "N-WPYk417yE" },
      { id: "be-7", title: "الاستعلامات المتقدمة", desc: "Joins وGroup By وHaving.", lessonId: "UFsTJ1zanXU" },
      { id: "be-8", title: "لغة للأنظمة المؤسسية", desc: "جافا والبرمجة الكائنية الصارمة.", lessonId: "FwxbTGxTcVI" },
    ],
  },
  {
    id: "mobile",
    title: "مسار مطوّر تطبيقات الموبايل (Flutter Mobile Developer)",
    short: "Flutter",
    summary: "من فهم المنصة حتى تطبيق حقيقي على أندرويد وiOS.",
    nodes: [
      { id: "mo-1", title: "صورة Flutter الكاملة", desc: "لماذا Flutter وكيف يعمل.", lessonId: "7UAObj6ta1k" },
      { id: "mo-2", title: "خطة البداية", desc: "طريق واضح دون تشتت.", lessonId: "W_xC0MEB13Q" },
      { id: "mo-3", title: "Dart والـ Widgets", desc: "أول واجهات تفاعلية.", lessonId: "MDhhKLjRjuM" },
      { id: "mo-4", title: "Git للمشاريع", desc: "رفع تطبيقك وحفظ إصداراته.", lessonId: "fDkR0TDR9dI" },
      { id: "mo-5", title: "تخزين البيانات", desc: "مفاهيم قواعد البيانات للتطبيقات.", lessonId: "GBeWKa1Lc6I" },
      { id: "mo-6", title: "مشاريع حقيقية", desc: "قوائم وتنقل وبناء تطبيق كامل.", lessonId: "p4vsTv1v8Sw" },
    ],
  },
  {
    id: "ai",
    title: "مسار تحليل البيانات والذكاء الاصطناعي (Python & AI Track)",
    short: "Python & AI",
    summary: "بايثون ثم تمثيل البيانات وSQL التحليلية.",
    nodes: [
      { id: "ai-1", title: "خارطة بايثون", desc: "اعرف ما ستتعلمه ولماذا.", lessonId: "PBo_7cvzFWA" },
      { id: "ai-2", title: "أساسيات بايثون", desc: "البرمجة من الصفر.", lessonId: "8QQdIieD4tw" },
      { id: "ai-3", title: "التعمق في اللغة", desc: "الدوال والقواميس والأخطاء.", lessonId: "eeRw__TlgmQ" },
      { id: "ai-4", title: "تمثيل البيانات والـ AI", desc: "الرسوم البيانية ومساعدات الكود.", lessonId: "aM9fVRqm7XY" },
      { id: "ai-5", title: "أساسيات SQL", desc: "قراءة البيانات وتصفيتها.", lessonId: "kt0bYdAu38U" },
      { id: "ai-6", title: "التجميع والربط", desc: "دمج الجداول وتلخيصها.", lessonId: "UFsTJ1zanXU" },
      { id: "ai-7", title: "SQL التحليلية", desc: "Window Functions وCTEs.", lessonId: "0vyXvLDHskM" },
    ],
  },
];
