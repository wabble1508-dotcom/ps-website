import { useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { Bell, Code2, Megaphone, Palette, Search, Smartphone, TrendingUp } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { useContactForm } from "@/components/ContactFormDialog";
import { Phone3D } from "@/components/three/Phone3D";
import { AppIcon } from "@/components/three/HeroScene3D";

// Höhepunkt vor dem Kontakt: Webdesign, SEO, Google, Marketing, Software fliegen aus der Tiefe ins
// Handy – daraus wird eine App, die im App Store erscheint, lädt und auf dem Startbildschirm landet.
// Danach kommt die erste Anfrage. Bei „Bewegung reduzieren“: ruhiger Abschnitt mit Einladung.
type L = { de: string; en: string; tr: string };

const PARTS: { icon: typeof Code2; label: L; x: number; y: number }[] = [
  { icon: Palette, label: { de: "Webdesign", en: "Web design", tr: "Web tasarım" }, x: -38, y: -26 },
  { icon: Search, label: { de: "Google & SEO", en: "Google & SEO", tr: "Google ve SEO" }, x: 36, y: -22 },
  { icon: Code2, label: { de: "Software", en: "Software", tr: "Yazılım" }, x: -40, y: 18 },
  { icon: Megaphone, label: { de: "Marketing", en: "Marketing", tr: "Pazarlama" }, x: 38, y: 24 },
  { icon: Smartphone, label: { de: "App", en: "App", tr: "Uygulama" }, x: 0, y: -40 },
  { icon: TrendingUp, label: { de: "Wachstum", en: "Growth", tr: "Büyüme" }, x: 4, y: 40 },
];

const CAPTIONS: { title: L; text: L }[] = [
  {
    title: { de: "Alles fließt in Ihre App", en: "Everything flows into your app", tr: "Her şey uygulamanıza akar" },
    text: { de: "Design, Google, Software und Marketing – aus einer Hand.", en: "Design, Google, software and marketing – from one source.", tr: "Tasarım, Google, yazılım ve pazarlama – tek elden." },
  },
  {
    title: { de: "Programmiert und getestet", en: "Coded and tested", tr: "Kodlandı ve test edildi" },
    text: { de: "Wir bauen Ihre App und testen sie auf echten Geräten.", en: "We build your app and test it on real devices.", tr: "Uygulamanızı yapar ve gerçek cihazlarda test ederiz." },
  },
  {
    title: { de: "Prüfung durch Apple", en: "Apple review", tr: "Apple incelemesi" },
    text: { de: "Wir reichen die App ein und begleiten die Prüfung bis zur Freigabe.", en: "We submit the app and guide it through review until approval.", tr: "Uygulamayı gönderir ve onaya kadar incelemeyi takip ederiz." },
  },
  {
    title: { de: "Live im App Store", en: "Live on the App Store", tr: "App Store'da yayında" },
    text: { de: "Für iPhone – und auf Wunsch auch für Android.", en: "For iPhone – and on request for Android too.", tr: "iPhone için – isterseniz Android için de." },
  },
  {
    title: { de: "Auf dem Handy Ihrer Kunden", en: "On your customers' phones", tr: "Müşterilerinizin telefonunda" },
    text: { de: "Ein Tipp, und Ihr Betrieb ist immer dabei.", en: "One tap, and your business is always with them.", tr: "Bir dokunuş ve işletmeniz hep yanlarında." },
  },
  {
    title: { de: "Und die Anfragen kommen", en: "And the enquiries arrive", tr: "Ve talepler gelir" },
    text: { de: "Buchungen und Nachrichten landen direkt bei Ihnen.", en: "Bookings and messages land straight with you.", tr: "Rezervasyonlar ve mesajlar doğrudan size ulaşır." },
  },
];

const UI = {
  title: { de: "Ihre App als Nächstes", en: "Your app next", tr: "Sıradaki uygulama sizin" },
  sub: {
    de: "Website, App oder Software – mit einem festen Ansprechpartner aus Dortmund.",
    en: "Website, app or software – with one fixed contact in Dortmund.",
    tr: "Web sitesi, uygulama veya yazılım – Dortmund'dan tek bir sabit muhatapla.",
  },
  cta: { de: "App-Projekt anfragen", en: "Request an app project", tr: "Uygulama projesi talep et" },
  build: { de: "App wird gebaut", en: "Building app", tr: "Uygulama derleniyor" },
  tests: { de: "Tests bestanden", en: "Tests passed", tr: "Testler geçti" },
  review: { de: "App-Prüfung", en: "App review", tr: "Uygulama incelemesi" },
  waiting: { de: "In Prüfung", en: "In review", tr: "İnceleniyor" },
  approved: { de: "Freigegeben", en: "Approved", tr: "Onaylandı" },
  android: { de: "Auch für Android", en: "Also for Android", tr: "Android için de" },
  app: { de: "Ihre App", en: "Your app", tr: "Uygulamanız" },
  maker: { de: "Ihr Betrieb", en: "Your business", tr: "İşletmeniz" },
  get: { de: "Laden", en: "Get", tr: "Al" },
  open: { de: "Öffnen", en: "Open", tr: "Aç" },
  notif: { de: "Neue Buchung", en: "New booking", tr: "Yeni rezervasyon" },
  notifSub: { de: "Freitag, 14:00 Uhr", en: "Friday, 2:00 pm", tr: "Cuma, 14:00" },
};

const FlyPart = ({ p, part, label, i }: { p: MotionValue<number>; part: (typeof PARTS)[number]; label: string; i: number }) => {
  const start = i * 0.025;
  const t = useTransform(p, [start * 0.6, 0.15 + start * 0.3], [0, 1]);
  const left = useTransform(t, (v) => `${50 + part.x * (1 - v)}%`);
  const top = useTransform(t, (v) => `${50 + part.y * (1 - v)}%`);
  const z = useTransform(t, [0, 1], [-900 + i * 80, 60]);
  const scale = useTransform(t, [0, 0.8, 1], [1, 0.8, 0.1]);
  const opacity = useTransform(t, [0, 0.1, 0.85, 1], [0, 1, 1, 0]);
  const rotate = useTransform(t, [0, 1], [i % 2 ? -18 : 18, 0]);
  const Icon = part.icon;
  return (
    <motion.div className="absolute" style={{ left, top, z, scale, opacity, rotateZ: rotate }}>
      <div className="-translate-x-1/2 -translate-y-1/2">
        <div className="flex items-center gap-2.5 whitespace-nowrap rounded-2xl border border-white bg-white/90 px-4 py-3 shadow-[0_24px_50px_-24px_rgba(11,31,42,0.6)]">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2bb3bf] to-[#0b5d66] text-white">
            <Icon className="h-4 w-4" />
          </span>
          <span className="text-lg font-semibold text-[#0b1f2a]">{label}</span>
        </div>
      </div>
    </motion.div>
  );
};

const HOME_ICONS = ["#ff9f0a", "#30d158", "#0a84ff", "#ff375f", "#bf5af2", "#64d2ff", "#ffd60a", "#8e8e93", "#ff453a", "#5e5ce6", "#32ade6"];

// Status wechselt von „In Prüfung“ zu „Freigegeben“, sobald der Balken voll ist
const ReviewBadge = ({ p, waiting, approved }: { p: MotionValue<number>; waiting: string; approved: string }) => {
  const [ok, setOk] = useState(false);
  useMotionValueEvent(p, "change", (v) => setOk(v > 0.48));
  return (
    <motion.span
      key={ok ? "ok" : "wait"}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 400, damping: 18 }}
      className={`mt-4 rounded-full px-4 py-1.5 text-xs font-bold ${ok ? "bg-[#30d158] text-white" : "bg-[#ff9f0a]/15 text-[#c26a00]"}`}
    >
      {ok ? `✓ ${approved}` : waiting}
    </motion.span>
  );
};

export const ScrollFinale = () => {
  const { language } = useLanguage();
  const pick = (t: L) => (language === "en" ? t.en : language === "tr" ? t.tr : t.de);
  const { openForm } = useContactForm();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [phase, setPhase] = useState(0);
  useMotionValueEvent(p, "change", (v) => setPhase(v < 0.18 ? 0 : v < 0.36 ? 1 : v < 0.52 ? 2 : v < 0.68 ? 3 : v < 0.82 ? 4 : 5));

  // Handy dreht sich von der Seite nach vorn, kippt am Ende leicht
  // zwischen den Schritten dreht sich das Handy jeweils kurz weg und wieder her
  const rotY = useTransform(p, [0, 0.16, 0.18, 0.2, 0.34, 0.36, 0.38, 0.5, 0.52, 0.54, 0.66, 0.68, 0.7, 0.86, 0.95], [62, 0, -25, 0, 0, 25, 0, 0, -25, -8, -8, 20, 0, 0, -16]);
  const rotX = useTransform(p, [0, 0.16, 0.86, 0.95], [14, 4, 4, 8]);
  const phoneX = useTransform(p, [0.52, 0.56, 0.66, 0.7], [0, -70, -70, 0]);
  const glow = useTransform(p, [0.1, 0.17, 0.24], [0, 1, 0]);
  const buildBar = useTransform(p, [0.2, 0.32], ["0%", "100%"]);
  const testsOk = useTransform(p, [0.31, 0.33], [0, 1]);
  const reviewBar = useTransform(p, [0.38, 0.48], ["0%", "100%"]);
  const androidX = useTransform(p, [0.53, 0.58, 0.66, 0.69], [400, 120, 120, 400]);
  const androidO = useTransform(p, [0.53, 0.57, 0.66, 0.69], [0, 1, 1, 0]);
  // Download-Ring
  const ring = useTransform(p, [0.56, 0.66], [0, 1]);
  const dash = useTransform(ring, (v) => `${v * 88} 88`);
  // App-Symbol landet auf dem Startbildschirm
  const land = useTransform(p, [0.7, 0.8], [0, 1]);
  const landY = useTransform(land, [0, 1], [-260, 0]);
  const landScale = useTransform(land, [0, 0.8, 0.9, 1], [2.4, 1, 1.15, 1]);
  const landRot = useTransform(land, [0, 1], [-40, 0]);
  const ctaOpacity = useTransform(p, [0.84, 0.93], [0, 1]);
  const ctaY = useTransform(p, [0.84, 0.93], [30, 0]);
  const bg = useTransform(p, [0, 1], ["#ffffff", "#dff1f3"]);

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

  const cap = CAPTIONS[phase];

  return (
    <motion.section ref={ref} className="relative text-[#0b1f2a]" style={{ height: "640vh", backgroundColor: bg }}>
      <div className="sticky top-0 flex h-[100svh] flex-col overflow-hidden pt-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{ backgroundImage: "linear-gradient(#0f7c8618 1px, transparent 1px), linear-gradient(90deg, #0f7c8618 1px, transparent 1px)", backgroundSize: "56px 56px", maskImage: "radial-gradient(circle at 50% 55%, black, transparent 70%)" }}
        />
        {/* Überschrift je Phase */}
        <div className="relative z-10 mx-auto min-h-[6.5rem] max-w-2xl px-4 text-center">
          <AnimatePresence mode="wait">
            <motion.div key={phase} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }} transition={{ duration: 0.35 }}>
              <h2 className="text-balance text-3xl font-semibold md:text-5xl">{pick(cap.title)}</h2>
              <p className="mt-2 text-[#3d5560] md:text-lg">{pick(cap.text)}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bühne */}
        <div aria-hidden className="relative flex-1" style={{ perspective: 1200 }}>
          <div className="absolute inset-0 [transform-style:preserve-3d]">
            {PARTS.map((part, i) => (
              <FlyPart key={part.label.de} p={p} part={part} label={pick(part.label)} i={i} />
            ))}
          </div>
          <div className="absolute inset-0 flex items-center justify-center [transform-style:preserve-3d]">
            <motion.div className="absolute h-72 w-72 rounded-full bg-[#2bb3bf]/40 blur-3xl" style={{ opacity: glow }} />
            {/* zweites Handy: Android */}
            <motion.div className="absolute" style={{ x: androidX, opacity: androidO, z: -160 }}>
              <div className="origin-center scale-[0.5] sm:scale-[0.65] md:scale-[0.8]">
              <Phone3D width={190} rotateY={-28} rotateX={6}>
                <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#f1f8e9] px-3 text-center">
                  <AppIcon size={56} />
                  <span className="text-sm font-bold text-[#0b1f2a]">{pick(UI.app)}</span>
                  <span className="rounded-full bg-[#34a853] px-4 py-1 text-[11px] font-bold text-white">{pick(UI.android)}</span>
                </div>
              </Phone3D>
              </div>
            </motion.div>
            <motion.div style={{ x: phoneX }}>
              <div className="origin-center scale-[0.6] sm:scale-[0.8] md:scale-100">
              <Phone3D width={210} rotateY={rotY} rotateX={rotX}>
                <AnimatePresence mode="popLayout" initial={false}>
                  {phase <= 1 ? (
                    <motion.div key="build" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex h-full flex-col bg-[#0b141a] px-3 pt-10 font-mono text-[10px] text-[#9fe7ee]">
                      <div className="space-y-1.5">
                        {["struct App {", "  var booking", "  var push", "  func book()", "}", "// SwiftUI", "Button(\"Buchen\")"].map((l, k) => (
                          <div key={k} style={{ paddingLeft: l.startsWith("  ") ? 10 : 0 }} className={k === 6 ? "text-[#febc2e]" : ""}>
                            {l.trim()}
                          </div>
                        ))}
                      </div>
                      <div className="mt-auto pb-6 font-sans">
                        <div className="text-[10px] text-white/70">{pick(UI.build)}</div>
                        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/10">
                          <motion.div className="h-full rounded-full bg-[#2bb3bf]" style={{ width: buildBar }} />
                        </div>
                        <motion.div className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-[#30d158]" style={{ opacity: testsOk }}>
                          ✓ {pick(UI.tests)}
                        </motion.div>
                      </div>
                    </motion.div>
                  ) : phase === 2 ? (
                    <motion.div key="review" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex h-full flex-col items-center justify-center bg-white px-4 text-center">
                      <AppIcon size={60} />
                      <div className="mt-3 text-sm font-bold">{pick(UI.review)}</div>
                      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-[#0b1f2a]/10">
                        <motion.div className="h-full rounded-full bg-[#0a84ff]" style={{ width: reviewBar }} />
                      </div>
                      <ReviewBadge p={p} waiting={pick(UI.waiting)} approved={pick(UI.approved)} />
                    </motion.div>
                  ) : phase === 3 ? (
                    <motion.div key="store" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="flex h-full flex-col bg-white px-3 pt-9">
                      <div className="flex gap-3">
                        <AppIcon size={64} />
                        <div className="min-w-0">
                          <div className="text-sm font-bold">{pick(UI.app)}</div>
                          <div className="text-[10px] text-[#3d5560]">{pick(UI.maker)}</div>
                          <div className="mt-2 flex items-center gap-2">
                            <span className="rounded-full bg-[#0a84ff]/15 px-3 py-1 text-[11px] font-bold text-[#0a84ff]">{pick(UI.get)}</span>
                            <svg viewBox="0 0 32 32" className="h-7 w-7 -rotate-90">
                              <circle cx="16" cy="16" r="14" fill="none" stroke="#0a84ff33" strokeWidth="3" />
                              <motion.circle cx="16" cy="16" r="14" fill="none" stroke="#0a84ff" strokeWidth="3" strokeLinecap="round" style={{ strokeDasharray: dash }} />
                            </svg>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 grid grid-cols-3 gap-1.5">
                        {[0, 1, 2].map((k) => (
                          <div key={k} className="aspect-[9/16] rounded-lg bg-gradient-to-b from-[#e3f3f5] to-[#c4e6ea]" />
                        ))}
                      </div>
                      <div className="mt-3 space-y-1.5">
                        <div className="h-2 w-4/5 rounded-full bg-[#0b1f2a]/10" />
                        <div className="h-2 w-3/5 rounded-full bg-[#0b1f2a]/10" />
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div key="home" initial={{ opacity: 0, scale: 1.08 }} animate={{ opacity: 1, scale: 1 }} className="relative h-full bg-gradient-to-br from-[#0f7c86] via-[#2b8fb3] to-[#5e5ce6] px-3 pt-10">
                      <div className="grid grid-cols-4 gap-2.5">
                        {HOME_ICONS.map((c, k) => (
                          <span key={k} className="aspect-square rounded-[24%] shadow-sm" style={{ background: c, opacity: 0.85 }} />
                        ))}
                        <motion.span className="flex items-center justify-center" style={{ y: landY, scale: landScale, rotate: landRot }}>
                          <AppIcon size={38} />
                        </motion.span>
                      </div>
                      <AnimatePresence>
                        {phase === 5 && (
                          <motion.div
                            initial={{ y: -60, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: -60, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 260, damping: 22 }}
                            className="absolute inset-x-2 top-7 flex items-center gap-2 rounded-2xl bg-white/95 p-2 shadow-lg"
                          >
                            <AppIcon size={26} />
                            <span className="min-w-0 text-[10px] leading-tight">
                              <span className="block font-semibold text-[#0b1f2a]">{pick(UI.notif)}</span>
                              <span className="block text-[#3d5560]">{pick(UI.notifSub)}</span>
                            </span>
                            <Bell className="ml-auto h-3.5 w-3.5 text-[#10B981]" />
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Phone3D>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Einladung */}
        <motion.div className="relative z-10 pb-8 text-center" style={{ opacity: ctaOpacity, y: ctaY }}>
          <button
            type="button"
            data-cursor={pick(UI.cta)}
            onClick={() => openForm("contact", "Startseite – Finale")}
            className="rounded-xl bg-[#0b1f2a] px-8 py-4 text-lg font-semibold text-white shadow-[0_20px_50px_-20px_rgba(11,31,42,0.7)] transition-colors hover:bg-[#0f7c86]"
          >
            {pick(UI.cta)}
          </button>
          <p className="mt-2 text-sm text-[#3d5560]">{pick(UI.sub)}</p>
        </motion.div>
      </div>
    </motion.section>
  );
};
