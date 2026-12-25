import type { ReactNode } from "react";
import type { CodeLang } from "../types";

const KEYWORDS: Record<CodeLang, string> = {
  py: "def return for in if else elif while class import from as raise with try except True False None self and or not",
  js: "const let var function return for if else while async await try catch throw new class import from export default true false null undefined",
  jsx: "const let var function return for if else async await new class import from export default true false null",
  cpp: "include using namespace int long double char bool void return for if else while class public private const auto true false",
  java: "public private static final class record void int String boolean return for if else while new var import",
  sql: "SELECT FROM WHERE JOIN LEFT RIGHT INNER ON GROUP BY HAVING ORDER DESC ASC INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE PRIMARY KEY REFERENCES CHECK BETWEEN AND OR NOT NULL UNIQUE INTEGER TEXT AS WITH OVER PARTITION COUNT SUM AVG ROW_NUMBER",
  dart: "import class extends void const final return if else for while super this new bool int String true false null",
  bash: "git cd echo flutter init add commit switch merge clone pull push stash revert remote",
  html: "",
  css: "",
};

const COMMENT: Record<CodeLang, string> = {
  py: "#[^\\n]*",
  bash: "#[^\\n]*",
  js: "\\/\\/[^\\n]*",
  jsx: "\\/\\/[^\\n]*",
  cpp: "\\/\\/[^\\n]*",
  java: "\\/\\/[^\\n]*",
  dart: "\\/\\/[^\\n]*",
  sql: "--[^\\n]*",
  html: "<!--[\\s\\S]*?-->",
  css: "\\/\\*[\\s\\S]*?\\*\\/",
};

export function highlight(code: string, lang: CodeLang): ReactNode[] {
  const words = KEYWORDS[lang].split(" ").filter(Boolean);
  const parts: [string, string][] = [
    ["com", COMMENT[lang]],
    ["str", `"(?:[^"\\\\\\n]|\\\\.)*"|'(?:[^'\\\\\\n]|\\\\.)*'|\`(?:[^\`\\\\]|\\\\.)*\``],
  ];
  if (lang === "html" || lang === "jsx") parts.push(["tag", "<\\/?[A-Za-z!][\\w-]*|\\/?>"]);
  if (lang === "css") parts.push(["tag", "[.#@][A-Za-z][\\w-]*"], ["attr", "[a-z-]+(?=\\s*:)"]);
  if (lang === "html" || lang === "jsx") parts.push(["attr", "\\b[a-zA-Z-]+(?==)"]);
  parts.push(["num", "#[0-9a-fA-F]{6}\\b|\\b\\d+(?:\\.\\d+)?(?:px|ms|s)?\\b"]);
  if (words.length) parts.push(["kw", `\\b(?:${words.join("|")})\\b`]);
  parts.push(["fn", "\\b[A-Za-z_]\\w*(?=\\()"]);

  const re = new RegExp(parts.map(([, p]) => `(${p})`).join("|"), "g");
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of code.matchAll(re)) {
    const i = m.index;
    if (i > last) out.push(code.slice(last, i));
    const group = m.slice(1).findIndex((g) => g !== undefined);
    out.push(
      <span key={i} className={`tk-${parts[group][0]}`}>
        {m[0]}
      </span>,
    );
    last = i + m[0].length;
  }
  out.push(code.slice(last));
  return out;
}
