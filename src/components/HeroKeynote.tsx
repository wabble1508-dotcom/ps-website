import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { CalendarCheck, Check, Phone } from "lucide-react";
import { HeroScene3D } from "@/components/three/HeroScene3D";
import { Magnetic } from "@/components/Magnetic";
import { useLanguage } from "@/components/LanguageContext";

// Kopfbereich der Startseite: flüssige 3D-Form (Three.js, reagiert auf Maus und Scrollen) im
// Hintergrund, sachliche Schrift, klare Zusagen. Ohne WebGL oder bei reduzierter Bewegung: ruhiger Farbverlauf.

type L = { de: string; en: string; tr: string };


const FACTS: L[] = [
  { de: "Verbindlicher Festpreis vor dem Start", en: "Binding fixed price before we start", tr: "Başlamadan önce bağlayıcı sabit fiyat" },
  { de: "Fester Ansprechpartner in Dortmund", en: "One fixed contact person in Dortmund", tr: "Dortmund'da sabit bir muhatap" },
  { de: "Antwort werktags innerhalb von 24 Stunden", en: "Reply within 24 hours on working days", tr: "İş günlerinde 24 saat içinde yanıt" },
];

type Props = {
  title: string;
  subtitle: string;
  ctaLabel: string;
  onCta: () => void;
  bookLabel: string;
  eyebrow: string;
  priceNote: string;
  previewLabel: string;
};

export const HeroKeynote = ({ title, subtitle, ctaLabel, onCta, bookLabel, eyebrow, priceNote, previewLabel }: Props) => {
  const { language } = useLanguage();
  const pick = (t: L) => (language === "en" ? t.en : language === "tr" ? t.tr : t.de);
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  // Text gleitet beim Wegscrollen langsamer nach oben und blendet aus (Tiefenwirkung)
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -90]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.85], [1, reduce ? 1 : 0.15]);

  return (
    <section ref={sectionRef} className="relative isolate -mt-[4.5rem] flex min-h-[92svh] items-center overflow-hidden bg-gradient-to-br from-[#eef8f9] via-white to-[#e6f3f5] pt-[4.5rem] text-[#0b1f2a] md:-mt-[5.25rem] md:pt-[5.25rem]">
      {/* Hintergrund: feines Raster wie auf einem Arbeitstisch */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 opacity-60"
        style={{ backgroundImage: "linear-gradient(#0f7c8614 1px, transparent 1px), linear-gradient(90deg, #0f7c8614 1px, transparent 1px)", backgroundSize: "48px 48px", maskImage: "radial-gradient(ellipse at 70% 50%, black, transparent 75%)" }}
      />

      <div className="container mx-auto grid max-w-7xl items-center gap-4 px-4 lg:grid-cols-[1fr_1.05fr]">
      <motion.div style={{ y: textY, opacity: textOpacity }} className="py-16 md:py-24">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <p className="text-sm font-semibold text-[#0f7c86]">{eyebrow}</p>
          <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-6 max-w-xl text-pretty text-lg text-[#3d5560]">{subtitle}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Magnetic className="[&>*]:w-full sm:[&>*]:w-auto">
            <button
              type="button"
              data-liquid-energy
              onClick={onCta}
              className="inline-flex h-12 items-center justify-center rounded-md bg-[#0b1f2a] px-7 text-base font-semibold text-white shadow-lg shadow-[#0f7c86]/20 transition-colors hover:bg-[#0f7c86] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c86] focus-visible:ring-offset-2"
            >
              {ctaLabel}
            </button>
            </Magnetic>
            <Magnetic className="[&>*]:w-full sm:[&>*]:w-auto">
            <Link
              to="/termin"
              data-liquid-energy
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#0b1f2a]/20 bg-white/70 px-6 text-base font-semibold text-[#0b1f2a] backdrop-blur transition-colors hover:border-[#0f7c86] hover:text-[#0f7c86] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0f7c86]"
            >
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              {bookLabel}
            </Link>
            </Magnetic>
          </div>

          <ul className="mt-8 grid gap-2 text-sm text-[#3d5560] sm:grid-cols-1">
            {FACTS.map((f) => (
              <li key={f.de} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#0f7c86]" aria-hidden="true" />
                {pick(f)}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#0b1f2a]/10 pt-6 text-sm">
            <span className="text-[#3d5560]">{priceNote}</span>
            <a href="tel:+4915207595260" className="inline-flex items-center gap-2 font-semibold text-[#0b1f2a] hover:underline">
              <Phone className="h-4 w-4 text-[#0f7c86]" aria-hidden="true" /> +49&nbsp;152&nbsp;0759&nbsp;5260
            </a>
            <a href="#vorschau" className="font-semibold text-[#0f7c86] hover:underline">
              {previewLabel}
            </a>
          </div>
        </motion.div>
      </motion.div>
        {/* 3D-Szene: Handy, Website, Google, SEO, App Store */}
        <div className="relative -mx-4 h-[26rem] overflow-hidden sm:h-[32rem] lg:mx-0 lg:h-[40rem] lg:overflow-visible">
          <div className="absolute inset-0 origin-center scale-[0.72] sm:scale-90 lg:scale-100">
            <HeroScene3D />
          </div>
        </div>
      </div>
    </section>
  );
};
