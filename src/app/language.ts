export type Language = "en" | "fil";

export function translator(language: Language) {
  return (english: string, filipino: string) => language === "fil" ? filipino : english;
}

export function sitePath(language: Language, path: string) {
  return language === "fil" ? `/fil${path === "/" ? "" : path}` : path;
}

export function dateLocale(language: Language) {
  return language === "fil" ? "fil-PH" : "en-PH";
}
