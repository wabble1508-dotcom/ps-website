import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useTime, useTransform, type MotionValue } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  CalendarCheck,
  Check,

  FileSpreadsheet,
  MessageCircle,
  Phone,
  PhoneMissed,
  SearchX,
  ShieldCheck,
  StickyNote,
  Search,
  Star,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { useContactForm } from "@/components/ContactFormDialog";
import { AppIcon } from "@/components/three/HeroScene3D";
import { Phone3D } from "@/components/three/Phone3D";
import { AppScene, FlowScene, SearchScene } from "@/components/ServiceScenes";
import { PHONE, WHATSAPP_URL } from "@/components/ContactSection";
import { CLIENT_LOGOS } from "@/components/LogoAndReferences";
import { activeSocialLinks } from "../../../server/socialLinks";
import { BRAND, BrandGear, MiniGear } from "./Brand";

// Runde Social-Media-Knöpfe (Instagram, TikTok …) in zwei Farbvarianten
export const SocialRow = ({ dark = false, className = "" }: { dark?: boolean; className?: string }) => (
  <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
    {activeSocialLinks().map((s) => (
      <a
        key={s.id}
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={s.name}
        title={s.name}
        className={`flex h-11 w-11 items-center justify-center rounded-full transition-transform hover:-translate-y-0.5 ${dark ? "bg-white/15 text-white hover:bg-white hover:text-[#0f7c86]" : "bg-white text-[#0b1f2a] shadow-md ring-1 ring-[#0b1f2a]/10 hover:text-[#0f7c86]"}`}
      >
        <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path fillRule="evenodd" clipRule="evenodd" d={s.path} />
        </svg>
      </a>
    ))}
  </div>
);

// Inhalte der Stationen in der 3D-Welt. Jede Station bekommt ihren lokalen Fortschritt t (0…1),
// solange die Kamera bei ihr ist – damit laufen Abläufe in der Station mit dem Scrollen.
type L = { de: string; en: string; tr: string };
export const usePick = () => {
  const { language } = useLanguage();
  return (t: L) => (language === "en" ? t.en : language === "tr" ? t.tr : t.de);
};
type SP = { t: MotionValue<number> };

const Kicker = ({ children, tone = "teal" }: { children: ReactNode; tone?: "teal" | "red" | "mint" }) => (
  <p className={`inline-flex items-center gap-1.5 text-sm font-semibold ${tone === "red" ? "text-[#ff6b5e]" : tone === "mint" ? "text-[#7ee0e8]" : "text-[#0f7c86]"}`}>
    <MiniGear />
    {children}
  </p>
);

const H = ({ children, className = "text-[#0b1f2a]" }: { children: ReactNode; className?: string }) => (
  <h2 className={`mt-2 text-balance text-3xl font-semibold leading-[1.06] sm:text-4xl lg:text-5xl ${className}`}>{children}</h2>
);

const useStep = (t: MotionValue<number>, steps: number) => {
  const [s, setS] = useState(0);
  useMotionValueEvent(t, "change", (v) => setS(Math.min(steps - 1, Math.floor(v * steps * 0.999))));
  return s;
};

/* 0 Start: dunkle Marken-Bühne – zwei Zahnräder aus dem Logo greifen ineinander,
   um die Überschrift kreisen echte Dinge (Google-Treffer, App Store, Handy, Code) im Raum */
const ORBIT: { a: number; node: (pick: (t: L) => string) => ReactNode }[] = [
  {
    a: 0,
    node: (pick) => (
      <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow-xl">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#16878b] text-xs font-bold text-white">1</span>
        <span className="text-xs leading-tight">
          <span className="block font-semibold text-[#1a0dab]">{pick({ de: "Ihr Betrieb", en: "Your business", tr: "İşletmeniz" })}</span>
          <span className="text-[#3d5560]">{pick({ de: "bei Google (Beispiel)", en: "on Google (example)", tr: "Google'da (örnek)" })}</span>
        </span>
      </div>
    ),
  },
  {
    a: 60,
    node: (pick) => (
      <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow-xl">
        <AppIcon size={30} />
        <span className="text-xs font-semibold text-[#0b1f2a]">{pick({ de: "Ihre App", en: "Your app", tr: "Uygulamanız" })}</span>
        <span className="rounded-full bg-[#0a84ff]/15 px-2 py-0.5 text-[11px] font-bold text-[#0a84ff]">{pick({ de: "Laden", en: "Get", tr: "Al" })}</span>
      </div>
    ),
  },
  {
    a: 120,
    node: () => <div className="rounded-xl bg-[#0b141a] px-3 py-2 font-mono text-xs text-[#7ee0e8] shadow-xl ring-1 ring-white/10">{"<App />"}</div>,
  },
  {
    a: 180,
    node: (pick) => (
      <div className="flex items-center gap-2 rounded-2xl bg-white/95 px-3 py-2 shadow-xl">
        <Bell className="h-4 w-4 text-[#30d158]" />
        <span className="text-xs font-semibold text-[#0b1f2a]">{pick({ de: "Neue Anfrage", en: "New inquiry", tr: "Yeni talep" })}</span>
      </div>
    ),
  },
  {
    a: 240,
    node: () => (
      <div className="flex h-12 items-end gap-1 rounded-xl bg-white px-3 py-2 shadow-xl">
        {[30, 45, 40, 62, 78, 96].map((h, i) => (
          <span key={i} className="w-2 rounded-sm bg-gradient-to-t from-[#0a5261] to-[#2bb3bf]" style={{ height: `${h}%` }} />
        ))}
      </div>
    ),
  },
  {
    a: 300,
    node: () => (
      <div className="w-36 overflow-hidden rounded-xl bg-white shadow-xl">
        <div className="flex gap-1 bg-[#eef3f5] px-2 py-1.5">
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => <span key={c} className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />)}
        </div>
        <div className="space-y-1 p-2">
          <div className="h-2 w-3/4 rounded bg-[#16878b]" />
          <div className="h-1.5 w-full rounded bg-[#0b1f2a]/10" />
          <div className="h-1.5 w-2/3 rounded bg-[#0b1f2a]/10" />
        </div>
      </div>
    ),
  },
];

const OrbitItem = ({ a, time, rx, ry, children }: { a: number; time: MotionValue<number>; rx: number; ry: number; children: ReactNode }) => {
  const ang = useTransform(time, (ms) => ((a + ms / 120) * Math.PI) / 180);
  const x = useTransform(ang, (v) => Math.cos(v) * rx);
  const y = useTransform(ang, (v) => Math.sin(v) * ry);
  const z = useTransform(ang, (v) => Math.sin(v) * 160);
  const scale = useTransform(ang, (v) => 0.82 + (Math.sin(v) + 1) * 0.12);
  const opacity = useTransform(ang, (v) => 0.55 + (Math.sin(v) + 1) * 0.225);
  return (
    <motion.div className="absolute left-1/2 top-1/2" style={{ x, y, z, scale, opacity }}>
      <div className="-translate-x-1/2 -translate-y-1/2">{children}</div>
    </motion.div>
  );
};

export const StartStation = ({ title, subtitle }: { title: string; subtitle: string }) => {
  const pick = usePick();
  const { openForm } = useContactForm();
  const time = useTime();
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(max-width: 767px)");
    const on = () => setSmall(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return (
    <div className="relative flex w-[min(1200px,94vw)] flex-col items-center py-10 text-center">
      {/* Zahnräder aus dem Logo, greifen ineinander */}
      <div aria-hidden className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="absolute left-1/2 top-1/2 h-[46rem] w-[46rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(43,179,191,0.35),transparent_62%)]" />
        <div className="relative -translate-x-[18%] animate-[spin_50s_linear_infinite] motion-reduce:animate-none">
          <BrandGear size={small ? 420 : 640} stroke="grad" opacity={0.55} id="hero1" />
        </div>
        <div className="absolute -right-[38%] -top-[22%] animate-[spin_30s_linear_infinite_reverse] motion-reduce:animate-none">
          <BrandGear size={small ? 220 : 330} stroke="#2bb3bf" opacity={0.35} id="hero2" />
        </div>
      </div>
      {/* kreisende Dinge */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden md:block" style={{ perspective: 1100 }}>
        <div className="absolute inset-0 [transform-style:preserve-3d]">
          {ORBIT.map((o) => (
            <OrbitItem key={o.a} a={o.a} time={time} rx={small ? 150 : 540} ry={small ? 300 : 300}>
              {o.node(pick)}
            </OrbitItem>
          ))}
        </div>
      </div>
      <div className="relative z-10 max-w-3xl">
        <Kicker tone="mint">{pick({ de: "Webdesign und App-Entwicklung in Dortmund", en: "Web design and app development in Dortmund", tr: "Dortmund'da web tasarım ve uygulama geliştirme" })}</Kicker>
        <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.02] text-white [text-shadow:0_4px_40px_rgba(6,22,31,0.8)] sm:text-6xl lg:text-7xl">{title}</h1>
        <p className="mx-auto mt-5 max-w-xl text-pretty text-white/75 [text-shadow:0_2px_20px_rgba(6,22,31,0.9)] sm:text-lg">{subtitle}</p>
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" onClick={() => openForm("contact", "Welt – Start")} className="h-12 rounded-xl bg-white px-7 font-semibold text-[#0a5261] shadow-[0_0_40px_rgba(43,179,191,0.45)] transition-colors hover:bg-[#bff3f6]">
            {pick({ de: "Angebot anfragen", en: "Request a quote", tr: "Teklif iste" })}
          </button>
          <Link to="/termin" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/30 bg-white/5 px-6 font-semibold text-white backdrop-blur hover:bg-white/15">
            <CalendarCheck className="h-4 w-4" /> {pick({ de: "Termin buchen", en: "Book an appointment", tr: "Randevu al" })}
          </Link>
        </div>
        <SocialRow dark className="mt-6 justify-center" />
        <motion.p className="mt-6 text-sm text-white/60" animate={{ y: [0, 6, 0] }} transition={{ duration: 1.8, repeat: Infinity }}>
          {pick({ de: "Scrollen Sie – wir nehmen Sie mit auf die Reise.", en: "Scroll – we'll take you on the journey.", tr: "Kaydırın – sizi yolculuğa çıkarıyoruz." })}
        </motion.p>
      </div>
    </div>
  );
};

/* 1 Problem */
const CHAOS = [
  { k: "missed", x: -8, y: 4, r: -8, z: 120 },
  { k: "note", x: 58, y: -6, r: 7, z: -160 },
  { k: "noSite", x: 2, y: 58, r: 5, z: -60 },
  { k: "notFound", x: 54, y: 52, r: -6, z: 180 },
  { k: "excel", x: 26, y: 28, r: 3, z: -260 },
];
export const ProblemStation = ({ t }: SP) => {
  const pick = usePick();
  const calm = useTransform(t, [0.55, 1], [1, 0]);
  const spinY = useTransform(t, [0, 1], [-28, 28]);
  const items: Record<string, ReactNode> = {
    missed: (
      <div className="flex items-center gap-2.5 rounded-2xl border border-[#ff3b30]/25 bg-white px-4 py-3 shadow-xl">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff3b30] text-white"><PhoneMissed className="h-4 w-4" /></span>
        <span className="text-sm font-semibold">7× {pick({ de: "Verpasster Anruf", en: "Missed call", tr: "Cevapsız arama" })}</span>
      </div>
    ),
    note: (
      <div className="w-44 bg-[#ffe066] p-4 text-sm font-semibold text-[#5c4400] shadow-xl" style={{ fontFamily: "'Bricolage Grotesque', system-ui" }}>
        <StickyNote className="mb-1 h-4 w-4 opacity-60" />
        {pick({ de: "Termin Do?? zurückrufen!", en: "Appt Thu?? call back!", tr: "Per randevu?? geri ara!" })}
      </div>
    ),
    noSite: (
      <div className="rounded-2xl bg-white px-4 py-3 text-sm font-semibold shadow-xl">
        <span className="text-[#ff3b30]">404</span> {pick({ de: "Keine eigene Website", en: "No website of your own", tr: "Kendi web siteniz yok" })}
      </div>
    ),
    notFound: (
      <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-semibold shadow-xl">
        <SearchX className="h-5 w-5 text-[#ff3b30]" /> {pick({ de: "Bei Google nicht gefunden", en: "Not found on Google", tr: "Google'da bulunamadı" })}
      </div>
    ),
    excel: (
      <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-xl">
        <FileSpreadsheet className="h-5 w-5 text-[#1d6f42]" />
        <span className="font-mono text-xs text-[#3d5560]">{pick({ de: "Kundenliste_alt_final2.xlsx", en: "customers_old_final2.xlsx", tr: "musteriler_eski_son2.xlsx" })}</span>
      </div>
    ),
  };
  const missed = useTransform(t, [0, 0.5], [1, 7]);
  const missedTxt = useTransform(missed, (v) => `${Math.round(v)}×`);
  return (
    <div className="grid w-[min(1100px,92vw)] items-center gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="relative">
        <motion.span
          aria-hidden
          className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-[#ff3b30]/30 blur-3xl"
          animate={{ scale: [1, 1.25, 1], opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
        <div className="relative">
          <Kicker tone="red">{pick({ de: "Kennen Sie das?", en: "Sound familiar?", tr: "Tanıdık geliyor mu?" })}</Kicker>
          <H className="text-white">{pick({ de: "Anrufe gehen verloren, Kunden finden Sie nicht", en: "Calls get lost, customers can't find you", tr: "Aramalar kayboluyor, müşteriler sizi bulamıyor" })}</H>
          <p className="mt-4 text-white/70 sm:text-lg">
            {pick({
              de: "Termine auf Zetteln, Listen in alten Dateien, keine Website – und bei Google steht die Konkurrenz oben.",
              en: "Appointments on paper, lists in old files, no website – and competitors rank first on Google.",
              tr: "Kâğıtta randevular, eski dosyalarda listeler, web sitesi yok – ve Google'da rakipler üstte.",
            })}
          </p>
          <div className="mt-5 inline-flex items-baseline gap-2 rounded-full border border-[#ff3b30]/40 px-4 py-1.5 text-white">
            <motion.span className="font-mono text-2xl font-bold text-[#ff6b5e]">{missedTxt}</motion.span>
            <span className="text-sm text-white/70">{pick({ de: "verpasst – allein heute (Beispiel)", en: "missed – today alone (example)", tr: "kaçırıldı – sadece bugün (örnek)" })}</span>
          </div>
        </div>
      </div>
      <motion.div className="relative h-64 sm:h-80" style={{ opacity: calm, perspective: 900 }}>
        <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateY: spinY, rotateX: 10 }}>
          {CHAOS.map((c, i) => (
            <motion.div
              key={c.k}
              className="absolute"
              style={{ left: `${c.x}%`, top: `${c.y}%`, z: c.z }}
              animate={{ rotate: [c.r, c.r + 4, c.r - 4, c.r], x: [0, 3, -3, 0], y: [0, -5, 4, 0] }}
              transition={{ duration: 0.45 + i * 0.11, repeat: Infinity }}
            >
              {items[c.k]}
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </div>
  );
};

/* 2 Lösung / Leistungen: drei Karten als Fächer im Raum, jede mit eigener Farbe */
export const SolutionStation = ({ t }: SP) => {
  const pick = usePick();
  const cards = [
    { scene: <SearchScene />, title: { de: "Websites & SEO", en: "Websites & SEO", tr: "Web siteleri ve SEO" }, price: { de: "Gefunden werden", en: "Get found", tr: "Bulunun" }, to: "/webseiten", tone: "from-[#2bb3bf] to-[#0f7c86]", tilt: "lg:[transform:rotateY(24deg)_translateZ(-60px)]" },
    { scene: <AppScene />, title: { de: "App-Entwicklung", en: "App development", tr: "Uygulama geliştirme" }, price: { de: "Ihre App im Store", en: "Your app in the store", tr: "Uygulamanız mağazada" }, to: "/app-entwicklung", tone: "from-[#16878b] to-[#0a5261]", tilt: "lg:[transform:translateZ(40px)_translateY(-18px)]" },
    { scene: <FlowScene />, title: { de: "Software & Automatisierung", en: "Software & automation", tr: "Yazılım ve otomasyon" }, price: { de: "Zeit sparen", en: "Save time", tr: "Zaman kazanın" }, to: "/software-entwicklung", tone: "from-[#3d5468] to-[#283442]", tilt: "lg:[transform:rotateY(-24deg)_translateZ(-60px)]" },
  ];
  return (
    <div className="w-[min(1180px,92vw)]">
      <div className="mb-6 text-center">
        <Kicker>{pick({ de: "Die Lösung", en: "The solution", tr: "Çözüm" })}</Kicker>
        <H>{pick({ de: "Website, App und Software – aus einer Hand", en: "Website, app and software – from one source", tr: "Web sitesi, uygulama ve yazılım – tek elden" })}</H>
      </div>
      <div className="grid gap-4 sm:grid-cols-3 [transform-style:preserve-3d]" style={{ perspective: 1400 }}>
        {cards.map((c, i) => (
          <FanCard key={c.to} i={i} t={t} className={i > 0 ? "hidden sm:block" : ""}>
            <Link to={c.to} className="group block">
              <div className={`rounded-[26px] bg-gradient-to-br ${c.tone} p-[3px] shadow-[0_40px_90px_-40px_rgba(11,31,42,0.6)]`}>
                <div className="rounded-[23px] bg-white p-4 sm:p-5">
                  <div className="flex h-40 items-center justify-center">{c.scene}</div>
                  <div className="mt-3 flex items-center justify-between">
                    <h3 className="text-xl font-semibold text-[#0b1f2a]">{pick(c.title)}</h3>
                    <ArrowUpRight className="h-5 w-5 text-[#3d5560] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                  <span className={`mt-2 inline-block rounded-full bg-gradient-to-r ${c.tone} px-3 py-1 text-sm font-semibold text-white`}>{pick(c.price)}</span>
                </div>
              </div>
            </Link>
          </FanCard>
        ))}
      </div>
    </div>
  );
};

// Karte, die beim Ankommen aus einem Stapel in der Mitte in ihre Spalte fächert und sich dabei dreht
const FAN = [
  { from: 105, rot: 24, z: -60 },
  { from: 0, rot: 0, z: 40 },
  { from: -105, rot: -24, z: -60 },
];
const FanCard = ({ i, t, className, children }: { i: number; t: MotionValue<number>; className: string; children: ReactNode }) => {
  const p = useTransform(t, [0, 0.5], [0, 1]);
  const f = FAN[i];
  const x = useTransform(p, (v) => `${(1 - v) * f.from}%`);
  const rotateY = useTransform(p, (v) => v * f.rot + (1 - v) * (i - 1) * -8);
  const z = useTransform(p, (v) => v * f.z + (1 - v) * (-i * 70));
  const rotateZ = useTransform(p, (v) => (1 - v) * (i - 1) * 6);
  return (
    <motion.div className={className} style={{ x, rotateY, z, rotateZ, zIndex: 3 - Math.abs(i - 1) }}>
      {children}
    </motion.div>
  );
};

/* 3 App-Prozess: Code → Apple-Prüfung → App Store → Startbildschirm → Buchung */
const HOME_ICONS = ["#ff9f0a", "#30d158", "#0a84ff", "#ff375f", "#bf5af2", "#64d2ff", "#ffd60a", "#8e8e93", "#ff453a", "#5e5ce6", "#32ade6"];
export const AppStation = ({ t }: SP) => {
  const pick = usePick();
  const step = useStep(t, 5);
  const bar = useTransform(t, [0, 0.2], ["0%", "100%"]);
  const review = useTransform(t, [0.2, 0.36], ["0%", "100%"]);
  const ring = useTransform(t, [0.42, 0.58], [0, 88]);
  const dash = useTransform(ring, (v) => `${v} 88`);
  const land = useTransform(t, [0.6, 0.74], [0, 1]);
  const landY = useTransform(land, [0, 1], [-300, 0]);
  const landScale = useTransform(land, [0, 0.85, 1], [3, 1.15, 1]);
  const rotY = useTransform(t, [0, 0.2, 0.22, 0.4, 0.42, 0.6, 0.62, 1], [-20, -20, 10, 10, -14, -14, 12, 8]);
  const labels: L[] = [
    { de: "Programmieren und testen", en: "Code and test", tr: "Kodlama ve test" },
    { de: "Prüfung durch Apple", en: "Apple review", tr: "Apple incelemesi" },
    { de: "Live im App Store", en: "Live on the App Store", tr: "App Store'da yayında" },
    { de: "Auf dem Handy Ihrer Kunden", en: "On your customers' phones", tr: "Müşterilerinizin telefonunda" },
    { de: "Und die Buchungen kommen", en: "And the bookings arrive", tr: "Ve rezervasyonlar gelir" },
  ];
  return (
    <div className="grid w-[min(1100px,92vw)] items-center gap-4 lg:grid-cols-[1fr_auto]">
      <div className="order-2 rounded-[28px] border border-white/10 bg-[#101c23] p-5 shadow-[0_0_80px_-20px_rgba(43,179,191,0.45)] sm:p-8 lg:order-1">
        <Kicker tone="mint">{pick({ de: "App-Entwicklung", en: "App development", tr: "Uygulama geliştirme" })}</Kicker>
        <H className="text-white">{pick({ de: "So kommt Ihre App in den App Store", en: "How your app gets into the App Store", tr: "Uygulamanız App Store'a böyle girer" })}</H>
        <ol className="mt-5 space-y-2">
          {labels.map((l, i) => (
            <li key={l.de} className={`flex items-center gap-3 transition-all duration-300 ${i === step ? "text-white" : i < step ? "text-white/70" : "text-white/30"}`}>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${i < step ? "bg-[#30d158] text-white" : i === step ? "bg-[#2bb3bf] text-[#0b141a]" : "bg-white/10"}`}>
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className={`font-semibold ${i === step ? "text-lg" : "text-sm"}`}>{pick(l)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-white/50">{pick({ de: "Auf Wunsch auch für Android.", en: "Android too, on request.", tr: "İsterseniz Android için de." })}</p>
      </div>
      <div className="order-1 flex h-[250px] justify-center sm:h-[400px] lg:order-2 lg:h-auto">
      <div className="origin-top scale-[0.47] sm:scale-75 lg:scale-100" style={{ perspective: 1200 }}>
        <Phone3D width={250} rotateY={rotY} rotateX={6}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div key={Math.min(step, 3)} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="absolute inset-0">
              {step === 0 && (
                <div className="flex h-full flex-col bg-[#0b141a] px-4 pt-12 font-mono text-[11px] text-[#9fe7ee]">
                  <div className="space-y-1">
                    <div>struct BookingView: View {"{"}</div>
                    <div className="pl-3">Calendar(selection: $slot)</div>
                    <div className="pl-3 text-[#febc2e]">Button("Termin buchen")</div>
                    <div>{"}"}</div>
                  </div>
                  <div className="mt-auto pb-10 font-sans">
                    <div className="text-xs text-white/70">{pick({ de: "App wird gebaut", en: "Building app", tr: "Uygulama derleniyor" })}</div>
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><motion.div className="h-full bg-[#2bb3bf]" style={{ width: bar }} /></div>
                  </div>
                </div>
              )}
              {step === 1 && (
                <div className="flex h-full flex-col items-center justify-center bg-white px-6 text-center">
                  <ShieldCheck className="mb-3 h-10 w-10 text-[#ff9f0a]" />
                  <AppIcon size={70} />
                  <div className="mt-3 font-bold">{pick({ de: "App-Prüfung", en: "App review", tr: "Uygulama incelemesi" })}</div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#0b1f2a]/10"><motion.div className="h-full bg-[#0a84ff]" style={{ width: review }} /></div>
                  <span className="mt-4 rounded-full bg-[#30d158] px-4 py-1.5 text-sm font-bold text-white">✓ {pick({ de: "Freigegeben", en: "Approved", tr: "Onaylandı" })}</span>
                </div>
              )}
              {step === 2 && (
                <div className="flex h-full flex-col bg-white px-4 pt-12">
                  <div className="flex gap-3">
                    <AppIcon size={72} />
                    <div>
                      <div className="font-bold">{pick({ de: "Ihre App", en: "Your app", tr: "Uygulamanız" })}</div>
                      <div className="text-xs text-[#3d5560]">{pick({ de: "Ihr Betrieb", en: "Your business", tr: "İşletmeniz" })}</div>
                      <div className="mt-2 flex items-center gap-2">
                        <span className="rounded-full bg-[#0a84ff]/15 px-3 py-1 text-xs font-bold text-[#0a84ff]">{pick({ de: "Laden", en: "Get", tr: "Al" })}</span>
                        <svg viewBox="0 0 32 32" className="h-8 w-8 -rotate-90">
                          <circle cx="16" cy="16" r="14" fill="none" stroke="#0a84ff33" strokeWidth="3" />
                          <motion.circle cx="16" cy="16" r="14" fill="none" stroke="#0a84ff" strokeWidth="3" strokeLinecap="round" style={{ strokeDasharray: dash }} />
                        </svg>
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 grid grid-cols-3 gap-2">
                    {[0, 1, 2].map((k) => <div key={k} className="aspect-[9/16] rounded-xl bg-gradient-to-b from-[#e3f3f5] to-[#b9e1e6]" />)}
                  </div>
                </div>
              )}
              {step >= 3 && (
                <div className="relative h-full bg-gradient-to-br from-[#0f7c86] via-[#2b8fb3] to-[#5e5ce6] px-4 pt-14">
                  <div className="grid grid-cols-4 gap-3">
                    {HOME_ICONS.map((c, k) => <span key={k} className="aspect-square rounded-[24%]" style={{ background: c, opacity: 0.85 }} />)}
                    <motion.span className="flex items-center justify-center" style={{ y: landY, scale: landScale }}>
                      <AppIcon size={44} />
                    </motion.span>
                  </div>
                  <AnimatePresence>
                    {step === 4 && (
                      <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-x-2.5 top-8 flex items-center gap-2 rounded-2xl bg-white/95 p-2 shadow-lg">
                        <AppIcon size={28} />
                        <span className="text-[11px] leading-tight">
                          <span className="block font-semibold">{pick({ de: "Neue Buchung", en: "New booking", tr: "Yeni rezervasyon" })}</span>
                          <span className="text-[#3d5560]">{pick({ de: "Fr, 14:00 Uhr", en: "Fri, 14:00", tr: "Cum, 14:00" })}</span>
                        </span>
                        <Bell className="ml-auto h-3.5 w-3.5 text-[#30d158]" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </Phone3D>
      </div>
      </div>
    </div>
  );
};

/* 4 Google: große Suchleiste, die sich selbst tippt, darunter der Aufstieg */
export const GoogleStation = ({ t }: SP) => {
  const pick = usePick();
  const query = pick({ de: "webdesign dortmund", en: "web design dortmund", tr: "web tasarım dortmund" });
  const [typed, setTyped] = useState(0);
  const [rank, setRank] = useState(8);
  useMotionValueEvent(t, "change", (v) => {
    setTyped(Math.round(Math.min(1, v / 0.3) * query.length));
    setRank(Math.max(1, 8 - Math.floor(Math.max(0, v - 0.3) * 12)));
  });
  const rows = [1, 2, 3, 4, 5];
  return (
    <div className="w-[min(860px,92vw)] text-center">
      <Kicker>{pick({ de: "Google & KI-Suche", en: "Google & AI search", tr: "Google ve AI arama" })}</Kicker>
      <h2 className="mt-2 text-balance text-4xl font-semibold leading-[1.02] text-[#0b1f2a] sm:text-6xl lg:text-7xl">
        {pick({ de: "Gefunden werden, wenn Kunden suchen", en: "Get found when customers search", tr: "Müşteriler aradığında bulunun" })}
      </h2>
      <div className="mx-auto mt-7 flex max-w-2xl items-center gap-3 rounded-full border border-[#0b1f2a]/10 bg-white px-5 py-3.5 text-left text-lg shadow-[0_20px_60px_-25px_rgba(11,31,42,0.45)] sm:px-7 sm:py-4 sm:text-2xl">
        <Search className="h-6 w-6 shrink-0 text-[#3d5560]" />
        <span className="text-[#0b1f2a]">{query.slice(0, typed)}</span>
        <motion.span className="-ml-2 h-7 w-0.5 bg-[#0f7c86]" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.9, repeat: Infinity }} />
      </div>
      <div className="mx-auto mt-4 max-w-2xl space-y-1.5 rounded-3xl bg-white p-3 text-left shadow-[0_50px_80px_-30px_rgba(10,82,97,0.45)] [transform:perspective(1000px)_rotateX(16deg)]">
        {rows.map((r) =>
          r === Math.min(rank, 5) ? (
            <motion.div layout key="you" transition={{ type: "spring", stiffness: 260, damping: 26 }} className="flex items-center gap-3 rounded-2xl border-2 border-[#0f7c86] bg-white px-4 py-3 shadow-lg">
              <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${rank === 1 ? "bg-[#0f7c86] text-white" : "bg-[#0f7c86]/10 text-[#0f7c86]"}`}>{rank}</span>
              <span>
                <span className="block font-semibold text-[#1a0dab]">{pick({ de: "Ihr Betrieb – in Dortmund", en: "Your business – in Dortmund", tr: "İşletmeniz – Dortmund'da" })}</span>
                <span className="text-xs text-[#3d5560]">ihr-betrieb.de</span>
              </span>
              {rank === 1 && <span className="ml-auto flex items-center gap-1 text-xs font-semibold text-[#3d5560]"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {pick({ de: "Beispiel", en: "Example", tr: "Örnek" })}</span>}
            </motion.div>
          ) : (
            <motion.div layout key={`r${r}`} className="flex items-center gap-3 px-4 py-2">
              <span className="w-8 text-center text-sm text-[#3d5560]/60">{r}</span>
              <span className="h-2.5 rounded-full bg-[#0b1f2a]/10" style={{ width: `${40 + ((r * 37) % 45)}%` }} />
            </motion.div>
          ),
        )}
      </div>
      <p className="mt-3 text-xs text-[#3d5560]">{pick({ de: "Ohne leere Ranking-Versprechen.", en: "No empty ranking promises.", tr: "Boş sıralama vaatleri yok." })}</p>
    </div>
  );
};

/* 5 Projekte: SkyJoin auf Laptop und Handy, schräg im Raum */
export const ProjectStation = () => {
  const pick = usePick();
  const url = "https://skyjoin.de/";
  return (
    <div className="w-[min(1100px,92vw)]">
      <div className="relative h-[280px] sm:h-[400px] lg:h-[470px]" style={{ perspective: 1600 }}>
        <a href={url} target="_blank" rel="noopener" data-cursor={pick({ de: "Live öffnen", en: "Open live", tr: "Canlı aç" })} className="absolute left-0 top-[18%] block w-[74%] transition-transform duration-700 [transform:rotateY(16deg)_rotateX(6deg)] hover:[transform:rotateY(6deg)_rotateX(2deg)_translateZ(30px)] sm:top-[4%] sm:w-[66%] lg:w-[58%]">
          <div className="rounded-t-2xl bg-[#1b2328] p-2 shadow-[0_60px_120px_-40px_rgba(11,31,42,0.75)]">
            <img src="/media/portfolio/skyjoin.jpg" alt="SkyJoin Website" decoding="async" className="aspect-[16/10] w-full rounded object-cover object-top" />
          </div>
          <div className="mx-[-4%] h-3.5 rounded-b-[18px] bg-gradient-to-b from-[#dfe6ea] to-[#aeb9bf]" />
        </a>
        <motion.a
          href={url}
          target="_blank"
          rel="noopener"
          aria-label="SkyJoin App"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-[2%] top-0 z-10 block w-[36%] max-w-[230px] sm:right-[6%] sm:top-[10%] sm:w-[22%]"
        >
          <div className="rotate-[-8deg] rounded-[22%/11%] bg-[#111] p-[3.5%] shadow-[0_50px_90px_-30px_rgba(11,31,42,0.7)]">
            <img src="/media/portfolio/skyjoin-mobil.jpg" alt="SkyJoin App" decoding="async" className="aspect-[9/19] w-full rounded-[19%/9%] object-cover object-top" />
          </div>
        </motion.a>
        <span className="absolute bottom-[4%] right-[4%] hidden rotate-[4deg] items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#0a5261] shadow-xl sm:inline-flex">
          {pick({ de: "Im App Store", en: "On the App Store", tr: "App Store'da" })}
        </span>
      </div>
      <div className="mt-6 grid items-start gap-5 sm:grid-cols-[1.1fr_1fr]">
        <h2 className="text-balance text-3xl font-semibold leading-[0.98] text-white sm:text-6xl">
          {pick({ de: "Programmiert, nicht zusammengeklickt", en: "Coded, not clicked together", tr: "Kodlandı, tıklanarak yapılmadı" })}
        </h2>
        <div className="border-l-2 border-[#2bb3bf] pl-4">
          <a href={url} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-white underline decoration-[#2bb3bf] decoration-2 underline-offset-4 hover:text-[#7ee0e8]">
            SkyJoin <ArrowUpRight className="h-4 w-4" />
          </a>
          <p className="text-sm text-white/70 sm:text-base">
            {pick({
              de: "App für Mitflüge, Mitfahrgelegenheiten und Reisepartner – mit Website, iPhone-App im App Store und Web-App im Browser.",
              en: "App for shared flights, ride shares and travel buddies – with website, iPhone app on the App Store and web app in the browser.",
              tr: "Ortak uçuşlar, yolculuk paylaşımı ve seyahat arkadaşları için uygulama – web sitesi, App Store'da iPhone uygulaması ve tarayıcıda web uygulaması.",
            })}
          </p>
        </div>
      </div>
    </div>
  );
};

/* 5b Kunden & Partner: Logo-Wand, die schräg im Raum steht und in drei Reihen läuft */
export const ClientsStation = () => {
  const pick = usePick();
  const list = CLIENT_LOGOS;
  const third = Math.ceil(list.length / 3);
  const rows = [list.slice(0, third), list.slice(third, 2 * third), list.slice(2 * third)];
  return (
    <div className="w-[min(1200px,94vw)]">
      <div className="mb-6 text-center">
        <Kicker>{pick({ de: "Kunden & Partner", en: "Clients & partners", tr: "Müşteriler ve ortaklar" })}</Kicker>
        <H>{pick({ de: "Betriebe, die uns vertrauen", en: "Businesses that trust us", tr: "Bize güvenen işletmeler" })}</H>
      </div>
      <div style={{ perspective: 1200 }}>
        <div className="space-y-3 [transform:rotateX(14deg)_rotateY(-10deg)] [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)]">
          {rows.map((row, r) => (
            <div key={r} className="flex overflow-hidden">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  aria-hidden={copy === 1}
                  className={`flex shrink-0 gap-3 pr-3 ${r % 2 ? "animate-[marquee-rev_38s_linear_infinite]" : "animate-[marquee_44s_linear_infinite]"} motion-reduce:animate-none`}
                >
                  {row.map((l) => (
                    <div key={l.src} className="flex h-20 w-32 shrink-0 items-center justify-center rounded-2xl p-2 shadow-[0_12px_30px_-18px_rgba(11,31,42,0.5)] sm:h-24 sm:w-40" style={{ backgroundColor: "#ffffff" }}>
                      <img src={l.src} alt={copy ? "" : l.alt} decoding="async" className="max-h-full max-w-full object-contain" />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 6 Über mich: Sofortbild mit Klebestreifen und B.A.-Aufkleber, Notizzettel mit Schwerpunkten */
export const AboutStation = () => {
  const pick = usePick();
  const points: L[] = [
    { de: "B.A. Marketing Management – strategische Markenführung und Conversion-Optimierung", en: "B.A. in Marketing Management – strategic brand growth and conversion optimization", tr: "B.A. Pazarlama Yönetimi – stratejik marka yönetimi ve dönüşüm optimizasyonu" },
    { de: "Maßgeschneiderte Webentwicklung und SEO – auf Ihre Zielgruppe ausgerichtet", en: "Custom web development and SEO – tailored to your target audience", tr: "Özel web geliştirme ve SEO – hedef kitlenize göre" },
    { de: "KI-Assistenten und CRM-Automation – Anfragen rund um die Uhr annehmen", en: "AI assistants and CRM automation – capture inquiries around the clock", tr: "AI asistanları ve CRM otomasyonu – talepleri 7/24 alın" },
    { de: "Ihr persönlicher Ansprechpartner – ohne lange Agentur-Umwege", en: "Your personal contact – without long agency detours", tr: "Kişisel muhatabınız – uzun ajans dolambaçları olmadan" },
  ];
  return (
    <div className="grid w-[min(1060px,92vw)] items-center gap-6 sm:grid-cols-[0.7fr_1.3fr] sm:gap-10">
      <div className="relative mx-auto w-32 -rotate-[5deg] bg-white p-2.5 pb-10 shadow-[0_40px_80px_-30px_rgba(10,82,97,0.55)] sm:w-full sm:p-3 sm:pb-12">
        <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 rotate-[3deg] bg-[#bfe6ea]/80" />
        <img src="/media/vibe.filesafe.space/1778931020193405557/attachments/6c0b29ab-e370-4b58-8219-100f9213eee1.webp" alt="Pankaj Mondjal" decoding="async" className="aspect-square w-full object-cover object-top" />
        <span className="absolute bottom-2.5 left-0 right-0 text-center text-sm font-semibold text-[#283442] sm:bottom-3">Pankaj, Dortmund</span>
        <span className="absolute -right-6 top-6 rotate-[12deg] rounded-xl bg-gradient-to-br from-[#2bb3bf] to-[#0a5261] px-3 py-2 text-xs font-bold text-white shadow-lg sm:-right-8 sm:text-sm">B.A. Marketing Management</span>
      </div>
      <div className="relative overflow-hidden rounded-[28px] bg-white p-5 shadow-[0_30px_70px_-35px_rgba(10,82,97,0.55)] sm:p-8">
        <BrandGear size={260} stroke="grad" opacity={0.08} id="about" className="pointer-events-none absolute -right-16 -top-16 animate-[spin_40s_linear_infinite] motion-reduce:animate-none" />
        <p className="relative inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f7c86]"><MiniGear />{pick({ de: "Ihr Wachstums-Partner", en: "Your growth partner", tr: "Büyüme ortağınız" })}</p>
        <h2 className="mt-2 text-balance text-3xl font-semibold leading-[1.06] text-[#283442] sm:text-5xl">
          {pick({ de: "Hallo, ich bin Pankaj Mondjal", en: "Hi, I'm Pankaj Mondjal", tr: "Merhaba, ben Pankaj Mondjal" })}
        </h2>
        <p className="mt-3 hidden text-[#3d5560] sm:block sm:text-lg">
          {pick({
            de: "Gemeinsam mit meinem Team entwickle ich Websites, Apps, Buchungs- und Chatsysteme für lokale Unternehmen, Dienstleister und den Mittelstand. Keine leeren Marketing-Versprechen, sondern echte Anfragen über Google, WhatsApp und moderne Web-Technik.",
            en: "Together with my team I build websites, apps, booking and chat systems for local businesses, service providers and SMEs. No hollow marketing promises – real inquiries via Google, WhatsApp and modern web technology.",
            tr: "Ekibimle yerel işletmeler, hizmet sağlayıcılar ve KOBİ'ler için web siteleri, uygulamalar, randevu ve sohbet sistemleri geliştiriyorum. Boş pazarlama vaatleri yok – Google, WhatsApp ve modern web teknolojisi üzerinden gerçek talepler.",
          })}
        </p>
        <ul className="mt-4 space-y-2">
          {points.map((pt, i) => (
            <li key={i} className="flex gap-2.5 text-sm text-[#283442] sm:text-base">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#16878b]" />
              <span className={i === 0 ? "font-semibold" : ""}>{pick(pt)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

/* 7 Zusagen: jede Zusage als eigenes Ding – Schild, Stempel, Uhr, Ausweis */
export const PromiseStation = () => {
  const pick = usePick();
  return (
    <div className="w-[min(1100px,92vw)]">
      <div className="mb-8 text-center">
        <Kicker>{pick({ de: "Darauf können Sie sich verlassen", en: "What you can count on", tr: "Güvenebileceğiniz şeyler" })}</Kicker>
        <H>{pick({ de: "Persönlich, schnell und aus einer Hand", en: "Personal, fast and from one source", tr: "Kişisel, hızlı ve tek elden" })}</H>
      </div>
      <div className="grid grid-cols-2 items-center justify-items-center gap-5 lg:grid-cols-4">
        {/* Hängeschild */}
        <motion.div animate={{ rotate: [-6, -2, -6] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }} className="relative origin-top">
          <span aria-hidden className="absolute -top-7 left-1/4 h-7 w-0.5 bg-[#0b1f2a]/40" />
          <span aria-hidden className="absolute -top-7 right-1/4 h-7 w-0.5 bg-[#0b1f2a]/40" />
          <div className="w-40 rounded-xl bg-[#0b1f2a] px-4 py-4 text-white shadow-xl sm:w-44">
            <div className="text-xl font-semibold leading-tight sm:text-2xl">{pick({ de: "Aus einer Hand", en: "One source", tr: "Tek elden" })}</div>
            <div className="mt-1 text-xs text-white/70">{pick({ de: "Website, App und Software", en: "Website, app and software", tr: "Web sitesi, uygulama ve yazılım" })}</div>
          </div>
        </motion.div>
        {/* Stempel */}
        <motion.div animate={{ scale: [1, 1.04, 1] }} transition={{ duration: 2.4, repeat: Infinity }} className="flex h-36 w-36 rotate-[10deg] flex-col items-center justify-center rounded-full border-[5px] border-double border-[#0a5261] text-center text-[#0a5261] sm:h-40 sm:w-40">
          <div className="text-xs font-bold">{pick({ de: "Persönlich aus", en: "Personally from", tr: "Kişisel olarak" })}</div>
          <div className="text-2xl font-bold">Dortmund</div>
          <div className="text-[11px] font-semibold">{pick({ de: "für ganz Deutschland", en: "for all of Germany", tr: "tüm Almanya için" })}</div>
        </motion.div>
        {/* Uhr */}
        <div className="flex flex-col items-center">
          <div className="relative h-32 w-32 rounded-full border-[6px] border-[#0f7c86] bg-white shadow-lg sm:h-36 sm:w-36">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className="absolute left-1/2 top-1/2 h-full w-0.5" style={{ transform: `translate(-50%,-50%) rotate(${i * 30}deg)` }}>
                <span className="block h-2 w-0.5 bg-[#0b1f2a]/40" />
              </span>
            ))}
            <motion.span className="absolute bottom-1/2 left-1/2 h-[38%] w-1 origin-bottom -translate-x-1/2 rounded bg-[#0b1f2a]" animate={{ rotate: 360 }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }} />
            <span className="absolute left-1/2 top-1/2 flex -translate-x-1/2 translate-y-3 text-xl font-bold text-[#0f7c86]">24 h</span>
          </div>
          <div className="mt-2 text-center text-xs text-[#3d5560]">{pick({ de: "Antwort an Werktagen", en: "reply on working days", tr: "iş günlerinde yanıt" })}</div>
        </div>
        {/* Ausweis */}
        <motion.div animate={{ rotate: [6, 2, 6] }} transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }} className="relative origin-top">
          <span aria-hidden className="absolute -top-8 left-1/2 h-8 w-1 -translate-x-1/2 bg-[#0f7c86]" />
          <div className="w-36 rounded-2xl bg-white p-4 text-center shadow-xl ring-1 ring-[#0b1f2a]/10 sm:w-40">
            <div className="mx-auto h-2 w-10 rounded-full bg-[#0b1f2a]/15" />
            <div className="mt-3 text-5xl font-semibold text-[#0b1f2a]">1</div>
            <div className="mt-1 text-xs text-[#3d5560]">{pick({ de: "fester Ansprechpartner", en: "fixed contact person", tr: "sabit muhatap" })}</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

/* 8 Kontakt: Ziel der Reise, auf Petrol, mit Lichtring */
export const ContactStation = () => {
  const pick = usePick();
  const { openForm } = useContactForm();
  return (
    <div className="relative w-[min(900px,92vw)] text-center">
      <motion.span aria-hidden className="absolute left-1/2 top-1/2 h-[130%] w-[130%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25" animate={{ scale: [0.9, 1.05, 0.9], opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 4, repeat: Infinity }} />
      <BrandGear size={620} stroke="#ffffff" opacity={0.08} id="contact" className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 animate-[spin_60s_linear_infinite] motion-reduce:animate-none" />
      <div className="relative">
        <img src={BRAND.mark} alt="PS Professional Solutions" decoding="async" className="mx-auto mb-5 h-16 w-auto [filter:brightness(0)_invert(1)] sm:h-20" />
        <p className="text-sm font-semibold text-[#bff3f6]">{pick({ de: "Ihr nächster Schritt", en: "Your next step", tr: "Bir sonraki adımınız" })}</p>
        <h2 className="mt-2 text-balance text-4xl font-semibold leading-[1.02] text-white sm:text-7xl">
          {pick({ de: "Lassen Sie uns Ihr Projekt starten", en: "Let's start your project", tr: "Projenizi başlatalım" })}
        </h2>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button type="button" data-cursor={pick({ de: "Los geht's", en: "Let's go", tr: "Başlayalım" })} onClick={() => openForm("contact", "Welt – Kontakt")} className="h-14 rounded-xl bg-white px-8 text-lg font-semibold text-[#0b1f2a] transition-colors hover:bg-[#bff3f6]">
            {pick({ de: "Angebot anfragen", en: "Request a quote", tr: "Teklif iste" })}
          </button>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener" className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-[#25d366] px-6 font-semibold text-white">
            <MessageCircle className="h-5 w-5" /> WhatsApp
          </a>
          <a href={`tel:${PHONE}`} className="inline-flex h-14 items-center justify-center gap-2 rounded-xl border border-white/40 px-6 font-semibold text-white hover:bg-white/10">
            <Phone className="h-5 w-5" /> {pick({ de: "Anrufen", en: "Call", tr: "Ara" })}
          </a>
        </div>
        <div className="mt-6 flex flex-col items-center gap-2">
          <span className="text-sm text-white/80">{pick({ de: "Folgen Sie uns", en: "Follow us", tr: "Bizi takip edin" })}</span>
          <SocialRow dark />
        </div>
        <p className="mt-5 text-sm">
          <Link to="/termin" className="font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white">{pick({ de: "Oder direkt einen Termin buchen", en: "Or book an appointment directly", tr: "Ya da doğrudan randevu alın" })}</Link>
        </p>
      </div>
    </div>
  );
};
