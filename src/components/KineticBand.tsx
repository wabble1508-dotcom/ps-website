import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useLanguage } from "@/components/LanguageContext";

// Großes Schriftband: zwei Zeilen laufen beim Scrollen gegeneinander.
// Bei „Bewegung reduzieren“ steht es still.
type L = { de: string; en: string; tr: string };
const ROW_A: L[] = [
  { de: "Websites", en: "Websites", tr: "Web siteleri" },
  { de: "Apps", en: "Apps", tr: "Uygulamalar" },
  { de: "Online-Shops", en: "Online shops", tr: "Online mağazalar" },
  { de: "Terminbuchung", en: "Booking", tr: "Randevu" },
];
const ROW_B: L[] = [
  { de: "gefunden bei Google", en: "found on Google", tr: "Google'da bulunur" },
  { de: "schnell auf dem Handy", en: "fast on mobile", tr: "mobilde hızlı" },
  { de: "programmiert in Dortmund", en: "coded in Dortmund", tr: "Dortmund'da kodlandı" },
];

const ROW_A2: L[] = [
  { de: "Ihre Idee", en: "Your idea", tr: "Fikriniz" },
  { de: "Ihre Website", en: "Your website", tr: "Web siteniz" },
  { de: "Ihre App", en: "Your app", tr: "Uygulamanız" },
];
const ROW_B2: L[] = [
  { de: "Festpreis vorab", en: "fixed price upfront", tr: "önceden sabit fiyat" },
  { de: "ein Ansprechpartner", en: "one contact person", tr: "tek muhatap" },
  { de: "Antwort in 24 Stunden", en: "reply within 24 hours", tr: "24 saatte yanıt" },
];

const Star = () => (
  <svg aria-hidden viewBox="0 0 40 40" className="mx-6 h-8 w-8 shrink-0 md:mx-10 md:h-12 md:w-12">
    <defs>
      <radialGradient id="kb-g" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stopColor="#bff3f7" />
        <stop offset="55%" stopColor="#2bb3bf" />
        <stop offset="100%" stopColor="#0b5d66" />
      </radialGradient>
    </defs>
    <path d="M20 0C21.5 12 28 18.5 40 20 28 21.5 21.5 28 20 40 18.5 28 12 21.5 0 20 12 18.5 18.5 12 20 0Z" fill="url(#kb-g)" />
  </svg>
);

const Row = ({ words, outline }: { words: string[]; outline?: boolean }) => (
  <div className="flex shrink-0 items-center">
    {[...words, ...words, ...words].map((w, i) => (
      <span key={i} className="flex items-center">
        <span
          className={`whitespace-nowrap text-5xl font-semibold tracking-tight md:text-8xl ${outline ? "text-transparent" : "text-[#0b1f2a]"}`}
          style={outline ? { WebkitTextStroke: "1.5px #0f7c86" } : undefined}
        >
          {w}
        </span>
        <Star />
      </span>
    ))}
  </div>
);

export const KineticBand = ({ variant = "a" }: { variant?: "a" | "b" }) => {
  const { language } = useLanguage();
  const pick = (t: L) => (language === "en" ? t.en : language === "tr" ? t.tr : t.de);
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const xA = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "-30%"]);
  const xB = useTransform(scrollYProgress, [0, 1], reduce ? ["-20%", "-20%"] : ["-35%", "-5%"]);
  const rotate = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-3, -1]);

  return (
    <div ref={ref} aria-hidden className="relative overflow-hidden bg-white py-14 md:py-20">
      <motion.div style={{ rotate }} className="space-y-3 md:space-y-5">
        <motion.div style={{ x: xA }} className="flex">
          <Row words={(variant === "a" ? ROW_A : ROW_A2).map(pick)} />
        </motion.div>
        <motion.div style={{ x: xB }} className="flex">
          <Row words={(variant === "a" ? ROW_B : ROW_B2).map(pick)} outline />
        </motion.div>
      </motion.div>
    </div>
  );
};
