import React, { createContext, useContext, useState, useEffect } from "react";
import { applyLanguage } from "@/lib/i18n/overlay";
import { Language, loadTranslations, translations } from "@/lib/translations";

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (section: keyof (typeof translations)["de"], key: string) => string;
}

const VALID: Language[] = ["de", "en", "es", "fr", "it", "tr", "ro", "ru", "bg", "ar", "zh", "fa", "ps"];
const CHOSEN_KEY = "app_language_chosen";

// Land → Sprache (für Besucher, deren Gerätesprache wir nicht anbieten)
const COUNTRY_LANG: Record<string, Language> = {
  DE: "de", AT: "de", CH: "de", LI: "de", LU: "de",
  TR: "tr", CY: "tr",
  ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es", VE: "es", EC: "es", GT: "es", CU: "es", BO: "es", DO: "es", HN: "es", PY: "es", SV: "es", NI: "es", CR: "es", PA: "es", UY: "es",
  FR: "fr", BE: "fr", MC: "fr", SN: "fr", CI: "fr", CM: "fr", ML: "fr", BF: "fr", NE: "fr", TG: "fr", BJ: "fr", GA: "fr", CG: "fr", CD: "fr", HT: "fr",
  IT: "it", SM: "it", VA: "it",
  RO: "ro", MD: "ro",
  RU: "ru", BY: "ru", KZ: "ru", KG: "ru",
  BG: "bg",
  SA: "ar", AE: "ar", EG: "ar", IQ: "ar", JO: "ar", KW: "ar", LB: "ar", LY: "ar", MA: "ar", DZ: "ar", TN: "ar", OM: "ar", QA: "ar", BH: "ar", SY: "ar", YE: "ar", SD: "ar", PS: "ar", MR: "ar",
  CN: "zh", TW: "zh", HK: "zh", MO: "zh", SG: "zh",
  IR: "fa", TJ: "fa",
  AF: "ps",
};

// Suchmaschinen und Testwerkzeuge bekommen immer Deutsch (sonst würde Google die Seite z. B. auf Englisch erfassen)
const isBot = () => {
  try {
    return navigator.webdriver || /bot|crawl|spider|slurp|google|bing|yandex|baidu|duckduck|lighthouse|headless|preview|facebookexternalhit|whatsapp/i.test(navigator.userAgent);
  } catch {
    return true;
  }
};

// Reihenfolge: 1. selbst gewählte Sprache, 2. Sprache des Geräts/Browsers, 3. Land des Besuchers, 4. Deutsch
// (die Gerätesprache ist genauer als der Standort: z. B. türkischsprachige Kunden in Dortmund)
const detectLanguage = (): Language => {
  let saved: string | null = null;
  let chosen = false;
  try {
    saved = localStorage.getItem("app_language");
    // Früher wurde immer „de“ gespeichert – eine andere gespeicherte Sprache wurde also bewusst gewählt
    chosen = localStorage.getItem(CHOSEN_KEY) === "1" || (!!saved && saved !== "de");
  } catch {
    /* kein Speicher verfügbar */
  }
  if (chosen && saved && (VALID as string[]).includes(saved)) return saved as Language;
  if (isBot()) return "de";
  try {
    const list = navigator.languages?.length ? navigator.languages : [navigator.language];
    for (const l of list) {
      const code = (l || "").toLowerCase().split("-")[0];
      if (code === "prs") return "fa"; // Dari
      if ((VALID as string[]).includes(code)) return code as Language;
    }
  } catch {
    /* ignorieren */
  }
  const country = document.querySelector('meta[name="ps-country"]')?.getAttribute("content") || "";
  if (country) return COUNTRY_LANG[country] || "en";
  return "de";
};

const LanguageContext = createContext<LanguageContextType | undefined>(
  undefined,
);

export const LanguageProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [language, setLanguageState] = useState<Language>(() => detectLanguage());

  // Sprache selbst gewählt (Schalter im Kopf/Menü) → gilt ab jetzt immer, keine automatische Erkennung mehr
  const [, setLoadedCount] = useState(0);
  const setLanguage = (lang: Language) => {
    try {
      localStorage.setItem(CHOSEN_KEY, "1");
    } catch {
      /* privater Modus: dann gilt die Wahl nur bis zum Neuladen */
    }
    setLanguageState(lang);
  };

  useEffect(() => {
    try {
      localStorage.setItem("app_language", language);
    } catch {
      /* ignorieren */
    }
    void applyLanguage(language);
    // Sprachdatei nachladen (nur Deutsch/Englisch sind sofort da), danach neu anzeigen
    if (!translations[language])
      void loadTranslations(language)
        .then(() => setLoadedCount((n) => n + 1))
        .catch(() => {
          /* ohne Netz: deutscher Ersatztext */
        });
    document.documentElement.lang = language;
    document.documentElement.dir =
      language === "ar" || language === "fa" || language === "ps"
        ? "rtl"
        : "ltr";
  }, [language]);

  const t = (section: keyof (typeof translations)["de"], key: string) => {
    try {
      return (
        // @ts-ignore - dynamic key access
        translations[language]?.[section]?.[key] ||
        // @ts-ignore - dynamic key access
        translations["de"][section][key] ||
        key
      );
    } catch (e) {
      return key;
    }
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

const fallbackT = (_section: string, key: string) => key;

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    // Fallback for components rendered outside LanguageProvider
    return {
      language: "de" as Language,
      setLanguage: (_l: Language) => {},
      t: fallbackT,
    };
  }
  return context;
};
