import { useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import {
  Bell,
  CalendarCheck,
  CalendarDays,
  Check,
  Code2,
  FileSpreadsheet,
  Megaphone,
  Palette,
  PhoneMissed,
  Search,
  SearchX,
  ShieldCheck,
  StickyNote,
  TrendingUp,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { useContactForm } from "@/components/ContactFormDialog";
import { Phone3D } from "@/components/three/Phone3D";
import { AppIcon } from "@/components/three/HeroScene3D";

// Die App-Geschichte: Beim Scrollen löst sich ein typisches Problem eines Betriebs auf.
// Chaos (verpasste Anrufe, Zettel, nicht bei Google) → wird ins Handy gezogen → Programmierung →
// Prüfung durch Apple → App Store (plus Android) → App landet auf dem Startbildschirm → Kalender füllt sich.
// Alle Inhalte sind Beispiele. Bei „Bewegung reduzieren“: ruhige Liste der Schritte.
type L = { de: string; en: string; tr: string };

const STEPS: { title: L; text: L }[] = [
  {
    title: { de: "Das Problem", en: "The problem", tr: "Sorun" },
    text: {
      de: "Anrufe gehen verloren, Termine stehen auf Zetteln, und bei Google findet Sie niemand.",
      en: "Calls get missed, appointments live on paper notes, and nobody finds you on Google.",
      tr: "Aramalar kaçıyor, randevular kâğıtlarda, Google'da kimse sizi bulamıyor.",
    },
  },
  {
    title: { de: "Wir räumen auf", en: "We clean it up", tr: "Düzene sokuyoruz" },
    text: {
      de: "Design, Google, Software und Marketing werden zu einer Lösung – Ihrer App.",
      en: "Design, Google, software and marketing become one solution – your app.",
      tr: "Tasarım, Google, yazılım ve pazarlama tek bir çözüme dönüşür – uygulamanız.",
    },
  },
  {
    title: { de: "Programmiert und getestet", en: "Coded and tested", tr: "Kodlandı ve test edildi" },
    text: {
      de: "Wir programmieren Ihre App und testen sie auf echten Geräten.",
      en: "We code your app and test it on real devices.",
      tr: "Uygulamanızı kodlar ve gerçek cihazlarda test ederiz.",
    },
  },
  {
    title: { de: "Prüfung durch Apple", en: "Apple review", tr: "Apple incelemesi" },
    text: {
      de: "Wir reichen die App ein und begleiten die Prüfung bis zur Freigabe.",
      en: "We submit the app and guide it through review until approval.",
      tr: "Uygulamayı gönderir ve onaya kadar incelemeyi takip ederiz.",
    },
  },
  {
    title: { de: "Live im App Store", en: "Live on the App Store", tr: "App Store'da yayında" },
    text: {
      de: "Für iPhone – und auf Wunsch auch für Android.",
      en: "For iPhone – and on request for Android too.",
      tr: "iPhone için – isterseniz Android için de.",
    },
  },
  {
    title: { de: "Auf dem Handy Ihrer Kunden", en: "On your customers' phones", tr: "Müşterilerinizin telefonunda" },
    text: {
      de: "Ein Tipp, und Ihr Betrieb ist immer dabei.",
      en: "One tap, and your business is always with them.",
      tr: "Bir dokunuş ve işletmeniz hep yanlarında.",
    },
  },
  {
    title: { de: "Problem gelöst", en: "Problem solved", tr: "Sorun çözüldü" },
    text: {
      de: "Kunden buchen selbst, Sie bekommen eine Nachricht – und der Kalender füllt sich.",
      en: "Customers book themselves, you get notified – and the calendar fills up.",
      tr: "Müşteriler kendileri rezerve eder, size bildirim gelir – takvim dolar.",
    },
  },
];

const T = {
  title: { de: "Vom Chaos zur eigenen App", en: "From chaos to your own app", tr: "Kaostan kendi uygulamanıza" },
  example: { de: "Beispiel", en: "Example", tr: "Örnek" },
  missed: { de: "Verpasster Anruf", en: "Missed call", tr: "Cevapsız arama" },
  note: { de: "Termin Do?? zurückrufen!", en: "Appt Thu?? call back!", tr: "Per randevu?? geri ara!" },
  noSite: { de: "Keine eigene Website", en: "No website of your own", tr: "Kendi web siteniz yok" },
  notFound: { de: "Bei Google nicht gefunden", en: "Not found on Google", tr: "Google'da bulunamadı" },
  excel: { de: "Kundenliste_alt_final2.xlsx", en: "customers_old_final2.xlsx", tr: "musteriler_eski_son2.xlsx" },
  building: { de: "Ihre App entsteht", en: "Your app is being built", tr: "Uygulamanız oluşuyor" },
  build: { de: "App wird gebaut", en: "Building app", tr: "Uygulama derleniyor" },
  tests: { de: "Tests bestanden", en: "Tests passed", tr: "Testler geçti" },
  review: { de: "App-Prüfung", en: "App review", tr: "Uygulama incelemesi" },
  waiting: { de: "In Prüfung", en: "In review", tr: "İnceleniyor" },
  approved: { de: "Freigegeben", en: "Approved", tr: "Onaylandı" },
  checks: [
    { de: "Datenschutz", en: "Privacy", tr: "Gizlilik" },
    { de: "Design", en: "Design", tr: "Tasarım" },
    { de: "Funktionen", en: "Features", tr: "Özellikler" },
  ] as L[],
  app: { de: "Ihre App", en: "Your app", tr: "Uygulamanız" },
  maker: { de: "Ihr Betrieb", en: "Your business", tr: "İşletmeniz" },
  get: { de: "Laden", en: "Get", tr: "Al" },
  android: { de: "Auch für Android", en: "Also for Android", tr: "Android için de" },
  booking: { de: "Neue Buchung", en: "New booking", tr: "Yeni rezervasyon" },
  bookings: [
    { de: "Mo, 09:00 Uhr", en: "Mon, 9:00", tr: "Pzt, 09:00" },
    { de: "Mi, 11:30 Uhr", en: "Wed, 11:30", tr: "Çar, 11:30" },
    { de: "Fr, 14:00 Uhr", en: "Fri, 14:00", tr: "Cum, 14:00" },
  ] as L[],
  calendar: { de: "Ihr Kalender", en: "Your calendar", tr: "Takviminiz" },
  auto: { de: "Automatisch gebucht", en: "Booked automatically", tr: "Otomatik rezerve" },
  cta: { de: "App-Projekt anfragen", en: "Request an app project", tr: "Uygulama projesi talep et" },
  ctaSub: {
    de: "Festpreis vorab, ein Ansprechpartner aus Dortmund.",
    en: "Fixed price upfront, one contact in Dortmund.",
    tr: "Önceden sabit fiyat, Dortmund'dan tek muhatap.",
  },
};

// Phasengrenzen im Scrollfortschritt
const B = [0, 0.12, 0.24, 0.38, 0.52, 0.64, 0.76, 1];
const phaseOf = (v: number) => Math.max(0, B.findIndex((b, i) => v >= b && v < (B[i + 1] ?? 2)));

// Chaos-Karten (Problem), die ins Handy gezogen werden
const CHAOS: { key: string; x: number; y: number; r: number; z: number }[] = [
  { key: "missed", x: -30, y: -34, r: -12, z: 120 },
  { key: "note", x: 33, y: -30, r: 9, z: 60 },
  { key: "noSite", x: -33, y: 24, r: 7, z: 180 },
  { key: "notFound", x: 32, y: 20, r: -8, z: 140 },
  { key: "excel", x: 0, y: 42, r: 4, z: 200 },
];

const PARTS: { icon: typeof Code2; label: L; x: number; y: number }[] = [
  { icon: Palette, label: { de: "Webdesign", en: "Web design", tr: "Web tasarım" }, x: -42, y: -28 },
  { icon: Search, label: { de: "Google & SEO", en: "Google & SEO", tr: "Google ve SEO" }, x: 40, y: -26 },
  { icon: Code2, label: { de: "Software", en: "Software", tr: "Yazılım" }, x: -44, y: 22 },
  { icon: Megaphone, label: { de: "Marketing", en: "Marketing", tr: "Pazarlama" }, x: 42, y: 26 },
];

const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`whitespace-nowrap rounded-2xl border border-white bg-white/95 shadow-[0_24px_50px_-24px_rgba(11,31,42,0.6)] ${className}`}>{children}</div>
);

// Wird von einer Position im Raum zur Bildschirmmitte gezogen
const Pulled = ({
  p,
  from,
  to,
  x,
  y,
  z,
  r,
  appear,
  children,
}: {
  p: MotionValue<number>;
  from: number;
  to: number;
  x: number;
  y: number;
  z: number;
  r: number;
  appear?: [number, number];
  children: ReactNode;
}) => {
  const t = useTransform(p, [from, to], [0, 1]);
  const left = useTransform(t, (v) => `${50 + x * (1 - v)}%`);
  const top = useTransform(t, (v) => `${50 + y * (1 - v)}%`);
  const zz = useTransform(t, [0, 1], [z, 0]);
  const scale = useTransform(t, [0, 0.85, 1], [1, 0.6, 0.05]);
  const rotateZ = useTransform(t, [0, 1], [r, r * -3]);
  const outOpacity = useTransform(t, [0, 0.8, 1], [1, 1, 0]);
  const inOpacity = useTransform(p, appear ?? [-1, -0.5], [0, 1]);
  const opacity = useTransform([outOpacity, inOpacity], ([a, b]: number[]) => a * b);
  return (
    <motion.div className="absolute" style={{ left, top, z: zz, scale, rotateZ, opacity }}>
      <div className="-translate-x-1/2 -translate-y-1/2">{children}</div>
    </motion.div>
  );
};

// Erscheint in einem Bereich und verschwindet wieder
const useWindow = (p: MotionValue<number>, a: number, b: number, c: number, d: number) => useTransform(p, [a, b, c, d], [0, 1, 1, 0]);

export const AppStory = () => {
  const { language } = useLanguage();
  const pick = (t: L) => (language === "en" ? t.en : language === "tr" ? t.tr : t.de);
  const { openForm } = useContactForm();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [phase, setPhase] = useState(0);
  const [chars, setChars] = useState(0);
  const [approved, setApproved] = useState(false);
  useMotionValueEvent(p, "change", (v) => {
    setPhase(phaseOf(v));
    setChars(Math.round(Math.min(Math.max((v - 0.25) / 0.1, 0), 1) * CODE.length));
    setApproved(v > 0.48);
  });

  // Handy: kommt schräg ins Bild, dreht sich zwischen den Schritten kurz weg
  const rotY = useTransform(
    p,
    [0, 0.1, 0.12, 0.14, 0.22, 0.24, 0.26, 0.36, 0.38, 0.4, 0.5, 0.52, 0.54, 0.62, 0.64, 0.66, 0.74, 0.76, 0.78, 1],
    [-28, -18, -40, -8, -8, 30, 14, 14, -25, 0, 0, 25, -10, -10, 20, 0, 0, -18, -14, -14],
  );
  const rotX = useTransform(p, [0, 0.12, 0.76, 1], [16, 6, 6, 10]);
  const phoneX = useTransform(p, [0.24, 0.27, 0.36, 0.39, 0.52, 0.55, 0.62, 0.65], [0, 90, 90, 0, 0, -90, -90, 0]);
  const shake = useTransform(p, (v) => (v < 0.11 ? Math.sin(v * 900) * 1.6 : 0));
  const glow = useTransform(p, [0.12, 0.2, 0.26], [0, 1, 0]);
  // Laptop mit Code
  const laptopO = useWindow(p, 0.24, 0.27, 0.36, 0.39);
  const laptopX = useTransform(p, [0.24, 0.28], [-260, 0]);
  const buildBar = useTransform(p, [0.27, 0.36], ["0%", "100%"]);
  const testsOk = useTransform(p, [0.35, 0.36], [0, 1]);
  // Prüfung
  const reviewBar = useTransform(p, [0.39, 0.48], ["0%", "100%"]);
  const checksO = useWindow(p, 0.38, 0.4, 0.5, 0.53);
  const burst = useTransform(p, [0.48, 0.52], [0, 1]);
  const burstScale = useTransform(burst, [0, 1], [0.3, 2.4]);
  const burstO = useTransform(burst, [0, 0.2, 1], [0, 0.9, 0]);
  // Store
  const ring = useTransform(p, [0.55, 0.63], [0, 1]);
  const dash = useTransform(ring, (v) => `${v * 88} 88`);
  const androidO = useWindow(p, 0.53, 0.56, 0.62, 0.65);
  const androidX = useTransform(p, [0.53, 0.57], [260, 0]);
  // Landung
  const land = useTransform(p, [0.66, 0.73], [0, 1]);
  const landY = useTransform(land, [0, 1], [-340, 0]);
  const landScale = useTransform(land, [0, 0.8, 0.9, 1], [3, 1, 1.2, 1]);
  const landRot = useTransform(land, [0, 1], [-60, 0]);
  const wave = useTransform(p, [0.73, 0.77], [0, 1]);
  const waveScale = useTransform(wave, [0, 1], [0.2, 3]);
  const waveO = useTransform(wave, [0, 0.15, 1], [0, 0.7, 0]);
  // Ergebnis
  const calO = useTransform(p, [0.76, 0.8], [0, 1]);
  const calX = useTransform(p, [0.76, 0.8], [-200, 0]);
  const filled = useTransform(p, [0.78, 0.92], [0, 14]);
  const [cells, setCells] = useState(0);
  useMotionValueEvent(filled, "change", (v) => setCells(Math.round(v)));
  const ctaO = useTransform(p, [0.9, 0.96], [0, 1]);
  const ctaY = useTransform(p, [0.9, 0.96], [30, 0]);
  const bg = useTransform(p, [0, 0.12, 0.76, 1], ["#f3f1ef", "#ffffff", "#ffffff", "#dff1f3"]);
  const bar = useTransform(p, [0, 1], ["0%", "100%"]);

  if (reduce) {
    return (
      <section className="bg-[#f4f9fa] py-20 text-[#0b1f2a]">
        <div className="container mx-auto max-w-6xl px-4">
          <h2 className="text-4xl font-semibold md:text-5xl">{pick(T.title)}</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title.de}>
                <span className="text-sm text-[#0f7c86]">{i + 1}</span>
                <h3 className="mt-1 font-semibold">{pick(s.title)}</h3>
                <p className="mt-1 text-sm text-[#3d5560]">{pick(s.text)}</p>
              </li>
            ))}
          </ol>
          <button type="button" onClick={() => openForm("contact", "Startseite – App-Geschichte")} className="mt-10 rounded-xl bg-[#0b1f2a] px-8 py-4 font-semibold text-white">
            {pick(T.cta)}
          </button>
        </div>
      </section>
    );
  }

  const chaosContent: Record<string, ReactNode> = {
    missed: (
      <Card className="flex items-center gap-2.5 border-[#ff3b30]/30 px-4 py-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff3b30] text-white">
          <PhoneMissed className="h-4 w-4" />
        </span>
        <span className="text-sm font-semibold text-[#0b1f2a]">
          7× {pick(T.missed)}
        </span>
      </Card>
    ),
    note: (
      <div className="w-44 rotate-2 bg-[#ffe066] p-4 text-sm font-semibold text-[#5c4400] shadow-[0_24px_40px_-20px_rgba(0,0,0,0.5)]" style={{ fontFamily: "'Bricolage Grotesque', system-ui" }}>
        <StickyNote className="mb-1 h-4 w-4 opacity-60" />
        {pick(T.note)}
      </div>
    ),
    noSite: (
      <Card className="px-4 py-3 text-sm font-semibold text-[#0b1f2a]">
        <span className="mb-2 flex gap-1">
          <span className="h-2 w-2 rounded-full bg-[#0b1f2a]/20" />
          <span className="h-2 w-2 rounded-full bg-[#0b1f2a]/20" />
          <span className="h-2 w-2 rounded-full bg-[#0b1f2a]/20" />
        </span>
        <span className="text-[#ff3b30]">404</span> {pick(T.noSite)}
      </Card>
    ),
    notFound: (
      <Card className="flex items-center gap-2.5 px-4 py-3">
        <SearchX className="h-5 w-5 text-[#ff3b30]" />
        <span className="text-sm font-semibold text-[#0b1f2a]">{pick(T.notFound)}</span>
      </Card>
    ),
    excel: (
      <Card className="flex items-center gap-2.5 px-4 py-3">
        <FileSpreadsheet className="h-5 w-5 text-[#1d6f42]" />
        <span className="font-mono text-xs text-[#3d5560]">{pick(T.excel)}</span>
      </Card>
    ),
  };

  return (
    <motion.section ref={ref} id="app" className="relative scroll-mt-0 text-[#0b1f2a]" style={{ height: "900vh", backgroundColor: bg }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden pt-16 md:pt-20">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{ backgroundImage: "linear-gradient(#0f7c8618 1px, transparent 1px), linear-gradient(90deg, #0f7c8618 1px, transparent 1px)", backgroundSize: "56px 56px", maskImage: "radial-gradient(circle at 62% 55%, black, transparent 72%)" }}
        />
        <div className="container relative mx-auto grid h-full max-w-7xl grid-rows-[auto_1fr] gap-2 px-4 pb-4 lg:grid-cols-[0.75fr_1.25fr] lg:grid-rows-1 lg:items-center lg:gap-8">
          {/* Schritte */}
          <div className="relative z-10">
            <h2 className="hidden text-4xl font-semibold leading-[1.05] lg:block xl:text-5xl">{pick(T.title)}</h2>
            <ol className="lg:mt-8">
              {STEPS.map((s, i) => {
                const active = i === phase;
                return (
                  <li key={s.title.de} className={`transition-all duration-500 ${active ? "" : "hidden lg:block"}`}>
                    <div className={`flex items-baseline gap-3 ${active ? "" : "opacity-35"}`}>
                      <span className={`text-sm tabular-nums ${active ? "text-[#0f7c86]" : ""}`}>{i + 1}</span>
                      <h3 className={`font-semibold transition-all duration-500 ${active ? "text-2xl md:text-3xl" : "text-base"} ${active && i === 0 ? "text-[#c0392b]" : ""}`}>
                        {pick(s.title)}
                      </h3>
                    </div>
                    <div className={`grid transition-[grid-template-rows] duration-500 ${active ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                      <p className="overflow-hidden pl-7 pt-1 text-[#3d5560] md:text-lg">{pick(s.text)}</p>
                    </div>
                  </li>
                );
              })}
            </ol>
            <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-[#0b1f2a]/10 lg:mt-6" aria-hidden="true">
              <motion.div className="h-full bg-[#0f7c86]" style={{ width: bar }} />
            </div>
            <p className="mt-2 hidden text-xs text-[#3d5560] lg:block">{pick(T.example)}</p>
          </div>

          {/* Bühne */}
          <div aria-hidden className="relative h-full min-h-0 lg:self-stretch" style={{ perspective: 1400 }}>
            <div className="absolute inset-0 flex items-center justify-center [transform-style:preserve-3d]">
              <motion.div className="absolute h-80 w-80 rounded-full bg-[#2bb3bf]/45 blur-3xl" style={{ opacity: glow }} />

              {/* Laptop mit Code */}
              <motion.div className="absolute" style={{ opacity: laptopO, x: laptopX, left: "-2%", top: "22%", z: -120 }}>
                <div className="origin-top-left scale-[0.55] sm:scale-75 lg:scale-100">
                  <div className="w-[26rem] [transform:rotateY(24deg)]">
                    <div className="rounded-t-xl bg-[#1b2328] p-2">
                      <div className="h-56 overflow-hidden rounded bg-[#0b141a] p-3 font-mono text-[11px] leading-relaxed text-[#9fe7ee]">
                        <pre className="whitespace-pre-wrap">
                          {CODE.slice(0, chars)}
                          <span className="animate-pulse">▍</span>
                        </pre>
                      </div>
                    </div>
                    <div className="h-3 rounded-b-xl bg-gradient-to-b from-[#dfe6ea] to-[#aeb9bf]" />
                  </div>
                </div>
              </motion.div>

              {/* Prüfliste */}
              <motion.div className="absolute right-0 top-[18%] space-y-2 lg:right-[2%]" style={{ opacity: checksO, z: 140 }}>
                <div className="origin-top-right scale-75 space-y-2 lg:scale-100">
                  {T.checks.map((c, i) => (
                    <CheckRow key={c.de} p={p} at={0.41 + i * 0.025} label={pick(c)} />
                  ))}
                </div>
              </motion.div>

              {/* Freigabe-Welle */}
              <motion.div className="absolute h-64 w-64 rounded-full border-4 border-[#30d158]" style={{ scale: burstScale, opacity: burstO }} />
              {/* Lande-Welle */}
              <motion.div className="absolute h-64 w-64 rounded-full border-4 border-[#2bb3bf]" style={{ scale: waveScale, opacity: waveO }} />

              {/* Android */}
              <motion.div className="absolute right-[2%]" style={{ opacity: androidO, x: androidX, z: -140 }}>
                <div className="origin-right scale-[0.5] sm:scale-[0.65] lg:scale-[0.85]">
                  <Phone3D width={230} rotateY={-28} rotateX={6}>
                    <div className="flex h-full flex-col items-center justify-center gap-3 bg-[#f1f8e9] px-3 text-center">
                      <AppIcon size={64} />
                      <span className="text-sm font-bold">{pick(T.app)}</span>
                      <span className="rounded-full bg-[#34a853] px-4 py-1 text-xs font-bold text-white">{pick(T.android)}</span>
                    </div>
                  </Phone3D>
                </div>
              </motion.div>

              {/* Kalender */}
              <motion.div className="absolute left-0 top-[16%] lg:left-[2%]" style={{ opacity: calO, x: calX, z: 120 }}>
                <div className="origin-top-left scale-[0.62] sm:scale-75 lg:scale-100">
                  <Card className="w-72 p-4">
                    <div className="flex items-center justify-between text-sm font-semibold">
                      <span className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-[#0f7c86]" /> {pick(T.calendar)}
                      </span>
                      <TrendingUp className="h-4 w-4 text-[#30d158]" />
                    </div>
                    <div className="mt-3 grid grid-cols-5 gap-1.5">
                      {Array.from({ length: 20 }).map((_, k) => {
                        const on = FILL_ORDER.indexOf(k) > -1 && FILL_ORDER.indexOf(k) < cells;
                        return (
                          <motion.span
                            key={k}
                            animate={{ scale: on ? [1.3, 1] : 1 }}
                            className={`h-7 rounded-md transition-colors duration-300 ${on ? "bg-gradient-to-br from-[#2bb3bf] to-[#0f7c86]" : "bg-[#0b1f2a]/5"}`}
                          />
                        );
                      })}
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-[#0f7c86]">
                      <CalendarCheck className="h-3.5 w-3.5" /> {pick(T.auto)}
                    </div>
                  </Card>
                </div>
              </motion.div>

              {/* Haupt-Handy */}
              <motion.div style={{ x: phoneX, rotateZ: shake }}>
                <div className="origin-center scale-[0.56] sm:scale-[0.75] lg:scale-[0.9] xl:scale-100">
                  <Phone3D width={290} rotateY={rotY} rotateX={rotX}>
                    <AnimatePresence mode="popLayout" initial={false}>
                      {phase === 0 && (
                        <Screen key="lock" className="bg-gradient-to-b from-[#1c2730] to-[#3b2a30] px-3 pt-12 text-white">
                          <div className="text-center text-5xl font-light">09:41</div>
                          <div className="mt-5 space-y-2">
                            {[0, 1, 2, 3].map((k) => (
                              <motion.div
                                key={k}
                                initial={{ x: 40, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                transition={{ delay: k * 0.15 }}
                                className="flex items-center gap-2 rounded-2xl bg-white/15 p-2.5 backdrop-blur"
                              >
                                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ff3b30]">
                                  <PhoneMissed className="h-4 w-4" />
                                </span>
                                <span className="text-xs">
                                  <span className="block font-semibold">{pick(T.missed)}</span>
                                  <span className="opacity-70">+49 231 …</span>
                                </span>
                              </motion.div>
                            ))}
                          </div>
                        </Screen>
                      )}
                      {phase === 1 && (
                        <Screen key="assemble" className="flex flex-col items-center justify-center bg-white">
                          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} className="absolute h-36 w-36 rounded-full border-4 border-dashed border-[#2bb3bf]/50" />
                          <AppIcon size={72} />
                          <span className="mt-4 text-sm font-semibold">{pick(T.building)}</span>
                        </Screen>
                      )}
                      {phase === 2 && (
                        <Screen key="build" className="flex flex-col bg-[#0b141a] px-4 pt-12 font-mono text-[11px] text-[#9fe7ee]">
                          <div className="space-y-1.5 opacity-80">
                            <div>✓ Login</div>
                            <div>✓ {pick({ de: "Terminbuchung", en: "Booking", tr: "Randevu" })}</div>
                            <div>✓ Push</div>
                            <div>✓ {pick({ de: "Bezahlen", en: "Payments", tr: "Ödeme" })}</div>
                          </div>
                          <div className="mt-auto pb-10 font-sans">
                            <div className="text-xs text-white/70">{pick(T.build)}</div>
                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                              <motion.div className="h-full rounded-full bg-[#2bb3bf]" style={{ width: buildBar }} />
                            </div>
                            <motion.div className="mt-3 text-sm font-semibold text-[#30d158]" style={{ opacity: testsOk }}>
                              ✓ {pick(T.tests)}
                            </motion.div>
                          </div>
                        </Screen>
                      )}
                      {phase === 3 && (
                        <Screen key="review" className="flex flex-col items-center justify-center bg-white px-6 text-center">
                          <ShieldCheck className={`mb-3 h-10 w-10 ${approved ? "text-[#30d158]" : "text-[#ff9f0a]"}`} />
                          <AppIcon size={72} />
                          <div className="mt-3 text-base font-bold">{pick(T.review)}</div>
                          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#0b1f2a]/10">
                            <motion.div className="h-full rounded-full bg-[#0a84ff]" style={{ width: reviewBar }} />
                          </div>
                          <motion.span
                            key={approved ? "ok" : "wait"}
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ type: "spring", stiffness: 400, damping: 16 }}
                            className={`mt-4 rounded-full px-4 py-1.5 text-sm font-bold ${approved ? "bg-[#30d158] text-white" : "bg-[#ff9f0a]/15 text-[#c26a00]"}`}
                          >
                            {approved ? `✓ ${pick(T.approved)}` : pick(T.waiting)}
                          </motion.span>
                        </Screen>
                      )}
                      {phase === 4 && (
                        <Screen key="store" className="flex flex-col bg-white px-4 pt-12">
                          <div className="flex gap-3">
                            <AppIcon size={76} />
                            <div className="min-w-0">
                              <div className="text-base font-bold">{pick(T.app)}</div>
                              <div className="text-xs text-[#3d5560]">{pick(T.maker)}</div>
                              <div className="mt-2 flex items-center gap-2">
                                <span className="rounded-full bg-[#0a84ff]/15 px-3 py-1 text-xs font-bold text-[#0a84ff]">{pick(T.get)}</span>
                                <svg viewBox="0 0 32 32" className="h-8 w-8 -rotate-90">
                                  <circle cx="16" cy="16" r="14" fill="none" stroke="#0a84ff33" strokeWidth="3" />
                                  <motion.circle cx="16" cy="16" r="14" fill="none" stroke="#0a84ff" strokeWidth="3" strokeLinecap="round" style={{ strokeDasharray: dash }} />
                                </svg>
                              </div>
                            </div>
                          </div>
                          <div className="mt-5 grid grid-cols-3 gap-2">
                            {[0, 1, 2].map((k) => (
                              <div key={k} className="aspect-[9/16] rounded-xl bg-gradient-to-b from-[#e3f3f5] to-[#b9e1e6] p-1.5">
                                <div className="h-2 w-3/4 rounded-full bg-white/80" />
                                <div className="mt-1.5 h-8 rounded-md bg-white/70" />
                              </div>
                            ))}
                          </div>
                          <div className="mt-4 space-y-2">
                            <div className="h-2 w-4/5 rounded-full bg-[#0b1f2a]/10" />
                            <div className="h-2 w-3/5 rounded-full bg-[#0b1f2a]/10" />
                          </div>
                        </Screen>
                      )}
                      {phase >= 5 && (
                        <Screen key="home" className="bg-gradient-to-br from-[#0f7c86] via-[#2b8fb3] to-[#5e5ce6] px-4 pt-14">
                          <div className="grid grid-cols-4 gap-3">
                            {HOME_ICONS.map((c, k) => (
                              <span key={k} className="aspect-square rounded-[24%] shadow-sm" style={{ background: c, opacity: 0.85 }} />
                            ))}
                            <motion.span className="flex items-center justify-center" style={{ y: landY, scale: landScale, rotate: landRot }}>
                              <AppIcon size={48} />
                            </motion.span>
                          </div>
                          <div className="absolute inset-x-2.5 top-8 space-y-1.5">
                            <AnimatePresence>
                              {phase === 6 &&
                                T.bookings.map((b, k) => (
                                  <Notif key={b.de} p={p} at={0.78 + k * 0.04} title={pick(T.booking)} sub={pick(b)} />
                                ))}
                            </AnimatePresence>
                          </div>
                        </Screen>
                      )}
                    </AnimatePresence>
                  </Phone3D>
                </div>
              </motion.div>
            </div>
            <div className="pointer-events-none absolute inset-0 z-10 [transform-style:preserve-3d]">
              {/* Chaos wird ins Handy gezogen */}
              {CHAOS.map((c, i) => (
                <Pulled key={c.key} p={p} from={0.1 + i * 0.006} to={0.18 + i * 0.006} x={c.x} y={c.y} z={c.z} r={c.r}>
                  <motion.div animate={{ rotate: [0, 2.5, -2.5, 0] }} transition={{ duration: 0.5 + i * 0.1, repeat: Infinity }}>
                    {chaosContent[c.key]}
                  </motion.div>
                </Pulled>
              ))}
              {/* Leistungen fliegen hinterher */}
              {PARTS.map((part, i) => {
                const Icon = part.icon;
                return (
                  <Pulled key={part.label.de} p={p} from={0.16 + i * 0.01} to={0.23 + i * 0.006} x={part.x} y={part.y} z={-500} r={i % 2 ? -14 : 14} appear={[0.12 + i * 0.01, 0.15 + i * 0.01]}>
                    <Card className="flex items-center gap-2.5 px-4 py-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#2bb3bf] to-[#0b5d66] text-white">
                        <Icon className="h-4 w-4" />
                      </span>
                      <span className="text-lg font-semibold">{pick(part.label)}</span>
                    </Card>
                  </Pulled>
                );
              })}
            </div>

          </div>
        </div>

        {/* Einladung am Ende */}
        <motion.div className="absolute inset-x-0 bottom-6 z-20 text-center" style={{ opacity: ctaO, y: ctaY }}>
          <button
            type="button"
            data-cursor={pick(T.cta)}
            onClick={() => openForm("contact", "Startseite – App-Geschichte")}
            className="rounded-xl bg-[#0b1f2a] px-8 py-4 text-lg font-semibold text-white shadow-[0_20px_50px_-20px_rgba(11,31,42,0.7)] transition-colors hover:bg-[#0f7c86]"
          >
            {pick(T.cta)}
          </button>
          <p className="mt-2 text-sm text-[#3d5560]">{pick(T.ctaSub)}</p>
        </motion.div>
      </div>
    </motion.section>
  );
};

const FILL_ORDER = [2, 7, 11, 0, 15, 5, 18, 9, 13, 3, 16, 6, 19, 10];
const HOME_ICONS = ["#ff9f0a", "#30d158", "#0a84ff", "#ff375f", "#bf5af2", "#64d2ff", "#ffd60a", "#8e8e93", "#ff453a", "#5e5ce6", "#32ade6"];

const CODE = `struct BookingView: View {
  @State var slot: Date?
  var body: some View {
    Calendar(selection: $slot)
    Button("Termin buchen") {
      api.book(slot)
      notify.owner()
    }
  }
}`;

const Screen = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <motion.div
    initial={{ opacity: 0, scale: 1.06 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.94 }}
    transition={{ duration: 0.35 }}
    className={`absolute inset-0 ${className}`}
  >
    {children}
  </motion.div>
);

const CheckRow = ({ p, at, label }: { p: MotionValue<number>; at: number; label: string }) => {
  const [on, setOn] = useState(false);
  useMotionValueEvent(p, "change", (v) => setOn(v > at));
  return (
    <motion.div animate={{ x: on ? 0 : 20, opacity: on ? 1 : 0.35 }} className="flex items-center gap-2.5 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-[0_24px_50px_-24px_rgba(11,31,42,0.6)]">
      <motion.span
        animate={{ scale: on ? [1.4, 1] : 1, backgroundColor: on ? "#30d158" : "#e2e8f0" }}
        className="flex h-7 w-7 items-center justify-center rounded-full text-white"
      >
        <Check className="h-4 w-4" />
      </motion.span>
      <span className="text-base font-semibold text-[#0b1f2a]">{label}</span>
    </motion.div>
  );
};

const Notif = ({ p, at, title, sub }: { p: MotionValue<number>; at: number; title: string; sub: string }) => {
  const [on, setOn] = useState(false);
  useMotionValueEvent(p, "change", (v) => setOn(v > at));
  if (!on) return null;
  return (
    <motion.div
      initial={{ y: -40, opacity: 0, scale: 0.9 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="flex items-center gap-2 rounded-2xl bg-white/95 p-2 shadow-lg"
    >
      <AppIcon size={28} />
      <span className="min-w-0 text-[11px] leading-tight">
        <span className="block font-semibold text-[#0b1f2a]">{title}</span>
        <span className="block text-[#3d5560]">{sub}</span>
      </span>
      <Bell className="ml-auto h-3.5 w-3.5 text-[#30d158]" />
    </motion.div>
  );
};
