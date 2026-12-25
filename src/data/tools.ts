export type ToolCategory = "ide" | "vcs" | "data" | "ui" | "deploy" | "ai";
export type Pricing = "مجاني" | "مفتوح المصدر" | "Freemium";
export type Target = "Web" | "Mobile" | "Backend" | "AI";

export interface DevTool {
  id: string;
  name: string;
  mono: string;
  category: ToolCategory;
  why: string;
  pricing: Pricing;
  targets: Target[];
  url: string;
}

export const TOOL_CATEGORIES: { id: ToolCategory; label: string; color: string }[] = [
  { id: "ide", label: "محررات الأكواد IDEs", color: "#22D3EE" },
  { id: "vcs", label: "التحكم بالإصدارات", color: "#94A3B8" },
  { id: "data", label: "قواعد البيانات والـ API", color: "#10B981" },
  { id: "ui", label: "التصميم والـ UI", color: "#3B82F6" },
  { id: "deploy", label: "الاستضافة والنشر", color: "#38BDF8" },
  { id: "ai", label: "أدوات الذكاء الاصطناعي", color: "#5EEAD4" },
];

export const TOOLS: DevTool[] = [
  { id: "vscode", name: "Visual Studio Code", mono: "VS", category: "ide", pricing: "مجاني", targets: ["Web", "Backend", "AI"], url: "https://code.visualstudio.com/", why: "محرر خفيف وسريع بآلاف الإضافات، ومنقّح أخطاء وطرفية مدمجة. خيار ممتاز كأول محرر لأي لغة تقريباً." },
  { id: "cursor", name: "Cursor", mono: "Cu", category: "ide", pricing: "Freemium", targets: ["Web", "Backend", "AI"], url: "https://cursor.com/", why: "محرر مبني على VS Code مع مساعد ذكاء اصطناعي يفهم ملفات مشروعك، مفيد لشرح الكود وتعديله عبر عدة ملفات." },
  { id: "jetbrains", name: "PyCharm / IntelliJ IDEA", mono: "JB", category: "ide", pricing: "Freemium", targets: ["Backend", "AI"], url: "https://www.jetbrains.com/pycharm/", why: "بيئتان متكاملتان من JetBrains لبايثون وجافا، مع إعادة هيكلة قوية واكتشاف مبكر للأخطاء." },
  { id: "android-studio", name: "Android Studio", mono: "AS", category: "ide", pricing: "مجاني", targets: ["Mobile"], url: "https://developer.android.com/studio", why: "البيئة الرسمية لتطوير أندرويد، وتوفر المحاكي وأدوات Android SDK التي يحتاجها Flutter أيضاً." },
  { id: "neovim", name: "Neovim", mono: "NV", category: "ide", pricing: "مفتوح المصدر", targets: ["Backend", "Web"], url: "https://neovim.io/", why: "محرر يعمل من الطرفية وقابل للتخصيص بالكامل، مناسب للعمل على الخوادم والاعتماد على لوحة المفاتيح." },
  { id: "git", name: "Git", mono: "G", category: "vcs", pricing: "مفتوح المصدر", targets: ["Web", "Mobile", "Backend", "AI"], url: "https://git-scm.com/", why: "يحفظ تاريخ مشروعك ويتيح الرجوع لأي نسخة والعمل على فروع مستقلة. مهارة أساسية في أي فريق." },
  { id: "github", name: "GitHub", mono: "GH", category: "vcs", pricing: "Freemium", targets: ["Web", "Mobile", "Backend", "AI"], url: "https://github.com/", why: "تستضيف عليه مشاريعك لتصبح معرض أعمالك، وتتعاون عبر Pull Requests، وتؤتمت الاختبارات بـ Actions." },
  { id: "gitlab", name: "GitLab", mono: "GL", category: "vcs", pricing: "Freemium", targets: ["Backend", "Web"], url: "https://about.gitlab.com/", why: "منصة مستودعات مع خطوط CI/CD مدمجة، شائعة في الشركات التي تفضّل الاستضافة الذاتية." },
  { id: "github-desktop", name: "GitHub Desktop", mono: "GD", category: "vcs", pricing: "مفتوح المصدر", targets: ["Web", "Mobile"], url: "https://desktop.github.com/", why: "واجهة رسومية تسهّل الإيداع والدمج ورؤية الفروقات قبل أن تتقن أوامر الطرفية." },
  { id: "postman", name: "Postman", mono: "PM", category: "data", pricing: "Freemium", targets: ["Backend", "Web", "Mobile"], url: "https://www.postman.com/", why: "جرّب طلبات الـ API وافحص الاستجابات ونظّمها في مجموعات قبل ربطها بالواجهة." },
  { id: "insomnia", name: "Insomnia", mono: "In", category: "data", pricing: "Freemium", targets: ["Backend", "Web"], url: "https://insomnia.rest/", why: "عميل API بواجهة بسيطة يدعم REST وGraphQL، بديل خفيف لاختبار الخدمات." },
  { id: "dbeaver", name: "DBeaver", mono: "DB", category: "data", pricing: "مفتوح المصدر", targets: ["Backend", "AI"], url: "https://dbeaver.io/", why: "برنامج واحد لتصفح واستعلام PostgreSQL وMySQL وSQLite وغيرها، مع رسم مخططات العلاقات." },
  { id: "docker", name: "Docker", mono: "Dk", category: "data", pricing: "Freemium", targets: ["Backend", "AI", "Web"], url: "https://www.docker.com/", why: "يغلّف التطبيق واعتمادياته في حاوية تعمل بنفس الشكل على جهازك وعلى الخادم." },
  { id: "supabase", name: "Supabase", mono: "Sb", category: "data", pricing: "Freemium", targets: ["Backend", "Web", "Mobile"], url: "https://supabase.com/", why: "خلفية جاهزة فوق PostgreSQL: مصادقة وتخزين وواجهات API تلقائية لمشاريعك." },
  { id: "firebase", name: "Firebase", mono: "Fb", category: "data", pricing: "Freemium", targets: ["Mobile", "Web"], url: "https://firebase.google.com/", why: "خدمات Google للتطبيقات: مصادقة وقاعدة بيانات لحظية وإشعارات، وتتكامل جيداً مع Flutter." },
  { id: "figma", name: "Figma", mono: "Fg", category: "ui", pricing: "Freemium", targets: ["Web", "Mobile"], url: "https://www.figma.com/", why: "صمّم الواجهة قبل برمجتها، واستخرج المقاسات والألوان من تصاميم المصممين بدقة." },
  { id: "tailwind", name: "Tailwind CSS", mono: "Tw", category: "ui", pricing: "مفتوح المصدر", targets: ["Web"], url: "https://tailwindcss.com/", why: "أصناف مساعدة تبني بها تصاميم متسقة ومتجاوبة دون مغادرة ملف المكوّن." },
  { id: "shadcn", name: "shadcn/ui", mono: "ui", category: "ui", pricing: "مفتوح المصدر", targets: ["Web"], url: "https://ui.shadcn.com/", why: "مكوّنات React تنسخ كودها داخل مشروعك فتملكها وتعدّلها بحرية، مع مراعاة إمكانية الوصول." },
  { id: "lucide", name: "Lucide Icons", mono: "Lu", category: "ui", pricing: "مفتوح المصدر", targets: ["Web", "Mobile"], url: "https://lucide.dev/", why: "مكتبة أيقونات SVG متناسقة وخفيفة، تستورد منها ما تحتاجه فقط." },
  { id: "vercel", name: "Vercel", mono: "Vc", category: "deploy", pricing: "Freemium", targets: ["Web"], url: "https://vercel.com/", why: "اربط مستودعك لينشر موقعك تلقائياً مع رابط معاينة لكل فرع، وهو موطن Next.js." },
  { id: "netlify", name: "Netlify", mono: "Nf", category: "deploy", pricing: "Freemium", targets: ["Web"], url: "https://www.netlify.com/", why: "نشر المواقع الثابتة بالسحب والإفلات أو من Git، مع نماذج ودوال خادمية." },
  { id: "cf-pages", name: "Cloudflare Pages", mono: "CF", category: "deploy", pricing: "Freemium", targets: ["Web", "Backend"], url: "https://pages.cloudflare.com/", why: "استضافة مواقع على شبكة Cloudflare العالمية مع Workers لتشغيل منطق خفيف قرب المستخدم." },
  { id: "copilot", name: "GitHub Copilot", mono: "Co", category: "ai", pricing: "Freemium", targets: ["Web", "Mobile", "Backend", "AI"], url: "https://github.com/features/copilot", why: "يقترح الكود داخل محررك ويشرحه. استخدمه بعد فهم الأساسيات، وراجع كل اقتراح قبل قبوله." },
  { id: "ai-studio", name: "Google AI Studio", mono: "AI", category: "ai", pricing: "Freemium", targets: ["AI", "Web"], url: "https://aistudio.google.com/", why: "جرّب نماذج Gemini واحصل على مفتاح API لبناء ميزات ذكاء اصطناعي في تطبيقك." },
];
