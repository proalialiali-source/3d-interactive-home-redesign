import type { Track, TrackId } from "../types";

export const TRACKS: Track[] = [
  {
    id: "python",
    name: "Python",
    arabicName: "لغة بايثون — البرمجة والبيانات والذكاء الاصطناعي",
    description: "لغة بصياغة قريبة من اللغة الطبيعية، مناسبة كبداية أولى، وتفتح لك أبواب البيانات والأتمتة والذكاء الاصطناعي.",
    categories: ["data", "cs"],
    difficulty: "سهل للبداية",
    accent: "#3B82F6",
    accent2: "#FACC15",
    fileName: "main.py",
    starterLang: "py",
    starter: `def greet(name: str) -> str:
    return f"أهلاً {name}، جاهز للكود؟"

skills = ["variables", "loops", "functions"]

for i, skill in enumerate(skills, start=1):
    print(i, skill)

print(greet("يا مبرمج"))`,
    compare: {
      difficulty: 1,
      speed: 2,
      speedNote: "لغة مفسّرة، أبطأ في الحسابات المباشرة وتعتمد على مكتبات مكتوبة بـ C للسرعة",
      uses: "تحليل البيانات، الذكاء الاصطناعي، الأتمتة، خوادم الويب",
      frameworks: "Django, FastAPI, pandas, PyTorch",
      firstProject: "برنامج لإدارة المصروفات يحفظ البيانات في ملف CSV",
    },
    lessons: [
      {
        videoId: "8QQdIieD4tw",
        title: "أساسيات البرمجة من الصفر بلغة بايثون في ساعة",
        instructor: "Codezilla",
        duration: "1:02:06",
        stage: "المرحلة 1 — الانطلاقة",
        takeaways: [
          "المتغير اسم يشير إلى قيمة، ونوع القيمة يتحدد تلقائياً أثناء التشغيل.",
          "المسافة البادئة في بايثون جزء من قواعد اللغة وليست للتنسيق فقط.",
          "الشرط والحلقة هما أساس أي منطق برمجي ستكتبه لاحقاً.",
        ],
        challenge: "اكتب برنامجاً يطلب من المستخدم عمره ويخبره بعدد الأشهر والأيام التقريبية التي عاشها.",
        lang: "py",
        code: `age = int(input("كم عمرك؟ "))

if age < 0:
    print("العمر غير صحيح")
else:
    print("الأشهر:", age * 12)
    print("الأيام:", age * 365)`,
      },
      {
        videoId: "PBo_7cvzFWA",
        title: "خارطة طريق تعلم بايثون بشكل صحيح",
        instructor: "غريب الشيخ || Ghareeb Elshaikh",
        duration: "12:43",
        stage: "المرحلة 1 — الانطلاقة",
        takeaways: [
          "ابدأ بالأساسيات ثم اختر تخصصاً واحداً بدلاً من القفز بين المجالات.",
          "المشاريع الصغيرة المتكررة أنفع من مشاهدة ساعات طويلة دون تطبيق.",
          "تعلّم قراءة التوثيق الرسمي مهارة ترافقك طوال مسيرتك.",
        ],
        challenge: "اكتب خطة أسبوعية من 4 أسابيع: لكل أسبوع موضوع واحد ومشروع صغير يثبت أنك فهمته.",
        lang: "py",
        code: `roadmap = {
    "week 1": "variables & conditions",
    "week 2": "loops & lists",
    "week 3": "functions & dicts",
    "week 4": "files & a mini project",
}

for week, topic in roadmap.items():
    print(f"{week}: {topic}")`,
      },
      {
        videoId: "eeRw__TlgmQ",
        title: "تعلم بايثون بالكامل في فيديو واحد للمبتدئين",
        instructor: "Abdelrahman Gamal",
        duration: "2:35:01",
        stage: "المرحلة 2 — التأسيس الكامل",
        takeaways: [
          "القوائم والقواميس هي أكثر هياكل البيانات استخداماً في بايثون.",
          "الدوال تقسّم المشكلة إلى أجزاء صغيرة قابلة للاختبار وإعادة الاستخدام.",
          "التعامل مع الأخطاء عبر try / except يمنع توقف البرنامج المفاجئ.",
        ],
        challenge: "ابنِ دفتر أسماء وأرقام يدعم الإضافة والبحث والحذف باستخدام قاموس.",
        lang: "py",
        code: `contacts: dict[str, str] = {}

def add(name, phone):
    contacts[name] = phone

def find(name):
    return contacts.get(name, "غير موجود")

add("سارة", "01012345678")
print(find("سارة"))`,
      },
      {
        videoId: "aM9fVRqm7XY",
        title: "كورس بايثون كامل من الصفر وتمثيل البيانات وكتابة الكود بالذكاء الاصطناعي",
        instructor: "فيزياء ورياضيات ببساطة",
        duration: "2:40:29",
        stage: "المرحلة 3 — البيانات والتطبيق",
        takeaways: [
          "رسم البيانات يكشف الأنماط التي لا تظهر في الجداول.",
          "مساعد الذكاء الاصطناعي يسرّع الكتابة، لكن مراجعة الكود وفهمه مسؤوليتك.",
          "صِف المطلوب بدقة (المدخلات والمخرجات) لتحصل على كود أفضل من أي مساعد.",
        ],
        challenge: "ارسم مخططاً بيانياً لدرجات 10 طلاب، وأضف خطاً يمثل المتوسط.",
        lang: "py",
        code: `import matplotlib.pyplot as plt

scores = [72, 85, 90, 66, 78, 95, 81]
average = sum(scores) / len(scores)

plt.bar(range(len(scores)), scores)
plt.axhline(average, color="cyan")
plt.title("Scores")
plt.show()`,
      },
      {
        videoId: "ij6qQQlGKtE",
        title: "الكورس الموسّع: بايثون من الصفر في 300 دقيقة وتطبيقات عملية",
        instructor: "اتعلم ببساطة",
        duration: "5:00:31",
        stage: "المرحلة 3 — البيانات والتطبيق",
        takeaways: [
          "البرمجة الكائنية تجمع البيانات والسلوك المرتبط بها داخل صنف واحد.",
          "استخدم with عند فتح الملفات حتى تُغلق تلقائياً.",
          "تقسيم المشروع إلى ملفات ووحدات يجعل صيانته أسهل بكثير.",
        ],
        challenge: "صمّم صنف BankAccount يدعم الإيداع والسحب ويمنع السحب بأكثر من الرصيد.",
        lang: "py",
        code: `class BankAccount:
    def __init__(self, owner, balance=0):
        self.owner = owner
        self.balance = balance

    def withdraw(self, amount):
        if amount > self.balance:
            raise ValueError("الرصيد غير كافٍ")
        self.balance -= amount`,
      },
    ],
  },
  {
    id: "html",
    name: "HTML & CSS",
    arabicName: "أساسيات بناء وتصميم صفحات الويب",
    description: "نقطة البداية لكل مطوّر ويب: HTML يبني هيكل الصفحة، وCSS يمنحها الشكل والتخطيط المتجاوب.",
    categories: ["web"],
    difficulty: "سهل للبداية",
    accent: "#FB7157",
    accent2: "#38BDF8",
    fileName: "index.html",
    starterLang: "html",
    starter: `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <title>صفحتي الأولى</title>
</head>
<body>
  <main class="card">
    <h1>أهلاً بالعالم</h1>
    <a href="#start">ابدأ الآن</a>
  </main>
</body>
</html>`,
    compare: {
      difficulty: 1,
      speed: 4,
      speedNote: "لغتا ترميز وتنسيق يعالجهما محرك المتصفح مباشرة وبكفاءة عالية",
      uses: "بنية صفحات الويب، التصميم المتجاوب، واجهات البريد",
      frameworks: "Tailwind CSS, Bootstrap, Sass",
      firstProject: "صفحة تعريف شخصية متجاوبة مع قسم للمشاريع",
    },
    lessons: [
      {
        videoId: "qpyC2lSJ93g",
        title: "مدخل سريع: ما هي HTML وCSS وكيف تبدأ فيهما؟",
        instructor: "دروس أونلاين",
        duration: "03:17",
        stage: "المرحلة 1 — التعارف",
        takeaways: [
          "HTML لغة ترميز تصف محتوى الصفحة وليست لغة برمجة.",
          "CSS مسؤولة عن الألوان والخطوط والتخطيط.",
          "كل ما تحتاجه للبداية محرر نصوص ومتصفح.",
        ],
        challenge: "أنشئ ملف index.html يحتوي عنواناً وفقرة، وافتحه في المتصفح.",
        lang: "html",
        code: `<h1>اسمي أحمد</h1>
<p>أتعلم بناء صفحات الويب.</p>
<style>
  h1 { color: #22D3EE; }
</style>`,
      },
      {
        videoId: "Pwatx1n1Ws0",
        title: "أساسيات بناء صفحات الويب HTML & CSS في 90 دقيقة",
        instructor: "Yehia Tech يحيى تك",
        duration: "1:24:03",
        stage: "المرحلة 1 — التعارف",
        takeaways: [
          "كل عنصر في الصفحة صندوق: محتوى ثم padding ثم border ثم margin.",
          "استخدم class للتنسيق المتكرر، وid للعنصر الفريد.",
          "Flexbox يسهّل توزيع العناصر أفقياً ورأسياً.",
        ],
        challenge: "صمّم شريط تنقل بشعار على جهة وثلاثة روابط على الجهة الأخرى باستخدام Flexbox.",
        lang: "css",
        code: `.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
}
.navbar ul {
  display: flex;
  gap: 20px;
  list-style: none;
}`,
      },
      {
        videoId: "q3yFo-t1ykw",
        title: "تعلم HTML بالكامل في فيديو واحد للمبتدئين",
        instructor: "Abdelrahman Gamal",
        duration: "1:39:24",
        stage: "المرحلة 2 — التعمق",
        takeaways: [
          "العناصر الدلالية مثل header وnav وmain تحسّن الوصول ومحركات البحث.",
          "كل صورة تحتاج نصاً بديلاً alt يصف محتواها.",
          "اربط كل حقل إدخال بعنصر label واضح.",
        ],
        challenge: "ابنِ نموذج تسجيل يحتوي الاسم والبريد وكلمة المرور مع التحقق المدمج في HTML.",
        lang: "html",
        code: `<form>
  <label for="email">البريد</label>
  <input id="email" type="email" required>

  <label for="pass">كلمة المرور</label>
  <input id="pass" type="password" minlength="8" required>

  <button type="submit">تسجيل</button>
</form>`,
      },
      {
        videoId: "aHzw_8wWl48",
        title: "كورس HTML & CSS الشامل ببناء موقع حقيقي من الصفر",
        instructor: "Codezilla",
        duration: "2:49:11",
        stage: "المرحلة 3 — مشاريع حقيقية",
        takeaways: [
          "خطّط أقسام الصفحة على ورقة قبل كتابة أي سطر.",
          "CSS Grid مثالي للتخطيطات ثنائية الأبعاد.",
          "Media Queries تجعل موقعك يعمل على الهاتف والحاسوب.",
        ],
        challenge: "ابنِ شبكة بطاقات تعرض 3 أعمدة على الحاسوب وعموداً واحداً على الهاتف.",
        lang: "css",
        code: `.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

@media (max-width: 720px) {
  .grid { grid-template-columns: 1fr; }
}`,
      },
      {
        videoId: "34YS6Ku6ub4",
        title: "كورس HTML المتكامل مع مشاريع عملية ونشر الموقع",
        instructor: "Mohamed Elkashef",
        duration: "4:26:42",
        stage: "المرحلة 3 — مشاريع حقيقية",
        takeaways: [
          "نظّم ملفاتك: مجلد للصور وآخر للتنسيقات.",
          "استخدم مسارات نسبية حتى يعمل الموقع بعد النشر.",
          "نشر الموقع مجاني على منصات مثل Netlify أو GitHub Pages.",
        ],
        challenge: "انشر صفحتك الشخصية على الإنترنت وشارك رابطها مع صديق لتجربتها من هاتفه.",
        lang: "bash",
        code: `my-site/
  index.html
  css/style.css
  images/me.jpg

git init
git add .
git commit -m "first site"`,
      },
    ],
  },
  {
    id: "javascript",
    name: "JavaScript",
    arabicName: "لغة الويب التفاعلية — جافاسكريبت",
    description: "اللغة التي تجعل الصفحات تتفاعل: أحداث، تعديل DOM، وجلب بيانات من الخوادم.",
    categories: ["web"],
    difficulty: "متوسط",
    accent: "#FBBF24",
    accent2: "#FDE68A",
    fileName: "app.js",
    starterLang: "js",
    starter: `const button = document.querySelector("#like");
let likes = 0;

button.addEventListener("click", () => {
  likes += 1;
  button.textContent = \`إعجاب (\${likes})\`;
});

const squares = [1, 2, 3].map((n) => n * n);
console.log(squares); // [1, 4, 9]`,
    compare: {
      difficulty: 2,
      speed: 4,
      speedNote: "سريعة جداً بفضل محركات JIT الحديثة مثل V8",
      uses: "تفاعل الويب، الخوادم عبر Node.js، تطبيقات سطح المكتب",
      frameworks: "React, Vue, Express, Next.js",
      firstProject: "قائمة مهام تحفظ البيانات في localStorage",
    },
    lessons: [
      {
        videoId: "PWuTLTFMtYw",
        title: "مقدمة وخطة دراسة لغة جافاسكريبت للمبتدئين",
        instructor: "Abdelrahman Gamal",
        duration: "06:26",
        stage: "المرحلة 1 — المدخل",
        takeaways: [
          "جافاسكريبت تعمل داخل المتصفح وعلى الخادم أيضاً.",
          "تأكد من فهم HTML وCSS قبل التعمق فيها.",
          "وحدة التحكم Console هي أول أداة تجريب لك.",
        ],
        challenge: "افتح أدوات المطور في المتصفح واطبع رسالة ترحيب ثم ناتج عملية حسابية.",
        lang: "js",
        code: `console.log("مرحباً من جافاسكريبت");
console.log(7 * 6);
console.table(["HTML", "CSS", "JS"]);`,
      },
      {
        videoId: "efz9Ylw7_qk",
        title: "أساسيات لغة جافا سكريبت كاملة في أقل من ساعة",
        instructor: "كورسات في البرمجة - Korsat X Parmaga",
        duration: "53:48",
        stage: "المرحلة 1 — المدخل",
        takeaways: [
          "استخدم const افتراضياً وlet عند الحاجة للتغيير.",
          "استخدم === للمقارنة لتجنب تحويل الأنواع الضمني.",
          "المصفوفات والكائنات هي أساس تمثيل البيانات.",
        ],
        challenge: "اكتب دالة تستقبل مصفوفة درجات وتعيد المتوسط والتقدير النصي.",
        lang: "js",
        code: `function grade(scores) {
  const total = scores.reduce((sum, s) => sum + s, 0);
  const avg = total / scores.length;
  return { avg, label: avg >= 85 ? "ممتاز" : "جيد" };
}

console.log(grade([90, 88, 79]));`,
      },
      {
        videoId: "NKY0Fx68OlE",
        title: "كورس Vanilla JavaScript والتعامل مع الـ DOM والأحداث",
        instructor: "Yehia Tech يحيى تك",
        duration: "1:12:42",
        stage: "المرحلة 2 — التفاعل",
        takeaways: [
          "DOM تمثيل للصفحة على شكل شجرة يمكنك تعديلها برمجياً.",
          "addEventListener يربط سلوكاً بحدث مثل النقر أو الكتابة.",
          "استخدم textContent بدلاً من innerHTML مع مدخلات المستخدم.",
        ],
        challenge: "ابنِ قائمة مهام: إضافة عنصر من حقل نصي وحذفه بالنقر عليه.",
        lang: "js",
        code: `const form = document.querySelector("form");
const list = document.querySelector("ul");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const li = document.createElement("li");
  li.textContent = form.task.value;
  li.onclick = () => li.remove();
  list.append(li);
  form.reset();
});`,
      },
      {
        videoId: "1XeIENDlSzg",
        title: "كورس جافاسكريبت الشامل للمبتدئين في 6 ساعات مع مشاريع",
        instructor: "CodeX - بالعربي",
        duration: "5:51:04",
        stage: "المرحلة 3 — مشاريع وغير المتزامن",
        takeaways: [
          "الوعود Promises وasync/await تنظّم العمليات غير المتزامنة.",
          "fetch يجلب البيانات من الواجهات البرمجية بصيغة JSON.",
          "تعامل دائماً مع حالتي التحميل والخطأ في واجهتك.",
        ],
        challenge: "اجلب قائمة مستخدمين من jsonplaceholder واعرض أسماءهم مع رسالة عند فشل الطلب.",
        lang: "js",
        code: `async function loadUsers() {
  try {
    const res = await fetch(
      "https://jsonplaceholder.typicode.com/users"
    );
    if (!res.ok) throw new Error(res.status);
    const users = await res.json();
    users.forEach((u) => console.log(u.name));
  } catch (err) {
    console.error("تعذر التحميل", err);
  }
}`,
      },
    ],
  },
  {
    id: "react",
    name: "React.js",
    arabicName: "بناء واجهات وتطبيقات الويب الحديثة",
    description: "مكتبة لبناء الواجهات من مكوّنات صغيرة قابلة لإعادة الاستخدام مع إدارة واضحة للحالة.",
    categories: ["web"],
    difficulty: "متوسط",
    accent: "#22D3EE",
    accent2: "#67E8F9",
    fileName: "App.jsx",
    starterLang: "jsx",
    starter: `import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      العدد: {count}
    </button>
  );
}`,
    compare: {
      difficulty: 3,
      speed: 4,
      speedNote: "أداء جيد جداً مع إعادة رسم محسوبة للأجزاء المتغيرة",
      uses: "تطبيقات الصفحة الواحدة، لوحات التحكم، المتاجر",
      frameworks: "Next.js, React Router, TanStack Query",
      firstProject: "متجر صغير مع سلة مشتريات وتصفية للمنتجات",
    },
    lessons: [
      {
        videoId: "RFUt2BIwqcM",
        title: "خارطة طريق كورس React JS ولماذا يطلبها سوق العمل",
        instructor: "Abdelrahman Gamal",
        duration: "03:52",
        stage: "المرحلة 1 — التمهيد",
        takeaways: [
          "React مكتبة للواجهات وليست إطاراً كاملاً.",
          "إتقان جافاسكريبت الحديثة شرط أساسي قبل البدء.",
          "التفكير بالمكوّنات هو التحول الذهني الأهم.",
        ],
        challenge: "ارسم واجهة موقع تعرفه وقسّمها إلى مكوّنات مع تسمية كل مكوّن.",
        lang: "jsx",
        code: `function App() {
  return (
    <>
      <Navbar />
      <ProductGrid />
      <Footer />
    </>
  );
}`,
      },
      {
        videoId: "fJSFus0pxZI",
        title: "كورس أساسيات React.js والـ Hooks في 90 دقيقة",
        instructor: "Yehia Tech يحيى تك",
        duration: "1:36:52",
        stage: "المرحلة 1 — التمهيد",
        takeaways: [
          "Props تمرر البيانات من المكوّن الأب إلى الابن.",
          "useState يحفظ حالة المكوّن ويعيد رسمه عند تغيرها.",
          "useEffect لمزامنة المكوّن مع أنظمة خارجية.",
        ],
        challenge: "ابنِ مكوّن حقل نصي يعرض عدد الأحرف المتبقية من 140.",
        lang: "jsx",
        code: `function Tweet() {
  const [text, setText] = useState("");
  const left = 140 - text.length;

  return (
    <>
      <textarea value={text} maxLength={140}
        onChange={(e) => setText(e.target.value)} />
      <small>{left}</small>
    </>
  );
}`,
      },
      {
        videoId: "nuVxYYzbVR0",
        title: "تطبيق عملي: تعلم React في ساعتين وبناء تطبيق كامل",
        instructor: "CodeX - بالعربي",
        duration: "2:36:49",
        stage: "المرحلة 2 — البناء العملي",
        takeaways: [
          "استخدم خاصية key فريدة عند عرض القوائم.",
          "ارفع الحالة إلى أقرب أب مشترك عند مشاركتها.",
          "لا تعدّل الحالة مباشرة بل أنشئ نسخة جديدة.",
        ],
        challenge: "ابنِ تطبيق مهام بفلاتر: الكل، المنجزة، المتبقية.",
        lang: "jsx",
        code: `const toggle = (id) =>
  setTasks((list) =>
    list.map((t) =>
      t.id === id ? { ...t, done: !t.done } : t
    )
  );

const visible = tasks.filter((t) =>
  filter === "all" ? true : t.done === (filter === "done")
);`,
      },
      {
        videoId: "nFIVU4ni9Gk",
        title: "فهم مبادئ React بعمق وإدارة الحالة والـ API",
        instructor: "NoorBoi",
        duration: "5:40:32",
        stage: "المرحلة 3 — العمق",
        takeaways: [
          "Context يشارك البيانات دون تمريرها عبر كل مستوى.",
          "الخطافات المخصصة تعيد استخدام المنطق بين المكوّنات.",
          "عالج حالات التحميل والخطأ والفراغ عند جلب البيانات.",
        ],
        challenge: "اكتب خطافاً مخصصاً useFetch يعيد data وloading وerror.",
        lang: "jsx",
        code: `function useFetch(url) {
  const [state, set] = useState({ loading: true });

  useEffect(() => {
    const ctrl = new AbortController();
    fetch(url, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((data) => set({ data, loading: false }))
      .catch((error) => set({ error, loading: false }));
    return () => ctrl.abort();
  }, [url]);

  return state;
}`,
      },
      {
        videoId: "Irl-SwccVUA",
        title: "الدورة الموسّعة في React JS من الصفر حتى النشر",
        instructor: "سعد السطوف - Saad Al-Sattouf",
        duration: "12:00:00",
        stage: "المرحلة 3 — العمق",
        takeaways: [
          "التوجيه بين الصفحات يحتاج مكتبة مثل React Router.",
          "قسّم الكود وحمّله عند الحاجة لتحسين سرعة أول تحميل.",
          "اختبر نسخة الإنتاج قبل النشر عبر أمر البناء.",
        ],
        challenge: "أنشئ تطبيقاً من 3 صفحات بالتوجيه، ثم انشره على Vercel أو Netlify.",
        lang: "jsx",
        code: `const Settings = lazy(() => import("./Settings"));

<BrowserRouter>
  <Suspense fallback={<Spinner />}>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/settings" element={<Settings />} />
    </Routes>
  </Suspense>
</BrowserRouter>`,
      },
    ],
  },
  {
    id: "cpp",
    name: "C++",
    arabicName: "تأسيس البرمجة القوي، المؤشرات والـ OOP",
    description: "تمنحك فهماً عميقاً للذاكرة والأداء، وهي لغة شائعة في حل المشكلات ومحركات الألعاب.",
    categories: ["cs"],
    difficulty: "يحتاج تأسيس",
    accent: "#2563EB",
    accent2: "#60A5FA",
    fileName: "main.cpp",
    starterLang: "cpp",
    starter: `#include <iostream>
#include <vector>
using namespace std;

int main() {
    vector<int> nums = {4, 8, 15, 16, 23, 42};
    int sum = 0;

    for (const int& n : nums) sum += n;

    cout << "Sum = " << sum << endl;
    return 0;
}`,
    compare: {
      difficulty: 5,
      speed: 5,
      speedNote: "تُترجم إلى كود آلة مباشر مع تحكم كامل في الذاكرة",
      uses: "محركات الألعاب، الأنظمة، المسابقات البرمجية، الأنظمة المدمجة",
      frameworks: "STL, Qt, Unreal Engine, Boost",
      firstProject: "نظام لإدارة مكتبة كتب باستخدام الأصناف والملفات",
    },
    lessons: [
      {
        videoId: "_aOGlsJufho",
        title: "البداية السريعة في لغة C++ للمبتدئين",
        instructor: "AbdurRahman ElGammal",
        duration: "13:56",
        stage: "المرحلة 1 — البداية",
        takeaways: [
          "البرنامج يبدأ التنفيذ من دالة main.",
          "C++ لغة مترجمة: تُحوَّل إلى ملف تنفيذي قبل التشغيل.",
          "يجب تحديد نوع كل متغير عند تعريفه.",
        ],
        challenge: "اكتب برنامجاً يقرأ عددين ويطبع مجموعهما وحاصل ضربهما.",
        lang: "cpp",
        code: `#include <iostream>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    cout << a + b << " " << a * b << endl;
}`,
      },
      {
        videoId: "rYPv_3Ttpl4",
        title: "أساسيات لغة سي بلس بلس المركّزة في 45 دقيقة",
        instructor: "كورسات في البرمجة - Korsat X Parmaga",
        duration: "43:58",
        stage: "المرحلة 1 — البداية",
        takeaways: [
          "for مناسبة لعدد تكرارات معروف وwhile لشرط متغير.",
          "المصفوفة تبدأ فهرستها من الصفر.",
          "تجاوز حدود المصفوفة خطأ خطير لا يمنعه المترجم دائماً.",
        ],
        challenge: "أوجد أكبر وأصغر عدد داخل مصفوفة من 10 أعداد.",
        lang: "cpp",
        code: `int arr[5] = {7, 2, 9, 4, 1};
int mx = arr[0], mn = arr[0];

for (int i = 1; i < 5; i++) {
    if (arr[i] > mx) mx = arr[i];
    if (arr[i] < mn) mn = arr[i];
}`,
      },
      {
        videoId: "07AC2Syf4Yg",
        title: "كورس C++ متكامل في 5 ساعات (المؤشرات، الدوال، الـ OOP)",
        instructor: "Yehia Tech يحيى تك",
        duration: "4:45:19",
        stage: "المرحلة 2 — المؤشرات والـ OOP",
        takeaways: [
          "المؤشر متغير يخزن عنوان متغير آخر في الذاكرة.",
          "التمرير بالمرجع يتجنب النسخ ويسمح بتعديل الأصل.",
          "التغليف يحمي بيانات الصنف من التعديل غير المنضبط.",
        ],
        challenge: "اكتب دالة swap تبدّل قيمتي متغيرين مرة بالمؤشرات ومرة بالمراجع.",
        lang: "cpp",
        code: `void swapPtr(int* a, int* b) {
    int t = *a; *a = *b; *b = t;
}

void swapRef(int& a, int& b) {
    int t = a; a = b; b = t;
}

int x = 1, y = 2;
swapPtr(&x, &y);
swapRef(x, y);`,
      },
      {
        videoId: "35qTqtpQMxg",
        title: "تعلم البرمجة بلغة C++ في 300 دقيقة مع تمارين عملية",
        instructor: "اتعلم ببساطة",
        duration: "5:12:09",
        stage: "المرحلة 3 — التمارين",
        takeaways: [
          "حلّ التمرين على الورق قبل كتابته يقلل الأخطاء.",
          "الاستدعاء الذاتي يحتاج دائماً حالة توقف.",
          "قسّم البرنامج إلى دوال، لكل دالة مهمة واحدة.",
        ],
        challenge: "اكتب دالة تحسب مضروب العدد بالتكرار ثم بالاستدعاء الذاتي.",
        lang: "cpp",
        code: `long long fact(int n) {
    if (n <= 1) return 1;
    return n * fact(n - 1);
}`,
      },
      {
        videoId: "De82PWMcNDg",
        title: "الكورس الشامل في C++ والـ STL والملفات والمشاريع",
        instructor: "محمد AI",
        duration: "9:47:47",
        stage: "المرحلة 3 — التمارين",
        takeaways: [
          "حاويات STL مثل vector وmap توفر عليك كتابة هياكل من الصفر.",
          "خوارزميات مثل sort وfind جاهزة ومحسّنة.",
          "القراءة والكتابة في الملفات تتم عبر fstream.",
        ],
        challenge: "اقرأ كلمات من ملف واحسب تكرار كل كلمة باستخدام map.",
        lang: "cpp",
        code: `#include <fstream>
#include <map>
#include <string>

std::ifstream file("words.txt");
std::map<std::string, int> freq;
std::string word;

while (file >> word) freq[word]++;`,
      },
    ],
  },
  {
    id: "java",
    name: "Java",
    arabicName: "لغة جافا لبناء الأنظمة والتطبيقات المؤسسية",
    description: "لغة كائنية راسخة تعمل على JVM، منتشرة في الأنظمة البنكية والمؤسسية وتطبيقات أندرويد.",
    categories: ["cs", "mobile"],
    difficulty: "متوسط",
    accent: "#F43F5E",
    accent2: "#FB923C",
    fileName: "Main.java",
    starterLang: "java",
    starter: `public class Main {
    static String greet(String name) {
        return "Hello, " + name;
    }

    public static void main(String[] args) {
        String[] team = {"Mona", "Ali"};
        for (String member : team) {
            System.out.println(greet(member));
        }
    }
}`,
    compare: {
      difficulty: 3,
      speed: 4,
      speedNote: "سريعة بفضل الترجمة الفورية داخل آلة جافا الافتراضية",
      uses: "الأنظمة المؤسسية، الخوادم الكبيرة، أندرويد",
      frameworks: "Spring Boot, Hibernate, JUnit, Maven",
      firstProject: "نظام إدارة طلاب بقوائم وأصناف وواجهة سطر أوامر",
    },
    lessons: [
      {
        videoId: "FwxbTGxTcVI",
        title: "كورس لغة جافا التأسيسي الشامل من الصفر مع مشروع عملي",
        instructor: "اتعلم ببساطة",
        duration: "3:27:40",
        stage: "المرحلة 1 — التأسيس الشامل",
        takeaways: [
          "كل كود جافا يعيش داخل صنف class.",
          "الوراثة والواجهات تنظّم العلاقات بين الأصناف.",
          "ArrayList قائمة مرنة يتغير حجمها أثناء التشغيل.",
        ],
        challenge: "صمّم صنف Student مع اسم ودرجة، واحفظ عدة طلاب في ArrayList واطبع الأعلى درجة.",
        lang: "java",
        code: `record Student(String name, int score) {}

var students = new java.util.ArrayList<Student>();
students.add(new Student("Nour", 91));
students.add(new Student("Omar", 84));

var top = students.stream()
    .max((a, b) -> a.score() - b.score())
    .orElseThrow();`,
      },
    ],
  },
  {
    id: "sql",
    name: "SQL & Databases",
    arabicName: "قواعد البيانات وتحليل البيانات",
    description: "لغة الاستعلام التي تخزّن بها البيانات وتسترجعها وتحللها، ويحتاجها كل مطوّر خلفية ومحلل.",
    categories: ["data", "web"],
    difficulty: "سهل للبداية",
    accent: "#10B981",
    accent2: "#6EE7B7",
    fileName: "query.sql",
    starterLang: "sql",
    starter: `SELECT c.name,
       COUNT(o.id)  AS orders,
       SUM(o.total) AS revenue
FROM customers AS c
JOIN orders AS o ON o.customer_id = c.id
WHERE o.created_at >= '2026-01-01'
GROUP BY c.name
HAVING SUM(o.total) > 500
ORDER BY revenue DESC;`,
    compare: {
      difficulty: 2,
      speed: 4,
      speedNote: "لغة تصريحية تعتمد سرعتها على الفهارس وتصميم الجداول ومحرك القاعدة",
      uses: "تخزين البيانات، التقارير، تحليل الأعمال، خلفيات التطبيقات",
      frameworks: "PostgreSQL, MySQL, SQLite, Prisma",
      firstProject: "قاعدة بيانات لمكتبة: كتب وأعضاء واستعارات",
    },
    lessons: [
      {
        videoId: "kt0bYdAu38U",
        title: "أساسيات لغة SQL للتحكم بقواعد البيانات في 15 دقيقة",
        instructor: "Algorithmiat - خوارزميات",
        duration: "12:35",
        stage: "المرحلة 1 — المفاهيم",
        takeaways: [
          "SELECT للقراءة، وINSERT للإضافة، وUPDATE للتعديل، وDELETE للحذف.",
          "WHERE تصفّي الصفوف قبل عرضها.",
          "تنفيذ UPDATE أو DELETE دون WHERE يؤثر على كل الصفوف.",
        ],
        challenge: "اكتب الاستعلامات الأربعة على جدول منتجات يحتوي الاسم والسعر.",
        lang: "sql",
        code: `INSERT INTO products (name, price) VALUES ('Mouse', 250);
SELECT * FROM products WHERE price < 500;
UPDATE products SET price = 220 WHERE name = 'Mouse';
DELETE FROM products WHERE name = 'Mouse';`,
      },
      {
        videoId: "GBeWKa1Lc6I",
        title: "الدليل الشامل لأنواع قواعد البيانات (Relational vs NoSQL)",
        instructor: "Yehia Tech يحيى تك",
        duration: "19:52",
        stage: "المرحلة 1 — المفاهيم",
        takeaways: [
          "القواعد العلائقية تنظّم البيانات في جداول مرتبطة بمفاتيح.",
          "NoSQL تشمل المستندات والمفتاح والقيمة والرسوم البيانية.",
          "الاختيار يعتمد على شكل البيانات ونمط الاستعلام لا على الموضة.",
        ],
        challenge: "مثّل طلب متجر إلكتروني مرة كجداول علائقية ومرة كمستند JSON وقارن بينهما.",
        lang: "sql",
        code: `CREATE TABLE users (
  id    INTEGER PRIMARY KEY,
  email TEXT UNIQUE NOT NULL
);

-- Document equivalent:
-- { "id": 1, "email": "a@b.com", "tags": ["pro"] }`,
      },
      {
        videoId: "N-WPYk417yE",
        title: "تعلم أساسيات SQL وتصميم الجداول مع مشروع عملي",
        instructor: "كورسات في البرمجة - Korsat X Parmaga",
        duration: "1:36:05",
        stage: "المرحلة 2 — التصميم",
        takeaways: [
          "المفتاح الأساسي يميّز كل صف دون تكرار.",
          "المفتاح الأجنبي يربط الجداول ويحمي سلامة البيانات.",
          "التطبيع Normalization يقلل تكرار البيانات.",
        ],
        challenge: "صمّم جداول مدرسة: طلاب ومواد وتسجيلات مع علاقة كثير إلى كثير.",
        lang: "sql",
        code: `CREATE TABLE enrollments (
  student_id INTEGER REFERENCES students(id),
  course_id  INTEGER REFERENCES courses(id),
  grade      INTEGER CHECK (grade BETWEEN 0 AND 100),
  PRIMARY KEY (student_id, course_id)
);`,
      },
      {
        videoId: "UFsTJ1zanXU",
        title: "كورس SQL من المبتدئ للمتقدم (Joins, Group By, Having)",
        instructor: "Moataz Bellah Darwish معتز بالله درويش",
        duration: "2:01:44",
        stage: "المرحلة 2 — التصميم",
        takeaways: [
          "INNER JOIN يعيد المتطابق فقط، وLEFT JOIN يحتفظ بكل صفوف اليسار.",
          "GROUP BY يجمّع الصفوف لتطبيق دوال التجميع.",
          "HAVING تصفّي المجموعات بينما WHERE تصفّي الصفوف.",
        ],
        challenge: "اعرض الأقسام التي يزيد متوسط رواتب موظفيها عن حد معين.",
        lang: "sql",
        code: `SELECT d.name, AVG(e.salary) AS avg_salary
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
GROUP BY d.name
HAVING AVG(e.salary) > 10000;`,
      },
      {
        videoId: "0vyXvLDHskM",
        title: "معسكر SQL لتحليل البيانات (Window Functions, CTEs, Views)",
        instructor: "Mazen Analytics",
        duration: "3:01:08",
        stage: "المرحلة 3 — التحليل المتقدم",
        takeaways: [
          "CTE تجعل الاستعلامات المعقدة مقروءة على خطوات.",
          "دوال النافذة تحسب عبر مجموعة صفوف دون دمجها.",
          "View يحفظ استعلاماً متكرراً باسم يمكن إعادة استخدامه.",
        ],
        challenge: "رتّب أعلى 3 منتجات مبيعاً داخل كل فئة باستخدام ROW_NUMBER.",
        lang: "sql",
        code: `WITH ranked AS (
  SELECT category, name, sales,
    ROW_NUMBER() OVER (
      PARTITION BY category ORDER BY sales DESC
    ) AS rn
  FROM products
)
SELECT * FROM ranked WHERE rn <= 3;`,
      },
    ],
  },
  {
    id: "flutter",
    name: "Flutter",
    arabicName: "تطوير تطبيقات الأندرويد والآيفون بكود واحد",
    description: "إطار من Google يستخدم لغة Dart لبناء تطبيقات أنيقة لأندرويد وiOS من قاعدة كود واحدة.",
    categories: ["mobile"],
    difficulty: "متوسط",
    accent: "#0EA5E9",
    accent2: "#67E8F9",
    fileName: "main.dart",
    starterLang: "dart",
    starter: `import 'package:flutter/material.dart';

void main() => runApp(const NawahApp());

class NawahApp extends StatelessWidget {
  const NawahApp({super.key});

  @override
  Widget build(BuildContext context) {
    return const MaterialApp(
      home: Scaffold(
        body: Center(child: Text('أهلاً Flutter')),
      ),
    );
  }
}`,
    compare: {
      difficulty: 3,
      speed: 4,
      speedNote: "تُترجم Dart إلى كود أصلي في نسخة الإصدار",
      uses: "تطبيقات الموبايل، وأيضاً الويب وسطح المكتب",
      frameworks: "Riverpod, Bloc, Firebase, Dio",
      firstProject: "تطبيق ملاحظات يحفظ البيانات محلياً",
    },
    lessons: [
      {
        videoId: "7UAObj6ta1k",
        title: "نظرة شاملة على Flutter ولماذا تختاره لتطبيقات الموبايل",
        instructor: "غريب الشيخ || Ghareeb Elshaikh",
        duration: "09:03",
        stage: "المرحلة 1 — الرؤية",
        takeaways: [
          "قاعدة كود واحدة تنتج تطبيقات لأندرويد وiOS.",
          "Flutter يرسم واجهاته بمحركه الخاص فتبدو متسقة على الأجهزة.",
          "Hot Reload يعرض التعديلات خلال لحظات.",
        ],
        challenge: "ثبّت Flutter وشغّل أمر flutter doctor وأصلح كل ملاحظة يظهرها.",
        lang: "bash",
        code: `flutter doctor
flutter create my_app
cd my_app
flutter run`,
      },
      {
        videoId: "W_xC0MEB13Q",
        title: "كيف تبدأ رحلتك في Flutter بدون تشتت حتى أول مشروع",
        instructor: "Nehal Elsamoly",
        duration: "23:19",
        stage: "المرحلة 1 — الرؤية",
        takeaways: [
          "تعلّم أساسيات Dart أولاً ثم انتقل إلى الواجهات.",
          "التزم بمصدر رئيسي واحد حتى تنهي أول مشروع.",
          "أجّل مكتبات إدارة الحالة المعقدة حتى تفهم setState.",
        ],
        challenge: "حدّد فكرة أول تطبيق لك واكتب شاشاته الثلاث وما يظهر في كل منها.",
        lang: "dart",
        code: `class Task {
  final String title;
  bool done;
  Task(this.title, {this.done = false});
}

final tasks = [Task('Learn Dart'), Task('Build UI')];`,
      },
      {
        videoId: "MDhhKLjRjuM",
        title: "أساسيات Flutter وDart وبناء أول واجهات تفاعلية",
        instructor: "راكوان للبرمجة - CodeRK",
        duration: "49:49",
        stage: "المرحلة 2 — الواجهات",
        takeaways: [
          "كل شيء في Flutter عبارة عن Widget.",
          "StatefulWidget للواجهات التي تتغير حالتها.",
          "Row وColumn هما أساس ترتيب العناصر.",
        ],
        challenge: "ابنِ عدّاداً بزرّي زيادة ونقصان لا يسمح بقيم سالبة.",
        lang: "dart",
        code: `class _CounterState extends State<Counter> {
  int value = 0;

  @override
  Widget build(BuildContext context) {
    return Row(children: [
      IconButton(
        icon: const Icon(Icons.remove),
        onPressed: value > 0 ? () => setState(() => value--) : null,
      ),
      Text('$value'),
      IconButton(
        icon: const Icon(Icons.add),
        onPressed: () => setState(() => value++),
      ),
    ]);
  }
}`,
      },
      {
        videoId: "p4vsTv1v8Sw",
        title: "الدورة التطبيقية الموسّعة في Flutter من الصفر ومشاريع حقيقية",
        instructor: "adham saber",
        duration: "6:57:14",
        stage: "المرحلة 3 — مشاريع حقيقية",
        takeaways: [
          "ListView.builder يعرض القوائم الطويلة بكفاءة.",
          "Navigator ينقلك بين الشاشات ويمرر البيانات.",
          "افصل منطق البيانات عن الواجهة لتسهيل الصيانة.",
        ],
        challenge: "ابنِ تطبيقاً بقائمة عناصر وشاشة تفاصيل تُفتح عند الضغط على العنصر.",
        lang: "dart",
        code: `ListView.builder(
  itemCount: items.length,
  itemBuilder: (context, i) => ListTile(
    title: Text(items[i].title),
    onTap: () => Navigator.push(
      context,
      MaterialPageRoute(
        builder: (_) => DetailsPage(item: items[i]),
      ),
    ),
  ),
);`,
      },
    ],
  },
  {
    id: "git",
    name: "Git & GitHub",
    arabicName: "حفظ الأكواد والعمل الجماعي في الشركات",
    description: "نظام إدارة الإصدارات الذي يحفظ تاريخ مشروعك ويمكّن الفرق من العمل معاً دون فوضى.",
    categories: ["cs", "web"],
    difficulty: "سهل للبداية",
    accent: "#F97316",
    accent2: "#94A3B8",
    fileName: "terminal",
    starterLang: "bash",
    starter: `git init
git add .
git commit -m "feat: initial commit"

git switch -c feature/login
git commit -am "add login form"

git remote add origin <repo-url>
git push -u origin feature/login`,
    compare: {
      difficulty: 2,
      speed: 5,
      speedNote: "أغلب العمليات محلية وفورية",
      uses: "تتبع الإصدارات، العمل الجماعي، مراجعة الكود، النشر الآلي",
      frameworks: "GitHub, GitLab, GitHub Actions",
      firstProject: "رفع مشروعك الأول مع ملف README وفرع للتطوير",
    },
    lessons: [
      {
        videoId: "N7qWNQxFq90",
        title: "أساسيات Git وGitHub والـ Branches في 45 دقيقة",
        instructor: "Yehia Tech يحيى تك",
        duration: "46:43",
        stage: "المرحلة 1 — الأساسيات",
        takeaways: [
          "Git أداة محلية، وGitHub منصة استضافة للمستودعات.",
          "كل commit لقطة موثقة من مشروعك.",
          "الفروع تتيح تجربة ميزة دون المساس بالنسخة المستقرة.",
        ],
        challenge: "أنشئ مستودعاً، ثم فرعاً جديداً، وأضف ملفاً وادمجه في main.",
        lang: "bash",
        code: `git switch -c feature/about
echo "About" > about.md
git add about.md
git commit -m "add about page"
git switch main
git merge feature/about`,
      },
      {
        videoId: "6NoflyMMP0U",
        title: "كورس Git وGitHub العملي وحل الـ Conflicts والـ Pull Requests",
        instructor: "Eng Ahmed Sameh",
        duration: "48:06",
        stage: "المرحلة 1 — الأساسيات",
        takeaways: [
          "التعارض يحدث عند تعديل نفس الأسطر في فرعين.",
          "احذف علامات التعارض بعد اختيار النسخة الصحيحة ثم أكمل الدمج.",
          "Pull Request مساحة لمراجعة الكود قبل دمجه.",
        ],
        challenge: "اصنع تعارضاً عمداً بين فرعين وحلّه يدوياً.",
        lang: "bash",
        code: `git merge feature/title
# CONFLICT in index.html
# <<<<<<< HEAD
# =======
# >>>>>>> feature/title

git add index.html
git commit`,
      },
      {
        videoId: "fDkR0TDR9dI",
        title: "شرح Git & GitHub الكامل في ساعة ورفع مشاريعك",
        instructor: "غريب الشيخ || Ghareeb Elshaikh",
        duration: "1:07:24",
        stage: "المرحلة 2 — العمل مع GitHub",
        takeaways: [
          "git clone ينسخ المستودع وتاريخه كاملاً.",
          "نفّذ pull قبل push لتجنب رفض الرفع.",
          "ملف .gitignore يمنع رفع الأسرار والملفات المؤقتة.",
        ],
        challenge: "ارفع مشروعاً على GitHub مع README يشرح طريقة تشغيله وملف .gitignore.",
        lang: "bash",
        code: `git clone <repo-url>
cd project
echo "node_modules/" >> .gitignore
echo ".env" >> .gitignore
git pull --rebase
git push`,
      },
      {
        videoId: "KZXTmu3s994",
        title: "سير عمل المطورين الحقيقي بـ Git وGitHub على مشروع ويب",
        instructor: "BugReset",
        duration: "1:25:19",
        stage: "المرحلة 2 — العمل مع GitHub",
        takeaways: [
          "فرع قصير العمر لكل ميزة أو إصلاح.",
          "رسائل الإيداع الواضحة توثق سبب التغيير.",
          "المراجعة قبل الدمج تحمي الفرع الرئيسي.",
        ],
        challenge: "نفّذ دورة كاملة: Issue ثم فرع ثم Pull Request ثم دمج.",
        lang: "bash",
        code: `git switch main && git pull
git switch -c fix/navbar-overflow
git commit -am "fix: navbar overflow on mobile"
git push -u origin fix/navbar-overflow`,
      },
      {
        videoId: "G1R14mnzl_c",
        title: "الكورس الموسّع في Git & GitHub (Merge, Stash, Revert & Workflows)",
        instructor: "QAcart",
        duration: "6:28:11",
        stage: "المرحلة 3 — الاحتراف",
        takeaways: [
          "stash يحفظ تعديلاتك مؤقتاً دون إيداع.",
          "revert يعكس إيداعاً بإيداع جديد وهو آمن للفروع المشتركة.",
          "اختر سير عمل متفقاً عليه مع فريقك والتزم به.",
        ],
        challenge: "احفظ عملاً غير مكتمل بـ stash، انتقل لفرع آخر، ثم استرجعه.",
        lang: "bash",
        code: `git stash push -m "wip: form"
git switch hotfix
# ... fix and commit
git switch -
git stash pop

git revert <commit-hash>`,
      },
    ],
  },
];

export const TRACK_MAP = Object.fromEntries(TRACKS.map((t) => [t.id, t])) as Record<TrackId, Track>;

export const ALL_LESSONS = TRACKS.flatMap((t) => t.lessons.map((lesson, index) => ({ track: t, lesson, index })));
