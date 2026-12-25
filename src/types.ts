export type TrackId =
  | "python"
  | "html"
  | "javascript"
  | "react"
  | "cpp"
  | "java"
  | "sql"
  | "flutter"
  | "git";

export type CodeLang = "py" | "html" | "css" | "js" | "jsx" | "cpp" | "java" | "sql" | "dart" | "bash";

export type TrackCategory = "web" | "mobile" | "data" | "cs";

export interface Lesson {
  videoId: string;
  title: string;
  instructor: string;
  duration: string;
  stage: string;
  takeaways: [string, string, string];
  challenge: string;
  code: string;
  lang: CodeLang;
}

export interface Track {
  id: TrackId;
  name: string;
  arabicName: string;
  description: string;
  categories: TrackCategory[];
  difficulty: "سهل للبداية" | "متوسط" | "يحتاج تأسيس";
  accent: string;
  accent2: string;
  fileName: string;
  starterLang: CodeLang;
  starter: string;
  compare: {
    difficulty: number;
    speed: number;
    speedNote: string;
    uses: string;
    frameworks: string;
    firstProject: string;
  };
  lessons: Lesson[];
}

export type Goal = "web" | "python" | "mobile" | "cs" | "all";
export type Level = "beginner" | "basics" | "builder";

export type View = "home" | "course" | "tools" | "lab" | "roadmaps" | "certs";

export type LabId = "sandbox" | "json" | "regex" | "glass" | "color" | "quick";

export interface NavTarget {
  view: View;
  trackId?: TrackId;
  lessonId?: string;
  toolId?: string;
  labId?: LabId;
  roadmapId?: string;
}
