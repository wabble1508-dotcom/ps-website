import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { CalendarCheck, Check, Phone } from "lucide-react";
import { ExternalEmbed } from "@/components/ExternalEmbed";
import { useLanguage } from "@/components/LanguageContext";

// Kopfbereich der Startseite im Stil einer B2B-Firma: Video im Hintergrund (von YouTube erst nach
// Einwilligung, bis dahin das Standbild von der eigenen Domain), sachliche Schrift, klare Zusagen.
const VIDEO_ID = "xycMn76O0M0";
const VIDEO_SRC = `https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&mute=1&controls=0&loop=1&playlist=${VIDEO_ID}&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&modestbranding=1`;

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

  return (
    <section className="dark relative isolate -mt-[4.5rem] flex min-h-[88svh] items-center overflow-hidden bg-[#0a1820] pt-[4.5rem] text-white md:-mt-[5.25rem] md:pt-[5.25rem]">
      {/* Hintergrund: Standbild, darüber (nach Einwilligung) das Video */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <picture>
          <source media="(max-width: 640px)" srcSet="/media/hero/pankaj-hero-sm.jpg" />
          <img
            src="/media/hero/pankaj-hero.jpg"
            alt=""
            fetchPriority="high"
            width={1280}
            height={720}
            className="h-full w-full object-cover object-[65%_center]"
          />
        </picture>
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <ExternalEmbed
            src={VIDEO_SRC}
            title="Hintergrundvideo"
            className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2 border-0"
            background
          />
        </div>
        {/* Abdunkeln für gute Lesbarkeit: auf dem Handy gleichmäßig, am Rechner von links */}
        <div className="absolute inset-0 bg-[#0a1820]/75 md:bg-transparent md:bg-gradient-to-r md:from-[#0a1820]/95 md:via-[#0a1820]/75 md:to-[#0a1820]/20" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0a1820] to-transparent" />
      </div>

      <div className="container mx-auto max-w-6xl px-4 py-20 md:py-28">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-2xl"
        >
          <p className="text-sm font-medium text-white/75">{eyebrow}</p>
          <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.08] sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-6 max-w-xl text-pretty text-lg text-white/85">{subtitle}</p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onCta}
              className="inline-flex h-12 items-center justify-center rounded-md bg-white px-7 text-base font-semibold text-[#0a1820] transition-colors hover:bg-[#d9f3f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ee3ee] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a1820]"
            >
              {ctaLabel}
            </button>
            <Link
              to="/termin"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-white/35 px-6 text-base font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ee3ee]"
            >
              <CalendarCheck className="h-4 w-4" aria-hidden="true" />
              {bookLabel}
            </Link>
          </div>

          <ul className="mt-8 grid gap-2 text-sm text-white/85 sm:grid-cols-1">
            {FACTS.map((f) => (
              <li key={f.de} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#7ee3ee]" aria-hidden="true" />
                {pick(f)}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/15 pt-6 text-sm">
            <span className="text-white/75">{priceNote}</span>
            <a href="tel:+4915207595260" className="inline-flex items-center gap-2 font-semibold text-white hover:underline">
              <Phone className="h-4 w-4 text-[#7ee3ee]" aria-hidden="true" /> +49&nbsp;152&nbsp;0759&nbsp;5260
            </a>
            <a href="#vorschau" className="font-semibold text-[#7ee3ee] hover:underline">
              {previewLabel}
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
