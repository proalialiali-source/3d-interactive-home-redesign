import type { TrackId } from "../types";

export interface Question {
  q: string;
  options: string[];
  answer: number;
  why: string;
}

export const QUIZZES: Record<TrackId, Question[]> = {
  python: [
    { q: "ما ناتج len([1, 2, 3]) في بايثون؟", options: ["2", "3", "6"], answer: 1, why: "الدالة len تعيد عدد العناصر." },
    { q: "أي هيكل بيانات يخزن أزواج مفتاح وقيمة؟", options: ["list", "tuple", "dict"], answer: 2, why: "القاموس dict يربط كل مفتاح بقيمة." },
    { q: "كيف تُحدَّد كتل الكود في بايثون؟", options: ["بالأقواس المعقوفة", "بالمسافة البادئة", "بالفاصلة المنقوطة"], answer: 1, why: "المسافة البادئة جزء من قواعد اللغة." },
  ],
  html: [
    { q: "أي وسم يمثل المحتوى الرئيسي للصفحة؟", options: ["<main>", "<div>", "<span>"], answer: 0, why: "main عنصر دلالي للمحتوى الأساسي." },
    { q: "أي خاصية CSS تجعل العنصر حاوية Flexbox؟", options: ["position: flex", "display: flex", "float: flex"], answer: 1, why: "display: flex يفعّل تخطيط Flexbox." },
    { q: "ما فائدة خاصية alt في الصور؟", options: ["تكبير الصورة", "نص بديل يصف الصورة", "تحديد لون الإطار"], answer: 1, why: "تساعد قارئات الشاشة وتظهر عند تعذر التحميل." },
  ],
  javascript: [
    { q: "ما ناتج typeof []؟", options: ["\"array\"", "\"object\"", "\"list\""], answer: 1, why: "المصفوفات كائنات، ولفحصها استخدم Array.isArray." },
    { q: "أي مقارنة لا تحوّل الأنواع ضمنياً؟", options: ["==", "===", "="], answer: 1, why: "=== تقارن القيمة والنوع معاً." },
    { q: "ماذا تعيد دالة async دائماً؟", options: ["Promise", "Array", "undefined فقط"], answer: 0, why: "دوال async تغلّف نتيجتها في Promise." },
  ],
  react: [
    { q: "أي Hook يحفظ حالة داخل المكوّن؟", options: ["useState", "useClass", "useHTML"], answer: 0, why: "useState يعيد القيمة ودالة تحديثها." },
    { q: "لماذا نضيف key لعناصر القوائم؟", options: ["للتنسيق", "لمساعدة React على تمييز العناصر", "لتشفير البيانات"], answer: 1, why: "المفتاح الثابت يحافظ على هوية كل عنصر." },
    { q: "كيف تنتقل البيانات من الأب إلى الابن؟", options: ["عبر props", "عبر CSS", "عبر localStorage فقط"], answer: 0, why: "الخصائص props هي الطريق الأساسي." },
  ],
  cpp: [
    { q: "ماذا يخزن المؤشر؟", options: ["عنوان في الذاكرة", "نصاً فقط", "اسم الملف"], answer: 0, why: "المؤشر يحمل عنوان متغير آخر." },
    { q: "أي معامل يعطي عنوان المتغير؟", options: ["*", "&", "#"], answer: 1, why: "المعامل & يعيد العنوان." },
    { q: "أي حاوية STL هي مصفوفة ديناميكية؟", options: ["vector", "map", "stack"], answer: 0, why: "vector يتمدد حجمه عند الإضافة." },
  ],
  java: [
    { q: "ما الذي يشغّل كود جافا المترجم (bytecode)؟", options: ["JVM", "المتصفح", "CSS"], answer: 0, why: "آلة جافا الافتراضية تنفذ الـ bytecode." },
    { q: "أي كلمة تستخدم لوراثة صنف؟", options: ["implements", "extends", "inherits"], answer: 1, why: "extends للأصناف وimplements للواجهات." },
    { q: "كيف تقارن محتوى نصين؟", options: ["a == b", "a.equals(b)", "a = b"], answer: 1, why: "equals تقارن المحتوى بينما == تقارن المرجع." },
  ],
  sql: [
    { q: "أي أمر يسترجع البيانات؟", options: ["GET", "SELECT", "FETCHALL"], answer: 1, why: "SELECT أمر القراءة في SQL." },
    { q: "أيهما يصفّي نتائج التجميع؟", options: ["WHERE", "HAVING", "ORDER BY"], answer: 1, why: "HAVING تعمل على المجموعات بعد GROUP BY." },
    { q: "أي ربط يحتفظ بكل صفوف الجدول الأيسر؟", options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN"], answer: 1, why: "LEFT JOIN يملأ غير المتطابق بـ NULL." },
  ],
  flutter: [
    { q: "ما لغة البرمجة المستخدمة في Flutter؟", options: ["Kotlin", "Dart", "Swift"], answer: 1, why: "Flutter يعتمد على Dart." },
    { q: "أي ويدجت لواجهة تتغير حالتها؟", options: ["StatelessWidget", "StatefulWidget", "Container فقط"], answer: 1, why: "StatefulWidget يملك State قابلة للتحديث." },
    { q: "ماذا يفعل Hot Reload؟", options: ["يعيد تشغيل الهاتف", "يحقن التعديلات دون فقدان الحالة", "ينشر التطبيق"], answer: 1, why: "يسرّع دورة التطوير كثيراً." },
  ],
  git: [
    { q: "أي أمر يسجل التغييرات المجهزة في التاريخ؟", options: ["git commit", "git add", "git status"], answer: 0, why: "add يجهّز، وcommit يسجل." },
    { q: "أي أمر يحفظ التعديلات مؤقتاً دون إيداع؟", options: ["git stash", "git reset --hard", "git clone"], answer: 0, why: "stash يخزنها لتسترجعها لاحقاً." },
    { q: "أيهما أكثر أماناً للتراجع في فرع مشترك؟", options: ["git revert", "git push --force", "حذف المجلد"], answer: 0, why: "revert يضيف إيداعاً عكسياً دون تغيير التاريخ." },
  ],
};
