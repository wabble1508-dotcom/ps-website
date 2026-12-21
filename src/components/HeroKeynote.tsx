import { useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { CalendarCheck, Check, Phone } from "lucide-react";
import { LiquidCanvas } from "@/components/liquid/LiquidCanvas";
import { ExternalEmbed } from "@/components/ExternalEmbed";
import { useLanguage } from "@/components/LanguageContext";

// Kopfbereich der Startseite: flüssige 3D-Form (Three.js, reagiert auf Maus und Scrollen) im
// Hintergrund, sachliche Schrift, klare Zusagen. Ohne WebGL oder bei reduzierter Bewegung: ruhiger Farbverlauf.

type L = { de: string; en: string; tr: string };

// Hintergrundvideo, stumm und in Dauerschleife hinter der 3D-Form. Bevorzugt die eigene Datei
// (public/media/hero/hero.mp4 – startet sofort, ohne Cookie-Abfrage); fehlt sie, läuft das
// YouTube-Video stumm nach Einwilligung.
const VIDEO_FILE = "/media/hero/hero.mp4";
const YT_ID = "xycMn76O0M0";
const YT_SRC = `https://www.youtube-nocookie.com/embed/${YT_ID}?autoplay=1&mute=1&controls=0&loop=1&playlist=${YT_ID}&playsinline=1&rel=0&iv_load_policy=3&disablekb=1&modestbranding=1`;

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
  const [ownVideo, setOwnVideo] = useState(true);
  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end start"] });
  // Text gleitet beim Wegscrollen langsamer nach oben und blendet aus (Tiefenwirkung)
  const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -90]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.85], [1, reduce ? 1 : 0.15]);

  return (
    <section ref={sectionRef} className="dark relative isolate -mt-[4.5rem] flex min-h-[88svh] items-center overflow-hidden bg-[#0a1820] pt-[4.5rem] text-white md:-mt-[5.25rem] md:pt-[5.25rem]">
      {/* Hintergrund: stummes Video (gedimmt), davor die flüssige 3D-Form */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="absolute inset-0 opacity-40">
          {ownVideo ? (
            <video
              className="h-full w-full object-cover"
              src={VIDEO_FILE}
              poster="/media/hero/pankaj-hero.jpg"
              autoPlay={!reduce}
              muted
              loop
              playsInline
              preload="metadata"
              disablePictureInPicture
              tabIndex={-1}
              onError={() => setOwnVideo(false)}
            />
          ) : (
            <>
              <img src="/media/hero/pankaj-hero.jpg" alt="" width={1280} height={720} className="h-full w-full object-cover object-[65%_center]" />
              {!reduce && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                  <ExternalEmbed
                    src={YT_SRC}
                    title="Hintergrundvideo"
                    className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2 border-0"
                    background
                  />
                </div>
              )}
            </>
          )}
        </div>
        <LiquidCanvas variant="hero" />
        {/* Lesbarkeit: auf dem Handy gleichmäßig, am Rechner nur links hinter dem Text */}
        <div className="absolute inset-0 bg-[#0a1820]/55 md:bg-transparent md:bg-gradient-to-r md:from-[#0a1820]/90 md:via-[#0a1820]/40 md:to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0a1820] to-transparent" />
      </div>

      <motion.div style={{ y: textY, opacity: textOpacity }} className="container mx-auto max-w-6xl px-4 py-20 md:py-28">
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
              data-liquid-energy
              onClick={onCta}
              className="inline-flex h-12 items-center justify-center rounded-md bg-white px-7 text-base font-semibold text-[#0a1820] transition-colors hover:bg-[#d9f3f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7ee3ee] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0a1820]"
            >
              {ctaLabel}
            </button>
            <Link
              to="/termin"
              data-liquid-energy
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
      </motion.div>
    </section>
  );
};
