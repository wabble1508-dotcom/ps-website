import { Button } from "@/components/ui/button";

import { useContactForm } from "@/components/ContactFormDialog";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/components/LanguageContext";
import { translations } from "@/lib/translations";
import { WorldJourney } from "@/components/world/WorldJourney";
import { PotentialCalculator } from "@/components/PotentialCalculator";
import { FaqAccordion } from "@/components/FaqAccordion";
import { ScrollStage } from "@/components/ScrollStage";
import { CursorFollower } from "@/components/CursorFollower";
import { SectionHead } from "@/components/SectionHead";
import { LogoSliderSection } from "@/components/LogoAndReferences";
import { ContactSection } from "@/components/ContactSection";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";

const Index = () => {
  const { openForm } = useContactForm();
  const { t, language } = useLanguage();
  useSmoothScroll();

  const pick = (de: string, en: string) => (language === "en" ? en : de);

  const heroTitle = t("home", "heroTitle");

  const deHome = translations.de.home;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const faqsRaw = t("home", "faqItems") as any;
  const faqs: { question: string; answer: string }[] = Array.isArray(faqsRaw)
    ? faqsRaw
    : Array.isArray(deHome.faqItems)
      ? (deHome.faqItems as { question: string; answer: string }[])
      : [];


  return (
    <div className="w-full">
      <SEO
        localBusiness
        canonical="/"
        title={
          language === "tr"
            ? "Profesyonel Web Siteleri & Web Tasarım | AI Otomasyon tek elden | PS Professional Solutions"
            : pick(
                "Webdesign & professionelle Webseiten | KI-Automatisierung aus einer Hand | PS Professional Solutions",
                "Professional Websites & Web Design | AI Automation from one source | PS Professional Solutions",
              )
        }
        description={
          language === "tr"
            ? "PS Professional Solutions ile profesyonel web siteleri ve web tasarımı. AI canlı sohbet ve randevu sistemi entegre SEO uyumlu web siteleri programlıyoruz – hepsi tek elden. Web sitesi kontrolünüzü şimdi güvence altına alın!"
            : pick(
                "Professionelle Webseiten & Webdesign von PS Professional Solutions. Wir programmieren SEO-optimierte Websites mit KI-Automatisierung, KI-Live-Chat und Terminbuchung – alles aus einer Hand. Jetzt Website-Check sichern!",
                "Professional websites & web design by PS Professional Solutions. We program SEO-optimized websites with AI automation, AI live chat and appointment booking – all from one source. Secure your website check now!",
              )
        }
        keywords="Webdesign, professionelle Webseiten, Website erstellen lassen, Homepage programmieren, SEO-optimierte Website, KI-Automatisierung, KI Live-Chat, Terminbuchung Automation, Webdesign Agentur, maßgeschneiderte Website"
        faqs={faqs}
      />
      <CursorFollower />
      {/* Die Reise: Scrollen fliegt eine Kamera durch einen 3D-Raum */}
      <WorldJourney title={heroTitle} subtitle={t("home", "heroSubtitle")} />

      {/* Umsatz- & Zeitersparnis-Rechner */}
      <ScrollStage variant="tilt">
      <PotentialCalculator />
      </ScrollStage>

      <ScrollStage variant="rise">
      <LogoSliderSection />
      </ScrollStage>




      {/* Kontakt direkt auf der Seite */}
      <ScrollStage variant="zoom">
      <ContactSection />
      </ScrollStage>

      {/* FAQ Section */}
      <section id="faqs" className="py-20 bg-background">
        <div className="container mx-auto max-w-6xl px-4">
          <SectionHead index="06" kicker="FAQ" title={t("home", "faqTitle")} sub={t("home", "faqDesc")} />
          <FaqAccordion items={faqs} />
          <div className="mt-12 text-center">
            <h3 className="mb-6 text-2xl font-bold">
              {t("home", "faqFooterTitle")}
            </h3>
            <Button
              size="lg"
              className="h-auto min-h-[3.5rem] py-3 px-4 sm:px-8 text-base sm:text-lg font-semibold w-full sm:w-auto whitespace-normal"
              onClick={() => openForm("contact", "Startseite - FAQ")}
            >
              {t("home", "faqBtn")}
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
