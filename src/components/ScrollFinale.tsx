import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Bell, Code2, Palette, PenTool, Rocket, Search, Smartphone, TrendingUp } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { useContactForm } from "@/components/ContactFormDialog";
import { LiquidCanvas } from "@/components/liquid/LiquidCanvas";

// Höhepunkt kurz vor dem Kontakt: Beim Scrollen fliegt man durch einen Raum, aus der Tiefe kommen
// die Stationen eines Projekts entgegen, am Ende steht die Einladung in der Mitte.
// Bei „Bewegung reduzieren“: ruhiger Abschnitt mit derselben Einladung.
type L = { de: string; en: string; tr: string };

const ITEMS: { icon: typeof Rocket; label: L; x: number; y: number }[] = [
  { icon: PenTool, label: { de: "Skizze", en: "Sketch", tr: "Eskiz" }, x: -34, y: -18 },
  { icon: Palette, label: { de: "Design", en: "Design", tr: "Tasarım" }, x: 30, y: 16 },
  { icon: Code2, label: { de: "Code", en: "Code", tr: "Kod" }, x: -26, y: 22 },
  { icon: Smartphone, label: { de: "App", en: "App", tr: "Uygulama" }, x: 34, y: -20 },
  { icon: Search, label: { de: "Google", en: "Google", tr: "Google" }, x: -36, y: 4 },
  { icon: Bell, label: { de: "Anfragen", en: "Enquiries", tr: "Talepler" }, x: 24, y: 26 },
  { icon: Rocket, label: { de: "Livegang", en: "Launch", tr: "Yayın" }, x: 10, y: -28 },
  { icon: TrendingUp, label: { de: "Wachstum", en: "Growth", tr: "Büyüme" }, x: -14, y: -26 },
];

const UI = {
  title: { de: "Ihr Projekt als Nächstes", en: "Your project next", tr: "Sıradaki proje sizin" },
  sub: {
    de: "Von der ersten Idee bis zur fertigen App – mit einem festen Ansprechpartner aus Dortmund.",
    en: "From the first idea to the finished app – with one fixed contact in Dortmund.",
    tr: "İlk fikirden bitmiş uygulamaya – Dortmund'dan tek bir sabit muhatapla.",
  },
  cta: { de: "Projekt anfragen", en: "Request a project", tr: "Proje talep et" },
};

const SPACING = 900;

const FlyItem = ({ i, p, item, label }: { i: number; p: MotionValue<number>; item: (typeof ITEMS)[number]; label: string }) => {
  const total = (ITEMS.length + 1) * SPACING;
  const z = useTransform(p, [0, 0.85], [-(i + 1) * SPACING, total - (i + 1) * SPACING]);
  const opacity = useTransform(z, [-3600, -2200, 200, 650], [0, 1, 1, 0]);
  const rotate = useTransform(p, [0, 1], [i % 2 ? -14 : 14, i % 2 ? 10 : -10]);
  const Icon = item.icon;
  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      style={{ z, opacity, x: `${item.x}vw`, y: `${item.y}vh`, rotateZ: rotate }}
    >
      <div className="-translate-x-1/2 -translate-y-1/2">
        <div className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/80 px-5 py-4 shadow-[0_30px_70px_-30px_rgba(11,31,42,0.55)] backdrop-blur-md">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2bb3bf] to-[#0b5d66] text-white">
            <Icon className="h-5 w-5" />
          </span>
          <span className="whitespace-nowrap text-2xl font-semibold text-[#0b1f2a] md:text-3xl">{label}</span>
        </div>
      </div>
    </motion.div>
  );
};

export const ScrollFinale = () => {
  const { language } = useLanguage();
  const pick = (t: L) => (language === "en" ? t.en : language === "tr" ? t.tr : t.de);
  const { openForm } = useContactForm();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const endOpacity = useTransform(p, [0.8, 0.92], [0, 1]);
  const endScale = useTransform(p, [0.8, 0.95], [0.6, 1]);
  const endZ = useTransform(p, [0.8, 0.95], [-800, 0]);
  const bg = useTransform(p, [0, 0.85, 1], ["#ffffff", "#e3f3f5", "#d3edf0"]);

  if (reduce) {
    return (
      <section className="bg-[#eaf5f6] py-24 text-center text-[#0b1f2a]">
        <div className="container mx-auto max-w-3xl px-4">
          <h2 className="text-4xl font-semibold md:text-6xl">{pick(UI.title)}</h2>
          <p className="mt-4 text-lg text-[#3d5560]">{pick(UI.sub)}</p>
          <button type="button" onClick={() => openForm("contact", "Startseite – Finale")} className="mt-8 rounded-xl bg-[#0b1f2a] px-8 py-4 font-semibold text-white">
            {pick(UI.cta)}
          </button>
        </div>
      </section>
    );
  }

  return (
    <motion.section ref={ref} className="relative text-[#0b1f2a]" style={{ height: "420vh", backgroundColor: bg }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-70">
          <LiquidCanvas variant="ambient" />
        </div>
        {/* Ringe, die sich beim Flug drehen und öffnen */}
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center" style={{ perspective: 900 }}>
          {[0, 1, 2].map((r) => (
            <Ring key={r} r={r} p={p} />
          ))}
        </div>
        <div aria-hidden className="absolute inset-0 [transform-style:preserve-3d]" style={{ perspective: 1000 }}>
          {ITEMS.map((item, i) => (
            <FlyItem key={item.label.de} i={i} p={p} item={item} label={pick(item.label)} />
          ))}
        </div>
        <div className="absolute inset-0 flex items-center justify-center px-4" style={{ perspective: 1000 }}>
          <motion.div className="max-w-3xl text-center" style={{ opacity: endOpacity, scale: endScale, z: endZ }}>
            <h2 className="text-balance text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl">{pick(UI.title)}</h2>
            <p className="mx-auto mt-5 max-w-xl text-lg text-[#3d5560]">{pick(UI.sub)}</p>
            <button
              type="button"
              data-cursor={pick(UI.cta)}
              onClick={() => openForm("contact", "Startseite – Finale")}
              className="mt-8 rounded-xl bg-[#0b1f2a] px-8 py-4 text-lg font-semibold text-white shadow-[0_20px_50px_-20px_rgba(11,31,42,0.7)] transition-colors hover:bg-[#0f7c86]"
            >
              {pick(UI.cta)}
            </button>
          </motion.div>
        </div>
      </div>
    </motion.section>
  );
};

// Ringe öffnen sich beim Flug und drehen sich unterschiedlich schnell
const Ring = ({ r, p }: { r: number; p: MotionValue<number> }) => {
  const scale = useTransform(p, [0, 1], [0.5 + r * 0.1, 2.6 + r * 0.4]);
  const rotateZ = useTransform(p, [0, 1], [r * 30, r % 2 ? -200 : 240]);
  return (
    <motion.div
      className="absolute rounded-full border-2 border-dashed border-[#0f7c86]/30"
      style={{ width: `${40 + r * 22}vmin`, height: `${40 + r * 22}vmin`, scale, rotateX: 62, rotateZ }}
    />
  );
};
