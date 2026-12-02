import { Link } from "react-router-dom";
import { FeaturePage } from "@/components/FeaturePage";
import { useLanguage } from "@/components/LanguageContext";
import { webseiten } from "@/lib/pageContent/webseiten";
import { buildFeaturePage } from "@/lib/pageContent/builder";
import type { LanguageCode } from "@/lib/pageContent/types";

// Interne Verlinkung: hilft Google, die Leistungsseiten zu finden, und gibt
// Besuchern den nächsten Schritt (Preise, Webdesign vor Ort, Apps).
const FURTHER_LINKS = [
  {
    to: "/preise",
    de: "Preise für Websites",
    en: "Website prices",
    tr: "Web sitesi fiyatları",
  },
  {
    to: "/webdesign-dortmund",
    de: "Webdesign Dortmund",
    en: "Web design Dortmund",
    tr: "Web tasarım Dortmund",
  },
  {
    to: "/webdesign-ruhrgebiet",
    de: "Webdesign Ruhrgebiet",
    en: "Web design Ruhr area",
    tr: "Web tasarım Ruhr bölgesi",
  },
  {
    to: "/app-entwicklung",
    de: "App-Entwicklung",
    en: "App development",
    tr: "Uygulama geliştirme",
  },
  {
    to: "/ki-telefon-assistent",
    de: "KI-Telefonassistent",
    en: "AI phone assistant",
    tr: "Yapay zeka telefon asistanı",
  },
];

export default function WebseitenPage() {
  const { language } = useLanguage();
  const textContent = webseiten[language as LanguageCode] || webseiten.de;

  const data = buildFeaturePage(textContent, {
    heroIconUrl:
      "/media/raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Laptop/3D/laptop_3d.png",
    problemImage:
      "/media/vibe.filesafe.space/1778931020193405557/assets/89a297ba-38fa-4d32-868f-8fced24edf8b.webp",
    cardIcons: [
      "/media/raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Laptop/3D/laptop_3d.png",
      "/media/raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Magnifying_glass_tilted_left/3D/magnifying_glass_tilted_left_3d.png",
      "/media/raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets/Mobile_phone/3D/mobile_phone_3d.png",
    ],
    videoUrl: "https://www.youtube.com/embed/FVhB4JsqCbA?rel=0",
  });

  return (
    <>
      <FeaturePage data={data} />
      <section className="border-t border-border bg-muted/30 py-12">
        <div className="container mx-auto max-w-4xl px-4">
          <h2 className="mb-6 text-center text-2xl font-bold text-foreground">
            {language === "de"
              ? "Das könnte Sie auch interessieren"
              : language === "tr"
                ? "Bunlar da ilginizi çekebilir"
                : "You might also be interested in"}
          </h2>
          <div className="flex flex-wrap justify-center gap-3">
            {FURTHER_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                {language === "en" ? l.en : language === "tr" ? l.tr : l.de}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
