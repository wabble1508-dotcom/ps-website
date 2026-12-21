import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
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
import { HeroScene3D, AppIcon } from "@/components/three/HeroScene3D";
import { Phone3D } from "@/components/three/Phone3D";
import { AppScene, FlowScene, SearchScene } from "@/components/ServiceScenes";
import { PHONE, WHATSAPP_URL } from "@/components/ContactSection";

// Inhalte der Stationen in der 3D-Welt. Jede Station bekommt ihren lokalen Fortschritt t (0…1),
// solange die Kamera bei ihr ist – damit laufen Abläufe in der Station mit dem Scrollen.
type L = { de: string; en: string; tr: string };
export const usePick = () => {
  const { language } = useLanguage();
  return (t: L) => (language === "en" ? t.en : language === "tr" ? t.tr : t.de);
};
type SP = { t: MotionValue<number> };

const Panel = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-[28px] border border-white/80 bg-white/85 p-5 shadow-[0_50px_120px_-50px_rgba(11,31,42,0.55)] backdrop-blur-xl sm:p-8 ${className}`}>{children}</div>
);

const Kicker = ({ children, tone = "teal" }: { children: ReactNode; tone?: "teal" | "red" }) => (
  <p className={`text-sm font-semibold ${tone === "red" ? "text-[#c0392b]" : "text-[#0f7c86]"}`}>{children}</p>
);

const H = ({ children }: { children: ReactNode }) => (
  <h2 className="mt-2 text-balance text-3xl font-semibold leading-[1.06] text-[#0b1f2a] sm:text-4xl lg:text-5xl">{children}</h2>
);

const useStep = (t: MotionValue<number>, steps: number) => {
  const [s, setS] = useState(0);
  useMotionValueEvent(t, "change", (v) => setS(Math.min(steps - 1, Math.floor(v * steps * 0.999))));
  return s;
};

/* 0 Start */
export const StartStation = ({ title, subtitle }: { title: string; subtitle: string }) => {
  const pick = usePick();
  const { openForm } = useContactForm();
  return (
    <div className="grid w-[min(1180px,92vw)] items-center gap-4 lg:grid-cols-[1fr_1fr]">
      <div>
        <Kicker>{pick({ de: "Webdesign und App-Entwicklung in Dortmund", en: "Web design and app development in Dortmund", tr: "Dortmund'da web tasarım ve uygulama geliştirme" })}</Kicker>
        <h1 className="mt-3 text-balance text-4xl font-semibold leading-[1.04] text-[#0b1f2a] sm:text-5xl lg:text-6xl">{title}</h1>
        <p className="mt-4 max-w-xl text-pretty text-[#3d5560] sm:text-lg">{subtitle}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={() => openForm("contact", "Welt – Start")} className="h-12 rounded-md bg-[#0b1f2a] px-7 font-semibold text-white transition-colors hover:bg-[#0f7c86]">
            {pick({ de: "Angebot anfragen", en: "Request a quote", tr: "Teklif iste" })}
          </button>
          <Link to="/termin" className="inline-flex h-12 items-center justify-center gap-2 rounded-md border border-[#0b1f2a]/20 bg-white/70 px-6 font-semibold text-[#0b1f2a] hover:border-[#0f7c86] hover:text-[#0f7c86]">
            <CalendarCheck className="h-4 w-4" /> {pick({ de: "Termin buchen", en: "Book an appointment", tr: "Randevu al" })}
          </Link>
        </div>
        <p className="mt-6 text-sm text-[#3d5560]">{pick({ de: "Scrollen Sie – wir nehmen Sie mit auf die Reise.", en: "Scroll – we'll take you on the journey.", tr: "Kaydırın – sizi yolculuğa çıkarıyoruz." })}</p>
      </div>
      <div className="relative hidden h-[30rem] lg:block">
        <HeroScene3D scrollFx={false} />
      </div>
    </div>
  );
};

/* 1 Problem */
const CHAOS = [
  { k: "missed", x: -8, y: 4, r: -8 },
  { k: "note", x: 58, y: -6, r: 7 },
  { k: "noSite", x: 2, y: 58, r: 5 },
  { k: "notFound", x: 54, y: 52, r: -6 },
  { k: "excel", x: 26, y: 28, r: 3 },
];
export const ProblemStation = ({ t }: SP) => {
  const pick = usePick();
  const calm = useTransform(t, [0.55, 1], [1, 0]);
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
  return (
    <div className="grid w-[min(1100px,92vw)] items-center gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <Panel>
        <Kicker tone="red">{pick({ de: "Kennen Sie das?", en: "Sound familiar?", tr: "Tanıdık geliyor mu?" })}</Kicker>
        <H>{pick({ de: "Anrufe gehen verloren, Kunden finden Sie nicht", en: "Calls get lost, customers can't find you", tr: "Aramalar kayboluyor, müşteriler sizi bulamıyor" })}</H>
        <p className="mt-4 text-[#3d5560] sm:text-lg">
          {pick({
            de: "Termine auf Zetteln, Listen in alten Dateien, keine Website – und bei Google steht die Konkurrenz oben.",
            en: "Appointments on paper, lists in old files, no website – and competitors rank first on Google.",
            tr: "Kâğıtta randevular, eski dosyalarda listeler, web sitesi yok – ve Google'da rakipler üstte.",
          })}
        </p>
      </Panel>
      <motion.div className="relative h-64 sm:h-80" style={{ opacity: calm }}>
        {CHAOS.map((c, i) => (
          <motion.div
            key={c.k}
            className="absolute"
            style={{ left: `${c.x}%`, top: `${c.y}%` }}
            animate={{ rotate: [c.r, c.r + 3, c.r - 3, c.r], y: [0, -4, 3, 0] }}
            transition={{ duration: 0.6 + i * 0.13, repeat: Infinity }}
          >
            {items[c.k]}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

/* 2 Lösung / Leistungen */
export const SolutionStation = () => {
  const pick = usePick();
  const cards = [
    { scene: <SearchScene />, title: { de: "Websites & SEO", en: "Websites & SEO", tr: "Web siteleri ve SEO" }, price: { de: "ab 49 € / Monat", en: "from €49 / month", tr: "aylık 49 €'dan" }, to: "/webseiten" },
    { scene: <AppScene />, title: { de: "App-Entwicklung", en: "App development", tr: "Uygulama geliştirme" }, price: { de: "ab 4.900 €", en: "from €4,900", tr: "4.900 €'dan" }, to: "/app-entwicklung" },
    { scene: <FlowScene />, title: { de: "Software & Automatisierung", en: "Software & automation", tr: "Yazılım ve otomasyon" }, price: { de: "nach Angebot", en: "on quote", tr: "teklife göre" }, to: "/software-entwicklung" },
  ];
  return (
    <div className="w-[min(1180px,92vw)]">
      <div className="mb-5 text-center">
        <Kicker>{pick({ de: "Die Lösung", en: "The solution", tr: "Çözüm" })}</Kicker>
        <H>{pick({ de: "Website, App und Software – aus einer Hand", en: "Website, app and software – from one source", tr: "Web sitesi, uygulama ve yazılım – tek elden" })}</H>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {cards.map((c, i) => (
          <Link key={c.to} to={c.to} className={`group rounded-3xl border border-white/80 bg-white/90 p-4 shadow-[0_40px_90px_-45px_rgba(11,31,42,0.55)] transition-transform hover:-translate-y-1 sm:p-5 ${i > 0 ? "hidden sm:block" : ""}`}>
            <div className="flex h-40 items-center justify-center">{c.scene}</div>
            <div className="mt-3 flex items-center justify-between">
              <h3 className="text-xl font-semibold text-[#0b1f2a]">{pick(c.title)}</h3>
              <ArrowUpRight className="h-5 w-5 text-[#3d5560] group-hover:text-[#0f7c86]" />
            </div>
            <p className="mt-1 text-sm font-semibold text-[#0f7c86]">{pick(c.price)}</p>
          </Link>
        ))}
      </div>
    </div>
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
      <Panel className="order-2 lg:order-1">
        <Kicker>{pick({ de: "App-Entwicklung", en: "App development", tr: "Uygulama geliştirme" })}</Kicker>
        <H>{pick({ de: "So kommt Ihre App in den App Store", en: "How your app gets into the App Store", tr: "Uygulamanız App Store'a böyle girer" })}</H>
        <ol className="mt-5 space-y-2">
          {labels.map((l, i) => (
            <li key={l.de} className={`flex items-center gap-3 transition-all duration-300 ${i === step ? "text-[#0b1f2a]" : i < step ? "text-[#3d5560]" : "text-[#3d5560]/40"}`}>
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${i < step ? "bg-[#30d158] text-white" : i === step ? "bg-[#0b1f2a] text-white" : "bg-[#0b1f2a]/10"}`}>
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </span>
              <span className={`font-semibold ${i === step ? "text-lg" : "text-sm"}`}>{pick(l)}</span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs text-[#3d5560]">{pick({ de: "Auf Wunsch auch für Android.", en: "Android too, on request.", tr: "İsterseniz Android için de." })}</p>
      </Panel>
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

/* 4 Google */
export const GoogleStation = ({ t }: SP) => {
  const pick = usePick();
  const [rank, setRank] = useState(8);
  useMotionValueEvent(t, "change", (v) => setRank(Math.max(1, 8 - Math.floor(v * 9))));
  const rows = Array.from({ length: 6 }, (_, i) => i + 1);
  return (
    <div className="grid w-[min(1100px,92vw)] items-center gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <Panel>
        <Kicker>{pick({ de: "Google & KI-Suche", en: "Google & AI search", tr: "Google ve AI arama" })}</Kicker>
        <H>{pick({ de: "Gefunden werden, wenn Kunden suchen", en: "Get found when customers search", tr: "Müşteriler aradığında bulunun" })}</H>
        <p className="mt-4 hidden text-[#3d5560] sm:block sm:text-lg">
          {pick({
            de: "Saubere Technik, klare Inhalte und ein gepflegtes Google-Profil – damit Ihr Betrieb nach oben kommt. Ohne leere Ranking-Versprechen.",
            en: "Clean tech, clear content and a well-kept Google profile – so your business moves up. No empty ranking promises.",
            tr: "Temiz teknik, net içerik ve bakımlı Google profili – işletmeniz yükselsin diye. Boş sıralama vaatleri yok.",
          })}
        </p>
      </Panel>
      <div className="rounded-3xl border border-white/80 bg-white p-4 shadow-[0_50px_110px_-50px_rgba(11,31,42,0.6)] sm:p-6">
        <div className="flex items-center gap-2 rounded-full border border-[#0b1f2a]/15 px-4 py-2 text-sm text-[#3d5560]">
          <Search className="h-4 w-4" /> {pick({ de: "webdesign dortmund", en: "web design dortmund", tr: "web tasarım dortmund" })}
        </div>
        <div className="mt-3 space-y-1.5">
          {rows.map((r) =>
            r === Math.min(rank, 6) ? (
              <motion.div layout key="you" transition={{ type: "spring", stiffness: 260, damping: 26 }} className="flex items-center gap-3 rounded-xl bg-[#0f7c86]/10 px-3 py-2.5">
                <span className="w-5 text-sm font-bold text-[#0f7c86]">{rank}</span>
                <span className="font-semibold text-[#1a0dab]">{pick({ de: "Ihr Betrieb – in Dortmund", en: "Your business – in Dortmund", tr: "İşletmeniz – Dortmund'da" })}</span>
                {rank === 1 && (
                  <span className="ml-auto flex items-center gap-1 text-xs font-semibold"><Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> {pick({ de: "Beispiel", en: "Example", tr: "Örnek" })}</span>
                )}
              </motion.div>
            ) : (
              <motion.div layout key={`r${r}`} className="flex items-center gap-3 px-3 py-2.5">
                <span className="w-5 text-sm text-[#3d5560]">{r < Math.min(rank, 6) ? r : r}</span>
                <span className="h-2.5 flex-1 rounded-full bg-[#0b1f2a]/10" />
              </motion.div>
            ),
          )}
        </div>
      </div>
    </div>
  );
};

/* 5 Projekte */
export const ProjectStation = () => {
  const pick = usePick();
  return (
    <div className="grid w-[min(1100px,92vw)] items-center gap-6 lg:grid-cols-[1.2fr_0.8fr]">
      <a href="https://matou-kfz-express.de/" target="_blank" rel="noopener" data-cursor={pick({ de: "Live öffnen", en: "Open live", tr: "Canlı aç" })} className="block">
        <div className="rounded-t-2xl bg-[#1b2328] p-2.5 shadow-[0_50px_100px_-40px_rgba(11,31,42,0.7)]">
          <img src="/media/portfolio/matou.jpg" alt="Matou Kfz Schilder Express" loading="lazy" decoding="async" className="aspect-[16/10] w-full rounded object-cover object-top" />
        </div>
        <div className="h-4 rounded-b-[22px] bg-gradient-to-b from-[#dfe6ea] to-[#aeb9bf]" />
      </a>
      <Panel>
        <Kicker>{pick({ de: "Projekte", en: "Projects", tr: "Projeler" })}</Kicker>
        <H>{pick({ de: "Programmiert, nicht zusammengeklickt", en: "Coded, not clicked together", tr: "Kodlandı, tıklanarak yapılmadı" })}</H>
        <p className="mt-4 text-[#3d5560]">
          Matou Kfz Schilder Express – {pick({ de: "Online-Shop und Zulassungsplattform mit Konfigurator.", en: "online shop and registration platform with configurator.", tr: "yapılandırıcılı online mağaza ve tescil platformu." })}
        </p>
        <a href="https://matou-kfz-express.de/" target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-1 font-semibold text-[#0f7c86] hover:underline">
          {pick({ de: "Website ansehen", en: "Visit website", tr: "Siteyi ziyaret et" })} <ArrowUpRight className="h-4 w-4" />
        </a>
      </Panel>
    </div>
  );
};

/* 6 Über mich */
export const AboutStation = () => {
  const pick = usePick();
  return (
    <div className="grid w-[min(1000px,92vw)] items-center gap-6 sm:grid-cols-[0.8fr_1.2fr]">
      <div className="mx-auto w-44 overflow-hidden rounded-[28px] shadow-[0_50px_100px_-40px_rgba(11,31,42,0.7)] sm:w-full">
        <img src="/media/vibe.filesafe.space/1778931020193405557/attachments/6c0b29ab-e370-4b58-8219-100f9213eee1.webp" alt="Pankaj Mondjal" loading="lazy" decoding="async" className="aspect-[4/5] w-full object-cover" />
      </div>
      <Panel>
        <Kicker>{pick({ de: "Ihr Ansprechpartner", en: "Your contact", tr: "Muhatabınız" })}</Kicker>
        <H>{pick({ de: "Hallo, ich bin Pankaj Mondjal", en: "Hi, I'm Pankaj Mondjal", tr: "Merhaba, ben Pankaj Mondjal" })}</H>
        <p className="mt-4 text-[#3d5560] sm:text-lg">
          {pick({
            de: "Mit meinem Team entwickle ich Websites, Apps und Software für Betriebe und den Mittelstand – von der Idee bis zum Livegang, mit einem festen Ansprechpartner.",
            en: "With my team I build websites, apps and software for local businesses and SMEs – from idea to launch, with one fixed contact person.",
            tr: "Ekibimle işletmeler ve KOBİ'ler için web siteleri, uygulamalar ve yazılımlar geliştiriyorum – fikirden yayına, tek bir muhatapla.",
          })}
        </p>
      </Panel>
    </div>
  );
};

/* 7 Zusagen */
export const PromiseStation = () => {
  const pick = usePick();
  const facts = [
    { v: "49 €", l: { de: "im Monat für Ihre Website", en: "a month for your website", tr: "web siteniz için aylık" } },
    { v: "0 €", l: { de: "Einrichtung im Start-Paket", en: "setup in the Start package", tr: "Start paketinde kurulum" } },
    { v: "24 h", l: { de: "Antwort an Werktagen", en: "reply on working days", tr: "iş günlerinde yanıt" } },
    { v: "1", l: { de: "fester Ansprechpartner", en: "fixed contact person", tr: "sabit muhatap" } },
  ];
  return (
    <div className="w-[min(1100px,92vw)]">
      <div className="mb-5 text-center">
        <Kicker>{pick({ de: "Darauf können Sie sich verlassen", en: "What you can count on", tr: "Güvenebileceğiniz şeyler" })}</Kicker>
        <H>{pick({ de: "Klare Preise, schnelle Antworten", en: "Clear prices, quick answers", tr: "Net fiyatlar, hızlı yanıtlar" })}</H>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {facts.map((f, i) => (
          <motion.div
            key={f.v}
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 4 + i * 0.6, repeat: Infinity, ease: "easeInOut" }}
            className="rounded-3xl border border-white/80 bg-white/90 p-5 shadow-[0_40px_90px_-45px_rgba(11,31,42,0.55)]"
          >
            <div className="text-4xl font-semibold text-[#0b1f2a] sm:text-6xl">{f.v}</div>
            <div className="mt-2 text-sm text-[#3d5560]">{pick(f.l)}</div>
          </motion.div>
        ))}
      </div>
      <p className="mt-3 text-center text-xs text-[#3d5560]">{pick({ de: "Monatlich kündbar.", en: "Cancellable monthly.", tr: "Aylık iptal edilebilir." })}</p>
    </div>
  );
};

/* 8 Kontakt */
export const ContactStation = () => {
  const pick = usePick();
  const { openForm } = useContactForm();
  return (
    <Panel className="w-[min(860px,92vw)] text-center">
      <Kicker>{pick({ de: "Ihr nächster Schritt", en: "Your next step", tr: "Bir sonraki adımınız" })}</Kicker>
      <h2 className="mt-2 text-balance text-4xl font-semibold leading-[1.04] text-[#0b1f2a] sm:text-6xl">
        {pick({ de: "Lassen Sie uns Ihr Projekt starten", en: "Let's start your project", tr: "Projenizi başlatalım" })}
      </h2>
      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <button type="button" data-cursor={pick({ de: "Los geht's", en: "Let's go", tr: "Başlayalım" })} onClick={() => openForm("contact", "Welt – Kontakt")} className="h-14 rounded-xl bg-[#0b1f2a] px-8 text-lg font-semibold text-white transition-colors hover:bg-[#0f7c86]">
          {pick({ de: "Angebot anfragen", en: "Request a quote", tr: "Teklif iste" })}
        </button>
        <a href={WHATSAPP_URL} target="_blank" rel="noopener" className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-[#25d366] px-6 font-semibold text-white">
          <MessageCircle className="h-5 w-5" /> WhatsApp
        </a>
        <a href={`tel:${PHONE}`} className="inline-flex h-14 items-center justify-center gap-2 rounded-xl border border-[#0b1f2a]/20 bg-white px-6 font-semibold text-[#0b1f2a]">
          <Phone className="h-5 w-5" /> {pick({ de: "Anrufen", en: "Call", tr: "Ara" })}
        </a>
      </div>
      <p className="mt-5 text-sm text-[#3d5560]">
        <Link to="/termin" className="font-semibold text-[#0f7c86] hover:underline">{pick({ de: "Oder direkt einen Termin buchen", en: "Or book an appointment directly", tr: "Ya da doğrudan randevu alın" })}</Link>
      </p>
    </Panel>
  );
};

