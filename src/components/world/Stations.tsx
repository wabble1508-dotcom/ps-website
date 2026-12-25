import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { ArrowUpRight, Bell, CalendarCheck, Check, ChevronDown, FileSpreadsheet, Mail, MapPin, MessageCircle, Phone, PhoneMissed, SearchX, ShieldCheck, StickyNote, Search, Star, Globe, Smartphone, Workflow } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { useContactForm } from "@/components/ContactFormDialog";
import { AppIcon } from "@/components/three/HeroScene3D";
import { Phone3D } from "@/components/three/Phone3D";
import { AppScene, FlowScene, SearchScene } from "@/components/ServiceScenes";
import { EMAIL, PHONE, PHONE_LABEL, WHATSAPP_URL } from "@/components/ContactSection";
import { CLIENT_LOGOS } from "@/components/LogoAndReferences";
import { activeSocialLinks } from "../../../server/socialLinks";
import { BRAND } from "./Brand";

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
  <p
    className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-semibold ${
      tone === "red" ? "bg-[#ff3b30] text-white" : tone === "mint" ? "bg-[#2bb3bf] text-[#06161f]" : "bg-[#0f7c86] text-white"
    }`}
  >
    {children}
  </p>
);

const H = ({ children, className = "text-[#0b1f2a]" }: { children: ReactNode; className?: string }) => (
  <h2 className={`mt-3 text-balance text-[2rem] font-bold leading-[1.03] tracking-tight sm:text-5xl lg:text-6xl ${className}`}>{children}</h2>
);

// Ist die Station gerade sichtbar? Dauer-Animationen (wackeln, ticken, kreisen) laufen nur dann –
// sonst würden alle Stationen im Hintergrund weiterrechnen und das Scrollen auf Handy/iPad bremsen.
export const LiveContext = createContext(true);
const useLive = () => useContext(LiveContext);
// eigene Uhr für die Umlaufbahn, die nur läuft, solange die Station sichtbar ist
const useLiveTime = (live: boolean) => {
  const time = useMotionValue(0);
  useEffect(() => {
    if (!live) return;
    let raf = 0;
    const start = performance.now() - time.get();
    const loop = (now: number) => {
      time.set(now - start);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [live, time]);
  return time;
};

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
      <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow-xl ring-2 ring-[#16878b]">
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
    node: () => <div className="rounded-xl bg-[#0b1f2a] px-3 py-2 font-mono text-sm font-semibold text-[#5fe0ea] shadow-xl">{"<App />"}</div>,
  },
  {
    a: 180,
    node: (pick) => (
      <div className="flex items-center gap-2 rounded-2xl bg-[#0f7c86] px-3 py-2 shadow-xl">
        <Bell className="h-4 w-4 text-white" />
        <span className="text-xs font-semibold text-white">{pick({ de: "Neue Anfrage", en: "New inquiry", tr: "Yeni talep" })}</span>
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
          <div className="h-2.5 w-3/4 rounded bg-[#0f7c86]" />
          <div className="h-1.5 w-full rounded bg-[#0b1f2a]/10" />
          <div className="h-1.5 w-2/3 rounded bg-[#0b1f2a]/10" />
        </div>
      </div>
    ),
  },
];

const OrbitItem = ({ a, time, rx, ry, children }: { a: number; time: MotionValue<number>; rx: number; ry: number; children: ReactNode }) => {
  const ang = useTransform(time, (ms) => ((a + ms / 110) * Math.PI) / 180);
  const x = useTransform(ang, (v) => Math.cos(v) * rx);
  const y = useTransform(ang, (v) => Math.sin(v) * ry);
  const z = useTransform(ang, (v) => Math.sin(v) * 180);
  const scale = useTransform(ang, (v) => 0.9 + (Math.sin(v) + 1) * 0.16);
  // hinter der Überschrift (oberer Mittelteil der Bahn) ausblenden, damit der Text klar lesbar bleibt
  const opacity = useTransform(ang, (v) => {
    const deg = (((v * 180) / Math.PI) % 360 + 360) % 360;
    const d = Math.abs(deg - 270);
    return d < 40 ? 0 : d < 65 ? (d - 40) / 25 : 1;
  });
  return (
    <motion.div data-wc className="absolute left-1/2 top-1/2" style={{ x, y, z, scale, opacity }}>
      <div className="-translate-x-1/2 -translate-y-1/2">{children}</div>
    </motion.div>
  );
};

export const StartStation = ({ title, subtitle }: { title: string; subtitle: string }) => {
  const pick = usePick();
  const { openForm } = useContactForm();
  const live = useLive();
  const time = useLiveTime(live);
  // Umlaufbahn passt sich der Bildschirmbreite an, damit am iPad (quer) keine Karte über den Rand ragt
  const [rx, setRx] = useState(560);
  useEffect(() => {
    // nur die Breite zählt (auf dem Handy ändert die ein-/ausfahrende Adressleiste ständig die Höhe)
    const on = () => setRx((o) => { const n = Math.max(380, Math.min(560, (window.innerWidth - 190) / 2)); return Math.abs(n - o) < 1 ? o : n; });
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  const ry = Math.round(rx * 0.52);
  return (
    <div className="relative flex w-[min(1240px,94vw)] flex-col items-center py-4 text-center sm:py-12">
      {/* kreisende Dinge auf einer sichtbaren Umlaufbahn (am Rechner) */}
      <div aria-hidden className="pointer-events-none absolute inset-0 hidden lg:block" style={{ perspective: 1100 }}>
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[50%] border-2 border-dashed border-[#16878b]/35" style={{ width: rx * 2 - 40, height: ry * 2 + 20 }} />
        <div className="absolute inset-0 [transform-style:preserve-3d]">
          {ORBIT.map((o) => (
            <OrbitItem key={o.a} a={o.a} time={time} rx={rx} ry={ry}>
              {o.node(pick)}
            </OrbitItem>
          ))}
        </div>
      </div>
      <div className="relative z-10 w-full max-w-3xl">
        <Kicker>{pick({ de: "Webdesign und App-Entwicklung in Dortmund", en: "Web design and app development in Dortmund", tr: "Dortmund'da web tasarım ve uygulama geliştirme" })}</Kicker>
        <h1 className="mt-4 text-balance text-[2.5rem] font-bold leading-[1] tracking-tight text-[#0b1f2a] sm:mt-5 sm:text-7xl lg:text-[5.5rem] rtl:text-[2.1rem] rtl:leading-[1.15] rtl:sm:text-6xl rtl:lg:text-7xl">{title}</h1>
        <p className="mx-auto mt-4 max-w-xl text-pretty text-base font-medium text-[#1f3440] sm:mt-6 sm:text-xl">{subtitle}</p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:mt-8 sm:flex-row">
          <button type="button" onClick={() => openForm("contact", "Welt – Start")} className="h-12 sm:h-14 rounded-xl bg-[#0f7c86] px-8 text-lg font-semibold text-white shadow-[0_18px_40px_-12px_rgba(15,124,134,0.7)] transition-colors hover:bg-[#0a5261]">
            {pick({ de: "Angebot anfragen", en: "Request a quote", tr: "Teklif iste" })}
          </button>
          <Link to="/termin" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-[#0b1f2a] bg-white px-7 sm:h-14 text-lg font-semibold text-[#0b1f2a] transition-colors hover:bg-[#0b1f2a] hover:text-white">
            <CalendarCheck className="h-5 w-5" /> {pick({ de: "Termin buchen", en: "Book an appointment", tr: "Randevu al" })}
          </Link>
        </div>
        <SocialRow className="mt-7 hidden justify-center sm:flex" />
        {/* auf dem Handy: die Dinge laufen als Band unter dem Text */}
        <div aria-hidden dir="ltr" className="mt-6 flex overflow-hidden lg:hidden [mask-image:linear-gradient(90deg,transparent,#000_10%,#000_90%,transparent)]">
          {[0, 1].map((c) => (
            <div key={c} className="flex shrink-0 animate-[marquee_22s_linear_infinite] items-center gap-3 pr-3 motion-reduce:animate-none">
              {ORBIT.map((o) => <div key={o.a} className="shrink-0">{o.node(pick)}</div>)}
            </div>
          ))}
        </div>
        <motion.p data-wc className="ps-a-bob mt-6 hidden items-center gap-2 rounded-full bg-[#0b1f2a] sm:inline-flex px-4 py-2 text-sm font-semibold text-white shadow-lg" style={{ animationPlayState: live ? "running" : "paused" }}>
          <ChevronDown className="h-4 w-4" aria-hidden />
          {pick({ de: "Scrollen Sie – wir nehmen Sie mit auf die Reise.", en: "Scroll – we'll take you on the journey.", tr: "Kaydırın – sizi yolculuğa çıkarıyoruz." })}
        </motion.p>
      </div>
    </div>
  );
};

/* 1 Problem */
const CHAOS = [
  { k: "missed", x: 2, y: 2, r: -7, z: 140 },
  { k: "note", x: 60, y: -4, r: 8, z: -140 },
  { k: "wa", x: 30, y: 24, r: -3, z: 40 },
  { k: "noSite", x: 0, y: 66, r: 5, z: -40 },
  { k: "notFound", x: 42, y: 60, r: -6, z: 200 },
  { k: "excel", x: 8, y: 40, r: 3, z: -280 },
];
export const ProblemStation = ({ t }: SP) => {
  const live = useLive();
  const pick = usePick();
  const calm = useTransform(t, [0.55, 1], [1, 0]);
  const spinY = useTransform(t, [0, 1], [-28, 28]);
  const items: Record<string, ReactNode> = {
    missed: (
      <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 text-[#0b1f2a] shadow-2xl ring-2 ring-[#ff3b30]">
        <motion.span data-wc style={{ animationPlayState: live ? "running" : "paused" }} className="ps-a-ring flex h-11 w-11 items-center justify-center rounded-full bg-[#ff3b30] text-white"><PhoneMissed className="h-5 w-5" /></motion.span>
        <span className="text-base font-bold sm:text-lg">7× {pick({ de: "Verpasster Anruf", en: "Missed call", tr: "Cevapsız arama" })}</span>
      </div>
    ),
    note: (
      <div className="w-48 bg-[#ffe066] p-4 text-base font-bold text-[#5c4400] shadow-2xl sm:w-52" style={{ fontFamily: "'Bricolage Grotesque', system-ui" }}>
        <StickyNote className="mb-1 h-4 w-4 opacity-60" />
        {pick({ de: "Termin Do?? zurückrufen!", en: "Appt Thu?? call back!", tr: "Per randevu?? geri ara!" })}
      </div>
    ),
    noSite: (
      <div className="rounded-2xl bg-white px-5 py-4 text-base font-bold text-[#0b1f2a] shadow-2xl">
        <span className="text-[#ff3b30]">404</span> {pick({ de: "Keine eigene Website", en: "No website of your own", tr: "Kendi web siteniz yok" })}
      </div>
    ),
    notFound: (
      <div className="flex items-center gap-2.5 rounded-2xl bg-white px-5 py-4 text-base font-bold text-[#0b1f2a] shadow-2xl">
        <SearchX className="h-6 w-6 text-[#ff3b30]" /> {pick({ de: "Bei Google nicht gefunden", en: "Not found on Google", tr: "Google'da bulunamadı" })}
      </div>
    ),
    wa: (
      <div className="flex items-center gap-3 rounded-2xl bg-[#25d366] px-5 py-3.5 text-white shadow-2xl">
        <MessageCircle className="h-6 w-6" />
        <span className="text-base font-bold">{pick({ de: "23 ungelesene Nachrichten", en: "23 unread messages", tr: "23 okunmamış mesaj" })}</span>
      </div>
    ),
    excel: (
      <div className="flex items-center gap-2 rounded-2xl bg-white px-4 py-3 shadow-2xl">
        <FileSpreadsheet className="h-5 w-5 text-[#1d6f42]" />
        <span className="font-mono text-sm text-[#1f3440]">{pick({ de: "Kundenliste_alt_final2.xlsx", en: "customers_old_final2.xlsx", tr: "musteriler_eski_son2.xlsx" })}</span>
      </div>
    ),
  };
  const missed = useTransform(t, [0, 0.5], [1, 7]);
  const missedTxt = useTransform(missed, (v) => `${Math.round(v)}×`);
  return (
    <div className="grid w-[min(1240px,94vw)] items-center gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
      <div className="relative">
        <motion.span data-wc
          aria-hidden
          className="ps-a-pulse absolute -left-16 -top-16 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,59,48,0.45)_0%,transparent_65%)]"
          style={{ animationPlayState: live ? "running" : "paused" }}
        />
        <div className="relative">
          <Kicker tone="red">{pick({ de: "Kennen Sie das?", en: "Sound familiar?", tr: "Tanıdık geliyor mu?" })}</Kicker>
          <H className="text-white">{pick({ de: "Anrufe gehen verloren, Kunden finden Sie nicht", en: "Calls get lost, customers can't find you", tr: "Aramalar kayboluyor, müşteriler sizi bulamıyor" })}</H>
          <p className="mt-4 text-base font-medium text-[#d7e3e8] sm:mt-5 sm:text-xl">
            {pick({
              de: "Termine auf Zetteln, Listen in alten Dateien, keine Website – und bei Google steht die Konkurrenz oben.",
              en: "Appointments on paper, lists in old files, no website – and competitors rank first on Google.",
              tr: "Kâğıtta randevular, eski dosyalarda listeler, web sitesi yok – ve Google'da rakipler üstte.",
            })}
          </p>
          <div className="mt-5 inline-flex items-baseline gap-3 rounded-2xl bg-[#ff3b30] px-4 py-2.5 sm:mt-6 sm:px-5 sm:py-3 text-white shadow-[0_20px_50px_-20px_rgba(255,59,48,0.8)]">
            <motion.span className="font-mono text-3xl font-bold sm:text-4xl">{missedTxt}</motion.span>
            <span className="text-base font-semibold">{pick({ de: "verpasst – allein heute (Beispiel)", en: "missed – today alone (example)", tr: "kaçırıldı – sadece bugün (örnek)" })}</span>
          </div>
        </div>
      </div>
      <motion.div data-wc className="relative mt-4 h-52 origin-top-left scale-[0.8] lg:mt-0 sm:h-[400px] sm:scale-[0.85] lg:h-[440px] lg:scale-100" style={{ opacity: calm, perspective: 900 }}>
        <div data-wc className="ps-a-sway absolute inset-0 [transform-style:preserve-3d]" style={{ animationPlayState: live ? "running" : "paused" }}>
        <motion.div data-wc className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateY: spinY, rotateX: 10 }}>
          {CHAOS.map((c, i) => (
            <motion.div data-wc
              key={c.k}
              className="absolute"
              style={{ left: `${c.x}%`, top: `${c.y}%`, z: c.z }}
            >
              {/* Wackeln als CSS-Animation (läuft in Safari ohne JavaScript und ohne Neuzeichnen) */}
              <div
                data-wc
                className="ps-a-wobble"
                style={{ ["--r" as string]: `${c.r}deg`, animationDuration: `${0.45 + i * 0.11}s`, animationPlayState: live ? "running" : "paused" }}
              >
                {items[c.k]}
              </div>
            </motion.div>
          ))}
        </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

/* 2 Lösung / Leistungen: drei Karten als Fächer im Raum, jede mit eigener Farbe */
export const SolutionStation = ({ t }: SP) => {
  const pick = usePick();
  const cards = [
    { icon: Globe, scene: <SearchScene />, title: { de: "Websites & SEO", en: "Websites & SEO", tr: "Web siteleri ve SEO" }, price: { de: "Gefunden werden", en: "Get found", tr: "Bulunun" }, text: { de: "Schnelle Website, die bei Google und in KI-Suchen auftaucht.", en: "A fast website that shows up on Google and in AI search.", tr: "Google ve yapay zekâ aramalarında çıkan hızlı web sitesi." }, to: "/webseiten", tone: "from-[#2bb3bf] to-[#0f7c86]", tilt: "lg:[transform:rotateY(24deg)_translateZ(-60px)]" },
    { icon: Smartphone, scene: <AppScene />, title: { de: "App-Entwicklung", en: "App development", tr: "Uygulama geliştirme" }, price: { de: "Ihre App im Store", en: "Your app in the store", tr: "Uygulamanız mağazada" }, text: { de: "Eigene App für iPhone und Android, mit Buchung und Nachrichten.", en: "Your own app for iPhone and Android, with booking and messages.", tr: "Randevu ve mesajlaşmalı, iPhone ve Android için kendi uygulamanız." }, to: "/app-entwicklung", tone: "from-[#16878b] to-[#0a5261]", tilt: "lg:[transform:translateZ(40px)_translateY(-18px)]" },
    { icon: Workflow, scene: <FlowScene />, title: { de: "Software & Automatisierung", en: "Software & automation", tr: "Yazılım ve otomasyon" }, price: { de: "Zeit sparen", en: "Save time", tr: "Zaman kazanın" }, text: { de: "Anfragen, Termine und Kundendaten laufen automatisch zusammen.", en: "Inquiries, appointments and customer data flow together automatically.", tr: "Talepler, randevular ve müşteri verileri otomatik olarak bir araya gelir." }, to: "/software-entwicklung", tone: "from-[#3d5468] to-[#283442]", tilt: "lg:[transform:rotateY(-24deg)_translateZ(-60px)]" },
  ];
  return (
    <div className="w-[min(1280px,94vw)]">
      <div className="mb-8 text-center">
        <Kicker>{pick({ de: "Die Lösung", en: "The solution", tr: "Çözüm" })}</Kicker>
        <H>{pick({ de: "Website, App und Software – aus einer Hand", en: "Website, app and software – from one source", tr: "Web sitesi, uygulama ve yazılım – tek elden" })}</H>
      </div>
      {/* Handy: alle drei Leistungen als kompakte Karten untereinander */}
      <div className="space-y-3 sm:hidden [transform-style:preserve-3d]" style={{ perspective: 900 }}>
        {cards.map((c, i) => (
          <PhoneFanCard key={c.to} i={i} t={t}>
          <Link to={c.to} className={`block rounded-[22px] bg-gradient-to-br ${c.tone} p-[3px] shadow-[0_24px_50px_-30px_rgba(11,31,42,0.6)]`}>
            <div className="flex items-center gap-3 rounded-[19px] bg-white p-3">
              <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${c.tone}`}>
                <c.icon className="h-8 w-8 text-white" strokeWidth={2.2} />
              </div>
              <div className="min-w-0 text-left">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-lg font-bold leading-tight text-[#0b1f2a]">{pick(c.title)}</h3>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#0f7c86]" />
                </div>
                <p className="mt-0.5 text-sm font-medium leading-snug text-[#1f3440]">{pick(c.text)}</p>
              </div>
            </div>
          </Link>
          </PhoneFanCard>
        ))}
      </div>
      <div className="hidden gap-5 sm:grid sm:grid-cols-3 [transform-style:preserve-3d]" style={{ perspective: 1400 }}>
        {cards.map((c, i) => (
          <FanCard key={c.to} i={i} t={t} className="">
            <Link to={c.to} className="group block">
              <div className={`rounded-[28px] bg-gradient-to-br ${c.tone} p-[4px] shadow-[0_40px_90px_-40px_rgba(11,31,42,0.6)]`}>
                <div className="rounded-[24px] bg-white p-5 sm:p-6">
                  <div className={`flex h-44 items-center justify-center rounded-2xl bg-gradient-to-br ${c.tone} sm:h-52`}><div className="scale-110 rounded-2xl bg-white/95 p-2 shadow-lg">{c.scene}</div></div>
                  <div className="mt-3 flex items-center justify-between">
                    <h3 className="text-2xl font-bold text-[#0b1f2a]">{pick(c.title)}</h3>
                    <ArrowUpRight className="h-6 w-6 text-[#0f7c86] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                  <p className="mt-2 text-base font-medium text-[#1f3440]">{pick(c.text)}</p>
                  <span className={`mt-4 inline-block rounded-full bg-gradient-to-r ${c.tone} px-4 py-1.5 text-sm font-bold text-white`}>{pick(c.price)}</span>
                </div>
              </div>
            </Link>
          </FanCard>
        ))}
      </div>
    </div>
  );
};

// Handy: die drei Leistungen liegen zuerst als Stapel in der Mitte und fächern dann räumlich untereinander auf
const PhoneFanCard = ({ i, t, children }: { i: number; t: MotionValue<number>; children: ReactNode }) => {
  const p = useTransform(t, [0.04 + i * 0.07, 0.38 + i * 0.07], [0, 1]);
  const e = useTransform(p, (v) => 1 - Math.pow(1 - v, 3));
  const y = useTransform(e, (v) => (1 - v) * (1 - i) * 104);
  const rotateZ = useTransform(e, (v) => (1 - v) * (i - 1) * 9);
  const rotateY = useTransform(e, (v) => (1 - v) * (i - 1) * -32);
  const rotateX = useTransform(e, (v) => (1 - v) * 28);
  const z = useTransform(e, (v) => (1 - v) * (-60 - i * 50));
  return (
    <motion.div data-wc className="relative" style={{ y, rotateZ, rotateY, rotateX, z, zIndex: 3 - i }}>
      {children}
    </motion.div>
  );
};

// Karte, die beim Ankommen aus einem Stapel in der Mitte in ihre Spalte fächert und sich dabei dreht
const FAN = [
  { from: 105, rot: 24, z: -60 },
  { from: 0, rot: 0, z: 40 },
  { from: -105, rot: -24, z: -60 },
];
const FanCard = ({ i, t, className, children }: { i: number; t: MotionValue<number>; className: string; children: ReactNode }) => {
  const p = useTransform(t, [0, 0.2], [0, 1]);
  const f = FAN[i];
  const x = useTransform(p, (v) => `${(1 - v) * f.from}%`);
  const rotateY = useTransform(p, (v) => v * f.rot + (1 - v) * (i - 1) * -8);
  const z = useTransform(p, (v) => v * f.z + (1 - v) * (-i * 70));
  const rotateZ = useTransform(p, (v) => (1 - v) * (i - 1) * 6);
  return (
    <motion.div data-wc className={className} style={{ x, rotateY, z, rotateZ, zIndex: 3 - Math.abs(i - 1) }}>
      {children}
    </motion.div>
  );
};

/* 3 App-Prozess: Code → Apple-Prüfung → App Store → Startbildschirm → Buchung */
const HOME_ICONS = ["#ff9f0a", "#30d158", "#0a84ff", "#ff375f", "#bf5af2", "#64d2ff", "#ffd60a", "#8e8e93", "#ff453a", "#5e5ce6", "#32ade6"];
export const AppStation = ({ t }: SP) => {
  const pick = usePick();
  const step = useStep(t, 5);
  const bar = useTransform(t, [0, 0.2], [0, 1]);
  const review = useTransform(t, [0.2, 0.36], [0, 1]);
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
    <div className="grid w-[min(1180px,94vw)] items-center gap-4 lg:grid-cols-[1fr_auto] lg:gap-10">
      <div className="order-2 rounded-[28px] border-2 border-[#2bb3bf]/40 bg-[#101c23] p-5 shadow-[0_0_80px_-20px_rgba(43,179,191,0.45)] sm:p-8 lg:order-1">
        <Kicker tone="mint">{pick({ de: "App-Entwicklung", en: "App development", tr: "Uygulama geliştirme" })}</Kicker>
        <H className="text-white">{pick({ de: "So kommt Ihre App in den App Store", en: "How your app gets into the App Store", tr: "Uygulamanız App Store'a böyle girer" })}</H>
        <ol className="mt-6 space-y-2.5 sm:space-y-3">
          {labels.map((l, i) => (
            <li key={l.de} className={`flex items-center gap-3 transition-all duration-300 ${i === step ? "text-white" : i < step ? "text-[#bff3f6]" : "text-[#7d97a3]"}`}>
              <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${i < step ? "bg-[#30d158] text-white" : i === step ? "bg-[#2bb3bf] text-[#0b141a]" : "bg-white/15 text-white"}`}>
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className={`font-semibold ${i === step ? "text-xl sm:text-2xl" : "text-base sm:text-lg"}`}>{pick(l)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-sm font-medium text-[#bff3f6]">{pick({ de: "Auf Wunsch auch für Android.", en: "Android too, on request.", tr: "İsterseniz Android için de." })}</p>
      </div>
      <div className="order-1 flex h-[275px] justify-center sm:h-[330px] lg:order-2 lg:h-auto">
      <div className="origin-top scale-[0.53] sm:scale-[0.64] lg:scale-100" style={{ perspective: 1200 }}>
        <Phone3D width={250} rotateY={rotY} rotateX={6}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div data-wc key={Math.min(step, 3)} initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="absolute inset-0">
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
                    <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10"><motion.div data-wc className="h-full w-full origin-left bg-[#2bb3bf]" style={{ scaleX: bar }} /></div>
                  </div>
                </div>
              )}
              {step === 1 && (
                <div className="flex h-full flex-col items-center justify-center bg-white px-6 text-center">
                  <ShieldCheck className="mb-3 h-10 w-10 text-[#ff9f0a]" />
                  <AppIcon size={70} />
                  <div className="mt-3 font-bold">{pick({ de: "App-Prüfung", en: "App review", tr: "Uygulama incelemesi" })}</div>
                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#0b1f2a]/10"><motion.div data-wc className="h-full w-full origin-left bg-[#0a84ff]" style={{ scaleX: review }} /></div>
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
                    <motion.span data-wc className="flex items-center justify-center" style={{ y: landY, scale: landScale }}>
                      <AppIcon size={44} />
                    </motion.span>
                  </div>
                  <AnimatePresence>
                    {step === 4 && (
                      <motion.div data-wc initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-x-2.5 top-8 flex items-center gap-2 rounded-2xl bg-white/95 p-2 shadow-lg">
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
  const live = useLive();
  const pick = usePick();
  const query = pick({ de: "kfz werkstatt dortmund", en: "car repair dortmund", tr: "oto tamirci dortmund" });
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
      <h2 className="mt-3 text-balance text-4xl font-bold leading-[1.02] tracking-tight text-[#0b1f2a] sm:text-6xl lg:text-7xl">
        {pick({ de: "Gefunden werden, wenn Kunden suchen", en: "Get found when customers search", tr: "Müşteriler aradığında bulunun" })}
      </h2>
      <div className="mx-auto mt-7 flex max-w-2xl items-center gap-3 rounded-full border border-[#0b1f2a]/10 bg-white px-4 py-3 text-left text-base shadow-[0_20px_60px_-25px_rgba(11,31,42,0.45)] sm:px-7 sm:py-4 sm:text-2xl">
        {/* Google-Schriftzug in den bekannten Farben, damit man sofort sieht: das ist die Google-Suche */}
        <span aria-label="Google" className="shrink-0 text-xl font-bold tracking-tight sm:text-3xl" style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>
          <span className="text-[#4285F4]">G</span><span className="text-[#EA4335]">o</span><span className="text-[#FBBC05]">o</span><span className="text-[#4285F4]">g</span><span className="text-[#34A853]">l</span><span className="text-[#EA4335]">e</span>
        </span>
        <span aria-hidden className="h-7 w-px shrink-0 bg-[#0b1f2a]/15" />
        <span className="text-[#0b1f2a]">{query.slice(0, typed)}</span>
        <span className="ps-a-blink -ml-2 h-7 w-0.5 bg-[#0f7c86]" style={{ animationPlayState: live ? "running" : "paused" }} />
        <Search className="ml-auto h-6 w-6 shrink-0 text-[#4285F4]" />
      </div>
      <div className="mx-auto mt-4 max-w-2xl rounded-3xl bg-white p-3 text-left shadow-[0_50px_80px_-30px_rgba(10,82,97,0.45)] [transform:perspective(1000px)_rotateX(16deg)]">
        {/* Ihr Betrieb rutscht nach oben: nur per Verschiebung (transform), damit beim Scrollen nichts neu vermessen werden muss */}
        <div className="relative">
          {rows.map((r) => (
            <div key={r} className="flex h-16 items-center gap-3 px-4">
              <span className="w-8 text-center text-sm text-[#3d5560]/60">{r}</span>
              <span className="h-2.5 rounded-full bg-[#0b1f2a]/10" style={{ width: `${40 + ((r * 37) % 45)}%` }} />
            </div>
          ))}
          <motion.div data-wc
            className="absolute inset-x-0 top-0 flex h-16 items-center gap-3 rounded-2xl border-2 border-[#0f7c86] bg-white px-4 shadow-lg"
            animate={{ y: (Math.min(rank, 5) - 1) * 64 }}
            initial={false}
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
          >
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${rank === 1 ? "bg-[#0f7c86] text-white" : "bg-[#0f7c86]/10 text-[#0f7c86]"}`}>{rank}</span>
            <span className="min-w-0">
              <span className="block font-semibold leading-tight text-[#1a0dab]">{pick({ de: "Ihr Betrieb – in Dortmund", en: "Your business – in Dortmund", tr: "İşletmeniz – Dortmund'da" })}</span>
              <span className="text-xs text-[#3d5560]">ihr-betrieb.de</span>
            </span>
            {rank === 1 && <span className="ml-auto flex shrink-0 items-center gap-1 text-xs font-semibold text-[#3d5560]"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {pick({ de: "Beispiel", en: "Example", tr: "Örnek" })}</span>}
          </motion.div>
        </div>
      </div>
      <p className="mt-4 text-sm font-semibold text-[#1f3440]">{pick({ de: "Ohne leere Ranking-Versprechen.", en: "No empty ranking promises.", tr: "Boş sıralama vaatleri yok." })}</p>
    </div>
  );
};

/* 5 Projekte: SkyJoin auf Laptop und Handy, schräg im Raum */
export const ProjectStation = () => {
  const live = useLive();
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
        <motion.a data-wc
          href={url}
          target="_blank"
          rel="noopener"
          aria-label="SkyJoin App"
          style={{ animationPlayState: live ? "running" : "paused" }}
          className="ps-a-float absolute right-[2%] top-0 z-10 block w-[36%] max-w-[230px] sm:right-[6%] sm:top-[10%] sm:w-[22%]"
        >
          <div className="relative rotate-[-8deg] rounded-[22%/11%] bg-[#111] p-[3.5%] shadow-[0_50px_90px_-30px_rgba(11,31,42,0.7)]">
            <span aria-hidden className="absolute left-1/2 top-[3.2%] z-10 h-[2.6%] w-[30%] -translate-x-1/2 rounded-full bg-[#111]" />
            <img src="/media/portfolio/skyjoin-mobil.jpg" alt="SkyJoin App" decoding="async" className="aspect-[390/824] w-full rounded-[19%/9%] bg-white object-cover object-top pt-[9%]" />
          </div>
        </motion.a>
        <span className="absolute bottom-[4%] right-[4%] hidden rotate-[4deg] items-center gap-2 rounded-full bg-[#0f7c86] px-4 py-2 text-sm font-semibold text-white shadow-xl sm:inline-flex">
          {pick({ de: "Im App Store", en: "On the App Store", tr: "App Store'da" })}
        </span>
      </div>
      <div className="mt-6 grid items-start gap-5 sm:grid-cols-[1.1fr_1fr]">
        <h2 className="text-balance text-3xl font-bold leading-[0.98] text-[#0b1f2a] sm:text-6xl">
          {pick({ de: "Programmiert, nicht zusammengeklickt", en: "Coded, not clicked together", tr: "Kodlandı, tıklanarak yapılmadı" })}
        </h2>
        <div className="border-l-4 border-[#0f7c86] pl-4">
          <a href={url} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold text-[#0b1f2a] underline decoration-[#0f7c86] decoration-2 underline-offset-4 hover:text-[#0f7c86]">
            SkyJoin <ArrowUpRight className="h-4 w-4" />
          </a>
          <p className="text-sm text-[#1f3440] sm:text-base">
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
// kleine WebP-Fassung des Logos (erzeugt mit tools/logo-thumbs.py) – lädt viel schneller als das Original
const smallLogo = (src: string) => `/media/logos-klein/${src.split("/").pop()!.replace(/\.[a-z]+$/i, "")}.webp`;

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
            <div key={r} dir="ltr" className="flex overflow-hidden">
              {[0, 1].map((copy) => (
                <div
                  key={copy}
                  aria-hidden={copy === 1}
                  className={`flex shrink-0 gap-3 pr-3 ${r % 2 ? "animate-[marquee-rev_38s_linear_infinite]" : "animate-[marquee_44s_linear_infinite]"} motion-reduce:animate-none`}
                >
                  {row.map((l) => (
                    <div key={l.src} className="flex h-20 w-32 shrink-0 items-center justify-center rounded-2xl p-2 shadow-[0_12px_30px_-18px_rgba(11,31,42,0.5)] sm:h-24 sm:w-40" style={{ backgroundColor: "#ffffff" }}>
                      <img src={smallLogo(l.src)} alt={copy ? "" : l.alt} decoding="async" className="max-h-full max-w-full object-contain" />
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
    <div className="grid w-[min(1060px,92vw)] items-center gap-10 sm:grid-cols-[0.7fr_1.3fr] sm:gap-10">
      <div className="relative mx-auto w-32 -rotate-[5deg] bg-white p-2.5 pb-10 shadow-[0_40px_80px_-30px_rgba(10,82,97,0.55)] sm:w-full sm:p-3 sm:pb-12">
        <span aria-hidden className="absolute -top-3 left-1/2 h-7 w-24 -translate-x-1/2 rotate-[3deg] bg-[#bfe6ea]/80" />
        <img src="/media/vibe.filesafe.space/1778931020193405557/attachments/6c0b29ab-e370-4b58-8219-100f9213eee1.webp" alt="Pankaj Mondjal" decoding="async" className="aspect-square w-full object-cover object-top" />
        <span className="absolute bottom-2.5 left-0 right-0 text-center text-sm font-semibold text-[#283442] sm:bottom-3">Pankaj, Dortmund</span>
        <span className="absolute -bottom-8 left-1/2 w-max -translate-x-1/2 rotate-[4deg] rounded-xl bg-gradient-to-br from-[#2bb3bf] to-[#0a5261] px-3 py-1.5 text-xs font-bold text-white shadow-lg sm:-right-8 sm:bottom-20 sm:left-auto sm:translate-x-0 sm:rotate-[8deg] sm:px-3 sm:py-2 sm:text-sm">B.A. Marketing Management</span>
      </div>
      <div className="relative overflow-hidden rounded-[28px] bg-white p-5 shadow-[0_30px_70px_-35px_rgba(10,82,97,0.55)] sm:p-8">
        <p className="relative inline-flex items-center rounded-full bg-[#0f7c86] px-3 py-1 text-sm font-semibold text-white">{pick({ de: "Ihr Wachstums-Partner", en: "Your growth partner", tr: "Büyüme ortağınız" })}</p>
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

/* 7 Zusagen: vier große, kräftige Dinge – Schild, Stempel, Uhr, Ausweis */
export const PromiseStation = () => {
  const live = useLive();
  const pick = usePick();
  const cap = "mt-2 text-center text-sm font-semibold text-[#0b1f2a] sm:mt-4 sm:text-lg";
  return (
    <div className="w-[min(1240px,94vw)]">
      <div className="mb-6 text-center sm:mb-14">
        <Kicker>{pick({ de: "Darauf können Sie sich verlassen", en: "What you can count on", tr: "Güvenebileceğiniz şeyler" })}</Kicker>
        <H>{pick({ de: "Persönlich, schnell und aus einer Hand", en: "Personal, fast and from one source", tr: "Kişisel, hızlı ve tek elden" })}</H>
      </div>
      <div className="grid grid-cols-2 items-start justify-items-center gap-x-4 gap-y-5 sm:gap-y-10 lg:grid-cols-4 lg:gap-8">
        {/* Hängeschild */}
        <div className="flex flex-col items-center">
          <motion.div data-wc style={{ animationPlayState: live ? "running" : "paused" }} className="ps-a-swing-l relative mt-6 origin-top sm:mt-8">
            <span aria-hidden className="absolute -top-8 left-1/4 h-8 w-1 rounded bg-[#0b1f2a]" />
            <span aria-hidden className="absolute -top-8 right-1/4 h-8 w-1 rounded bg-[#0b1f2a]" />
            <div className="flex h-24 w-36 flex-col justify-center rounded-2xl bg-[#0b1f2a] px-4 sm:h-40 sm:w-52 sm:px-5 text-white shadow-[0_30px_60px_-25px_rgba(11,31,42,0.8)]">
              <div className="text-xl font-bold leading-tight sm:text-3xl">{pick({ de: "Aus einer Hand", en: "One source", tr: "Tek elden" })}</div>
              <div className="mt-2 h-1 w-10 rounded bg-[#2bb3bf]" />
            </div>
          </motion.div>
          <p className={cap}>{pick({ de: "Website, App und Software", en: "Website, app and software", tr: "Web sitesi, uygulama ve yazılım" })}</p>
        </div>
        {/* Stempel */}
        <div className="flex flex-col items-center">
          <motion.div data-wc style={{ animationPlayState: live ? "running" : "paused" }} className="ps-a-stamp flex h-28 w-28 rotate-[-8deg] items-center justify-center rounded-full bg-[#0f7c86] shadow-[0_30px_60px_-25px_rgba(15,124,134,0.9)] sm:h-48 sm:w-48">
            <div className="flex h-[86%] w-[86%] flex-col items-center justify-center rounded-full border-[3px] border-dashed border-white/80 text-center text-white">
              <div className="text-[11px] font-bold sm:text-sm">{pick({ de: "Persönlich aus", en: "Personally from", tr: "Kişisel olarak" })}</div>
              <div className="text-xl font-bold sm:text-3xl">Dortmund</div>
            </div>
          </motion.div>
          <p className={cap}>{pick({ de: "für ganz Deutschland", en: "for all of Germany", tr: "tüm Almanya için" })}</p>
        </div>
        {/* Uhr */}
        <div className="flex flex-col items-center">
          <div className="relative h-28 w-28 rounded-full border-[6px] sm:border-[8px] border-[#0f7c86] bg-white shadow-[0_30px_60px_-25px_rgba(11,31,42,0.6)] sm:h-48 sm:w-48">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className="absolute left-1/2 top-1/2 h-full w-1" style={{ transform: `translate(-50%,-50%) rotate(${i * 30}deg)` }}>
                <span className={`mx-auto block w-1 rounded bg-[#0b1f2a] ${i % 3 === 0 ? "h-3.5" : "h-2"}`} />
              </span>
            ))}
            <span data-wc className="ps-a-hand absolute bottom-1/2 left-1/2 h-[36%] w-1.5 origin-bottom rounded bg-[#0b1f2a]" style={{ animationPlayState: live ? "running" : "paused" }} />
            <span className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0f7c86]" />
            <span className="absolute left-1/2 top-[62%] -translate-x-1/2 text-lg font-bold text-[#0f7c86] sm:text-3xl">24 h</span>
          </div>
          <p className={cap}>{pick({ de: "Antwort an Werktagen", en: "reply on working days", tr: "iş günlerinde yanıt" })}</p>
        </div>
        {/* Ausweis */}
        <div className="flex flex-col items-center">
          <motion.div data-wc style={{ animationPlayState: live ? "running" : "paused" }} className="ps-a-swing-r relative mt-6 origin-top sm:mt-8">
            <span aria-hidden className="absolute -top-8 left-1/2 h-8 w-2 -translate-x-1/2 rounded bg-[#0f7c86]" />
            <div className="w-28 overflow-hidden rounded-2xl bg-white text-center shadow-[0_30px_60px_-25px_rgba(11,31,42,0.6)] ring-2 ring-[#0b1f2a] sm:w-44">
              <div className="bg-[#0f7c86] py-2 text-sm font-bold text-white">PS</div>
              <div className="py-2 text-5xl font-bold text-[#0b1f2a] sm:py-3 sm:text-7xl">1</div>
            </div>
          </motion.div>
          <p className={cap}>{pick({ de: "fester Ansprechpartner", en: "fixed contact person", tr: "sabit muhatap" })}</p>
        </div>
      </div>
    </div>
  );
};

/* 8 Kontakt: Ziel der Reise, auf Petrol – links die Aufforderung, rechts eine Visitenkarte */
export const ContactStation = () => {
  const live = useLive();
  const pick = usePick();
  const { openForm } = useContactForm();
  return (
    <div className="grid w-[min(1180px,94vw)] items-center gap-5 sm:gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12">
      <div className="text-center lg:text-left">
        <p className="inline-flex items-center rounded-full bg-white px-3 py-1 text-sm font-bold text-[#0a5261]">{pick({ de: "Ihr nächster Schritt", en: "Your next step", tr: "Bir sonraki adımınız" })}</p>
        <h2 className="mt-3 text-balance text-[2.1rem] font-bold leading-[1] tracking-tight text-white sm:mt-4 sm:text-7xl">
          {pick({ de: "Lassen Sie uns Ihr Projekt starten", en: "Let's start your project", tr: "Projenizi başlatalım" })}
        </h2>
        <div className="mt-5 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:justify-center sm:gap-3 lg:justify-start">
          <button type="button" data-cursor={pick({ de: "Los geht's", en: "Let's go", tr: "Başlayalım" })} onClick={() => openForm("contact", "Welt – Kontakt")} className="h-12 rounded-xl bg-white px-8 text-lg font-bold sm:h-14 text-[#0b1f2a] shadow-[0_20px_40px_-20px_rgba(0,0,0,0.5)] transition-colors hover:bg-[#bff3f6]">
            {pick({ de: "Angebot anfragen", en: "Request a quote", tr: "Teklif iste" })}
          </button>
          <a href={WHATSAPP_URL} target="_blank" rel="noopener" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#25d366] px-6 text-lg font-bold sm:h-14 text-white">
            <MessageCircle className="h-5 w-5" /> WhatsApp
          </a>
        </div>
        <p className="mt-4 text-base sm:mt-5">
          <Link to="/termin" className="font-semibold text-white underline decoration-white/60 underline-offset-4 hover:decoration-white">{pick({ de: "Oder direkt einen Termin buchen", en: "Or book an appointment directly", tr: "Ya da doğrudan randevu alın" })}</Link>
        </p>
      </div>
      {/* Visitenkarte */}
      <motion.div data-wc
        style={{ animationPlayState: live ? "running" : "paused" }}
        className="ps-a-card mx-auto w-full max-w-md rounded-[24px] bg-white p-4 text-left sm:rounded-[28px] sm:p-7 text-[#0b1f2a] shadow-[0_50px_90px_-40px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-center gap-4">
          <img src="/media/vibe.filesafe.space/1778931020193405557/attachments/6c0b29ab-e370-4b58-8219-100f9213eee1.webp" alt="Pankaj Mondjal" loading="lazy" decoding="async" className="h-16 w-16 rounded-full object-cover object-top ring-4 ring-[#2bb3bf]" />
          <div>
            <div className="text-xl font-bold">Pankaj Mondjal</div>
            <div className="text-sm font-medium text-[#1f3440]">{pick({ de: "Ihr Ansprechpartner", en: "Your contact person", tr: "Muhatabınız" })}</div>
          </div>
          <img src={BRAND.mark} alt="" aria-hidden className="ml-auto h-9 w-auto" />
        </div>
        <div className="mt-3 space-y-2 border-t-2 border-[#0b1f2a]/10 pt-3 text-sm font-semibold sm:pt-5 sm:text-base">
          <a href={`tel:${PHONE}`} className="flex items-center gap-3 hover:text-[#0f7c86]"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0f7c86] text-white"><Phone className="h-4 w-4" /></span><span dir="ltr">{PHONE_LABEL}</span></a>
          <a href={`mailto:${EMAIL}`} className="flex items-center gap-3 break-all hover:text-[#0f7c86]"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0f7c86] text-white"><Mail className="h-4 w-4" /></span><span dir="ltr">{EMAIL}</span></a>
          <div className="hidden items-center gap-3 sm:flex"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0f7c86] text-white"><MapPin className="h-4 w-4" /></span>Dortmund</div>
        </div>
        <SocialRow className="mt-5 hidden sm:flex" />
      </motion.div>
    </div>
  );
};
