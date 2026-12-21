import { useRef, useState } from "react";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Bell, Search, Star } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { LiquidCanvas } from "@/components/liquid/LiquidCanvas";

// Scroll-Reise „Vom ersten Strich bis zur fertigen App“: Der Bildschirm bleibt stehen, während
// beim Scrollen eine Beispiel-Website entsteht – Skizze, Design, Code, Handy/App, online & gefunden.
// Das sind echte Arbeitsschritte, deshalb sind sie nummeriert. Bei „Bewegung reduzieren“: ruhige Liste.

type L = { de: string; en: string; tr: string };

const STEPS: { title: L; text: L }[] = [
  {
    title: { de: "Idee & Skizze", en: "Idea & sketch", tr: "Fikir ve eskiz" },
    text: {
      de: "Wir hören zu und skizzieren den Aufbau. Was Ihre Kunden suchen, kommt nach oben.",
      en: "We listen and sketch the structure. What your customers look for goes to the top.",
      tr: "Dinliyor ve yapıyı çiziyoruz. Müşterilerinizin aradığı şey en üste gelir.",
    },
  },
  {
    title: { de: "Design", en: "Design", tr: "Tasarım" },
    text: {
      de: "Farben, Schrift und Bilder in Ihrem Stil – entworfen für Ihren Betrieb, nicht aus dem Baukasten.",
      en: "Colours, type and images in your style – designed for your business, not from a site builder.",
      tr: "Sizin tarzınızda renkler, yazı ve görseller – site oluşturucudan değil, işletmeniz için tasarlandı.",
    },
  },
  {
    title: { de: "Programmierung", en: "Development", tr: "Programlama" },
    text: {
      de: "Sauberer Code: schnell geladen, sicher und für Google und KI-Suchen gut lesbar.",
      en: "Clean code: fast to load, secure and easy to read for Google and AI search.",
      tr: "Temiz kod: hızlı yüklenir, güvenlidir, Google ve AI aramaları için kolay okunur.",
    },
  },
  {
    title: { de: "Handy & App", en: "Mobile & app", tr: "Mobil ve uygulama" },
    text: {
      de: "Jede Seite passt sich dem Handy an – auf Wunsch auch als App für iOS und Android.",
      en: "Every page adapts to phones – and on request as an app for iOS and Android.",
      tr: "Her sayfa telefona uyum sağlar – isterseniz iOS ve Android uygulaması olarak da.",
    },
  },
  {
    title: { de: "Online & gefunden", en: "Live & found", tr: "Yayında ve bulunur" },
    text: {
      de: "Live geschaltet, bei Google eingetragen – und die ersten Anfragen kommen direkt bei Ihnen an.",
      en: "Launched, listed on Google – and the first enquiries land straight with you.",
      tr: "Yayında, Google'a kayıtlı – ve ilk talepler doğrudan size ulaşır.",
    },
  },
];

const UI = {
  title: { de: "Vom ersten Strich bis zur fertigen App", en: "From the first sketch to the finished app", tr: "İlk çizgiden bitmiş uygulamaya" },
  sub: {
    de: "Scrollen Sie durch ein Projekt – so entsteht Ihre Website bei uns.",
    en: "Scroll through a project – this is how your website comes together.",
    tr: "Bir projeyi kaydırarak gezin – siteniz bizde böyle oluşur.",
  },
  example: { de: "Beispielprojekt", en: "Sample project", tr: "Örnek proje" },
  notif: { de: "Neue Terminanfrage über die Website", en: "New booking request via the website", tr: "Web sitesinden yeni randevu talebi" },
  notifSub: { de: "Donnerstag, 10:30 Uhr", en: "Thursday, 10:30", tr: "Perşembe, 10:30" },
  brand: { de: "Ihr Betrieb", en: "Your business", tr: "İşletmeniz" },
  tagline: { de: "Ihr Angebot, schön gezeigt", en: "Your offer, beautifully shown", tr: "Teklifiniz, güzelce sunuldu" },
  query: { de: "ihr angebot dortmund", en: "your service dortmund", tr: "hizmetiniz dortmund" },
  result: { de: "Ihr Betrieb – Ihr Angebot in Dortmund", en: "Your business – your service in Dortmund", tr: "İşletmeniz – Dortmund'da hizmetiniz" },
  cta: { de: "Termin buchen", en: "Book appointment", tr: "Randevu al" },
  services: [
    { de: "Leistungen", en: "Services", tr: "Hizmetler" },
    { de: "Über uns", en: "About us", tr: "Hakkımızda" },
    { de: "Kontakt", en: "Contact", tr: "İletişim" },
  ] as L[],
};

const CODE = `<header class="nav">Ihr Betrieb</header>
<main>
  <h1>Ihr Betrieb</h1>
  <p>Ihr Angebot, schön gezeigt</p>
  <a href="/termin" class="btn">
    Termin buchen
  </a>
</main>
<script>
  bookings.connect("google")
</script>`;

// Bereich 0…1 des Scrollfortschritts auf 0…1 abbilden
const useRange = (p: MotionValue<number>, from: number, to: number) => useTransform(p, [from, to], [0, 1], { clamp: true });

export const ScrollJourney = () => {
  const { language } = useLanguage();
  const pick = (t: L) => (language === "en" ? t.en : language === "tr" ? t.tr : t.de);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [step, setStep] = useState(0);
  const [chars, setChars] = useState(0);
  const [phone, setPhone] = useState(false);

  useMotionValueEvent(p, "change", (v) => {
    setStep(Math.min(STEPS.length - 1, Math.floor(v * STEPS.length * 0.999)));
    setChars(Math.round(Math.min(Math.max((v - 0.42) / 0.16, 0), 1) * CODE.length));
    setPhone(v >= 0.62);
  });

  // 1 Skizze: Umrisse zeichnen sich (von links nach rechts)
  const sketch = useRange(p, 0.02, 0.17);
  const sketchClip = useTransform(sketch, (v) => `inset(0 ${100 - v * 100}% 0 0)`);
  const sketchOpacity = useTransform(p, [0.28, 0.36], [1, 0]);
  // 2 Design: Farben und Inhalte erscheinen
  const design = useRange(p, 0.22, 0.36);
  // 3 Code: Fenster schiebt sich herein und wieder hinaus
  // 4 Handy: Rahmen wird schmal und runder
  const narrow = typeof window !== "undefined" && window.innerWidth < 640;
  const frameW = useTransform(p, [0.619, 0.62], [100, narrow ? 68 : 46]);
  const frameWidth = useTransform(frameW, (v) => `${v}%`);
  const frameRadius = useTransform(p, [0.619, 0.62], [14, 36]);
  // 5 Online: Google-Treffer und Anfrage
  const google = useRange(p, 0.8, 0.88);
  const googleY = useTransform(google, [0, 1], [40, 0]);
  const notif = useRange(p, 0.9, 0.96);
  const notifY = useTransform(notif, [0, 1], [-30, 0]);
  const bar = useTransform(p, [0, 1], ["0%", "100%"]);
  // 3D-Kamera: Skizze liegt flach wie auf dem Tisch und richtet sich auf, Design fliegt in Ebenen
  // auseinander, das Handy dreht sich einmal, am Ende schwebt alles schräg im Raum.
  const rotX = useTransform(p, [0, 0.16, 0.22, 0.3, 0.38, 0.8, 0.9, 1], [58, 22, 8, 14, 0, 0, 10, 12]);
  // Handy-Wechsel als Karten-Flip: auf die Kante drehen (0.56–0.62), als Handy zurückkommen (0.62–0.68)
  const flipIn = useTransform(p, [0.56, 0.62], [0, 90]);
  const flipOut = useTransform(p, [0.62, 0.68], [-90, 0]);
  const tilt = useTransform(p, [0.22, 0.3, 0.38, 0.8, 0.9, 1], [0, -32, 0, 0, -20, -24]);
  const rotY = useTransform([p, flipIn, flipOut, tilt], ([v, a, b, t]: number[]) => (v < 0.62 ? a : b) + t);
  const rotZ = useTransform(p, [0, 0.16, 0.22], [-8, -2, 0]);
  const explode = useTransform(p, [0.22, 0.29, 0.33, 0.38], [0, 1, 1, 0]);
  const stageScale = useTransform(p, [0, 0.16, 0.56, 0.62, 0.68], [0.82, 1, 1, 0.88, 1]);
  const codeZ = useTransform(p, [0.4, 0.46, 0.6, 0.64], [600, 40, 40, -400]);
  const codeOpacity = useTransform(p, [0.4, 0.44, 0.6, 0.64], [0, 1, 1, 0]);
  const codeRot = useTransform(p, [0.4, 0.46], [-25, 0]);
  const googleZ = useTransform(google, [0, 1], [-300, 140]);
  const notifZ = useTransform(notif, [0, 1], [400, 180]);

  if (reduce) {
    return (
      <section className="bg-[#f4f9fa] py-20 text-[#0b1f2a] md:py-24">
        <div className="container mx-auto max-w-6xl px-4">
          <h2 className="text-balance text-4xl font-semibold leading-[1.08] md:text-5xl">{pick(UI.title)}</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-5">
            {STEPS.map((s, i) => (
              <li key={s.title.de}>
                <span className="text-sm text-[#0f7c86]">{i + 1}</span>
                <h3 className="mt-1 font-semibold">{pick(s.title)}</h3>
                <p className="mt-1 text-sm text-[#3d5560]">{pick(s.text)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  const ink = "#0b1f2a";
  const accent = "#0f7c86";

  return (
    <section ref={ref} className="relative bg-gradient-to-b from-white via-[#f1f8f9] to-white text-[#0b1f2a]" style={{ height: "520vh" }}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-20 md:pt-24">
        {/* 3D-Form schwebt hinter der Bühne mit */}
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-60">
          <LiquidCanvas variant="ambient" />
        </div>
        <div className="container relative mx-auto grid h-full max-w-7xl gap-6 px-4 pb-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-12">
          {/* Text: aktueller Schritt */}
          <div className="order-2 lg:order-1">
            <h2 className="hidden text-balance text-4xl font-semibold leading-[1.08] lg:block lg:text-5xl">{pick(UI.title)}</h2>
            <p className="mt-4 hidden text-lg text-[#3d5560] lg:block">{pick(UI.sub)}</p>
            <ol className="mt-2 space-y-1 lg:mt-10">
              {STEPS.map((s, i) => {
                const active = i === step;
                return (
                  <li key={s.title.de} className={`transition-all duration-500 ${active ? "opacity-100" : "hidden opacity-40 lg:block"}`}>
                    <div className="flex items-baseline gap-3">
                      <span className={`text-sm tabular-nums ${active ? "text-[#0f7c86]" : "text-[#3d5560]"}`}>{i + 1}</span>
                      <h3 className={`font-semibold transition-all duration-500 ${active ? "text-2xl lg:text-3xl" : "text-lg"}`}>{pick(s.title)}</h3>
                    </div>
                    <div className={`grid transition-[grid-template-rows] duration-500 ${active ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <p className="overflow-hidden pl-7 pt-1 text-base text-[#3d5560]">{pick(s.text)}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-[#0b1f2a]/10" aria-hidden="true">
              <motion.div className="h-full bg-[#0f7c86]" style={{ width: bar }} />
            </div>
          </div>

          {/* Bühne: die entstehende Website */}
          <div className="relative order-1 flex min-h-0 items-center justify-center lg:order-2" aria-hidden="true" style={{ perspective: 1400 }}>
            <motion.div
              className="relative flex h-full w-full items-center justify-center [transform-style:preserve-3d]"
              style={{ rotateX: rotX, rotateY: rotY, rotateZ: rotZ, scale: stageScale }}
            >
            <motion.div
              className="relative w-full border border-[#0b1f2a]/10 bg-white shadow-[0_40px_120px_-40px_rgba(15,124,134,0.55)] [transform-style:preserve-3d]"
              style={{ width: frameWidth, borderRadius: frameRadius, maxWidth: 760, aspectRatio: phone ? "9 / 16" : "16 / 10", maxHeight: "62svh" }}
              layout
              transition={{ type: "spring", stiffness: 120, damping: 20 }}
            >
              {/* Browser-Leiste bzw. Handy-Kerbe */}
              {phone ? (
                <div className="mx-auto mt-2 h-4 w-20 rounded-full bg-black/60" />
              ) : (
                <div className="flex items-center gap-1.5 border-b border-[#0b1f2a]/10 px-3 py-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0b1f2a]/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0b1f2a]/20" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#0b1f2a]/20" />
                  <span className="ml-2 rounded bg-[#0b1f2a]/5 px-2 py-0.5 text-[10px] text-[#3d5560]">ihr-betrieb.de</span>
                </div>
              )}

              {/* Seite: Skizze (Umrisse) und Design (Farbe) übereinander */}
              <div className="relative h-full p-3 [transform-style:preserve-3d]">
                <motion.div className="absolute inset-3 rounded-lg" style={{ background: "#eaf5f6", opacity: design }} />
                <div className={`relative flex h-full flex-col gap-3 [transform-style:preserve-3d] ${phone ? "px-3 pt-3" : "px-4 pt-3"}`}>
                  {/* Navigation */}
                  <Block sketchClip={sketchClip} sketchOpacity={sketchOpacity} design={design} explode={explode} depth={1} className="h-8">
                    <div className="flex h-full items-center justify-between px-3 text-[11px]" style={{ color: ink }}>
                      <span style={{ fontFamily: "'Bricolage Grotesque', system-ui, sans-serif", fontSize: 14, fontWeight: 700 }}>{pick(UI.brand)}</span>
                      {!phone && <span className="opacity-60">{UI.services.slice(0, 2).map(pick).join("   ")}</span>}
                    </div>
                  </Block>
                  {/* Hero */}
                  <Block sketchClip={sketchClip} sketchOpacity={sketchOpacity} design={design} explode={explode} depth={2.2} className={phone ? "h-40" : "h-32"}>
                    <div className="flex h-full flex-col justify-center px-4" style={{ color: ink }}>
                      <span style={{ fontFamily: "'Bricolage Grotesque', system-ui, sans-serif", fontSize: phone ? 26 : 32, lineHeight: 1, fontWeight: 700 }}>{pick(UI.brand)}</span>
                      <span className="mt-1 text-[11px] opacity-70">{pick(UI.tagline)}</span>
                      <span className="mt-2 w-fit rounded px-2.5 py-1 text-[11px] font-semibold text-white" style={{ background: accent }}>
                        {pick(UI.cta)}
                      </span>
                    </div>
                  </Block>
                  {/* Karten: am Laptop nebeneinander, am Handy untereinander */}
                  <div className={`grid gap-2 [transform-style:preserve-3d] ${phone ? "grid-cols-1" : "grid-cols-3"}`}>
                    {UI.services.map((s) => (
                      <motion.div key={s.de} layout transition={{ type: "spring", stiffness: 140, damping: 20 }} className="[transform-style:preserve-3d]">
                        <Block sketchClip={sketchClip} sketchOpacity={sketchOpacity} design={design} explode={explode} depth={3.4} className="h-12" soft>
                          <div className="flex h-full items-center px-3 text-[11px] font-medium" style={{ color: ink }}>
                            {pick(s)}
                          </div>
                        </Block>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Code-Fenster */}
              <motion.div
                className="absolute bottom-3 right-3 top-12 w-[62%] overflow-hidden rounded-lg border border-white/15 bg-[#0b141a]/95 p-3 font-mono text-[10px] leading-relaxed text-[#9fe7ee] shadow-2xl md:text-[11px]"
                style={{ z: codeZ, opacity: codeOpacity, rotateY: codeRot }}
                translate="no"
              >
                <pre className="whitespace-pre-wrap">
                  {CODE.slice(0, chars)}
                  <span className="animate-pulse">▍</span>
                </pre>
              </motion.div>
            </motion.div>

            {/* Google-Treffer */}
            <motion.div
              className="glass absolute bottom-[4%] left-0 w-[min(320px,80%)] rounded-xl p-3 text-left text-xs sm:left-[2%]"
              style={{ opacity: google, y: googleY, z: googleZ }}
            >
              <div className="flex items-center gap-2 text-[#3d5560]">
                <Search className="h-3.5 w-3.5" /> {pick(UI.query)}
              </div>
              <p className="mt-2 text-[11px] text-[#3d5560]">ihr-betrieb.de</p>
              <p className="font-semibold text-[#1a0dab]">{pick(UI.result)}</p>
              <p className="mt-0.5 flex items-center gap-1 text-[#3d5560]">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" /> {pick(UI.example)}
              </p>
            </motion.div>
            {/* Neue Anfrage */}
            <motion.div
              className="glass absolute right-0 top-[2%] flex w-[min(300px,78%)] items-center gap-3 rounded-xl p-3 text-xs sm:right-[2%]"
              style={{ opacity: notif, y: notifY, z: notifZ }}
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#10B981]">
                <Bell className="h-4 w-4 text-white" />
              </span>
              <span>
                <span className="block font-semibold text-[#0b1f2a]">{pick(UI.notif)}</span>
                <span className="block text-[#3d5560]">{pick(UI.notifSub)}</span>
              </span>
            </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Ein Seiten-Baustein: gestrichelter Umriss (Skizze) und gefüllte Fläche (Design) übereinander
const Block = ({
  children,
  className = "",
  sketchClip,
  sketchOpacity,
  design,
  explode,
  depth = 1,
  soft = false,
}: {
  children: React.ReactNode;
  className?: string;
  sketchClip: MotionValue<string>;
  sketchOpacity: MotionValue<number>;
  design: MotionValue<number>;
  explode: MotionValue<number>;
  depth?: number;
  soft?: boolean;
}) => <BlockInner {...{ children, className, sketchClip, sketchOpacity, design, explode, depth, soft }} />;

const BlockInner = ({
  children,
  className,
  sketchClip,
  sketchOpacity,
  design,
  explode,
  depth,
  soft,
}: {
  children: React.ReactNode;
  className: string;
  sketchClip: MotionValue<string>;
  sketchOpacity: MotionValue<number>;
  design: MotionValue<number>;
  explode: MotionValue<number>;
  depth: number;
  soft: boolean;
}) => {
  const z = useTransform(explode, (v) => v * depth * 70);
  const shadow = useTransform(explode, (v) => `0 ${18 * v}px ${40 * v}px -12px rgba(11,31,42,${0.35 * v})`);
  return (
  <motion.div className={`relative rounded-md ${className}`} style={{ z, boxShadow: shadow }}>
    <motion.div
      className="absolute inset-0 rounded-md border-2 border-dashed border-[#0f7c86]"
      style={{ clipPath: sketchClip, opacity: sketchOpacity }}
    />
    <motion.div className="absolute inset-0 rounded-md" style={{ opacity: design, background: soft ? "#d6ecef" : "transparent" }}>
      {children}
    </motion.div>
  </motion.div>
  );
};
