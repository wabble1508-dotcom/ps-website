import { de } from "./translations/de";
import { en } from "./translations/en";

export type Language =
  | "de"
  | "en"
  | "es"
  | "fr"
  | "it"
  | "tr"
  | "ro"
  | "ru"
  | "bg"
  | "ar"
  | "zh"
  | "fa"
  | "ps";

type Dict = typeof de;

// Nur Deutsch und Englisch sind fest im Startpaket (Grundsprache und Ersatz). Alle anderen Sprachen werden erst geladen,
// wenn sie gebraucht werden – das spart beim Start auf dem Handy rund 80 KB Programmcode.
export const translations: Partial<Record<Language, Dict>> & {
  de: Dict;
  en: Dict;
} = {
  de,
  en: en as unknown as Dict,
};

const loaders: Record<Exclude<Language, "de" | "en">, () => Promise<Dict>> = {
  es: () => import("./translations/es").then((m) => m.es as unknown as Dict),
  fr: () => import("./translations/fr").then((m) => m.fr as unknown as Dict),
  it: () => import("./translations/it").then((m) => m.it as unknown as Dict),
  tr: () => import("./translations/tr").then((m) => m.tr as unknown as Dict),
  ro: () => import("./translations/ro").then((m) => m.ro as unknown as Dict),
  ru: () => import("./translations/ru").then((m) => m.ru as unknown as Dict),
  bg: () => import("./translations/bg").then((m) => m.bg as unknown as Dict),
  ar: () => import("./translations/ar").then((m) => m.ar as unknown as Dict),
  zh: () => import("./translations/zh").then((m) => m.zh as unknown as Dict),
  fa: () => import("./translations/fa").then((m) => m.fa as unknown as Dict),
  ps: () => import("./translations/ps").then((m) => m.ps as unknown as Dict),
};

export const loadTranslations = async (lang: Language): Promise<void> => {
  if (translations[lang]) return;
  translations[lang] = await loaders[lang as Exclude<Language, "de" | "en">]();
};
