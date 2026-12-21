import { useEffect, useRef, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { Bell, CalendarCheck, Code2, Search, TrendingUp } from "lucide-react";
import { useLanguage } from "@/components/LanguageContext";
import { FloatCard, Phone3D } from "@/components/three/Phone3D";

// 3D-Arbeitsplatz im Kopfbereich: Handy mit App in der Mitte, darum Website, Google-Treffer,
// SEO-Kurve, App-Store und Code. Dreht sich mit der Maus, fliegt beim Wegscrollen auseinander.
type L = { de: string; en: string; tr: string };
const T = {
  brand: { de: "Ihr Betrieb", en: "Your business", tr: "İşletmeniz" },
  book: { de: "Termin buchen", en: "Book now", tr: "Randevu al" },
  today: { de: "Heute frei", en: "Free today", tr: "Bugün müsait" },
  query: { de: "webdesign dortmund", en: "web design dortmund", tr: "web tasarım dortmund" },
  top: { de: "Ganz oben gefunden", en: "Found at the top", tr: "En üstte bulundu" },
  seo: { de: "Sichtbarkeit", en: "Visibility", tr: "Görünürlük" },
  store: { de: "Im App Store", en: "On the App Store", tr: "App Store'da" },
  get: { de: "Laden", en: "Get", tr: "Al" },
  notif: { de: "Neue Anfrage", en: "New enquiry", tr: "Yeni talep" },
  notifSub: { de: "über Ihre Website", en: "via your website", tr: "web siteniz üzerinden" },
};

export const AppIcon = ({ size = 44 }: { size?: number }) => (
  <span
    className="flex shrink-0 items-center justify-center font-bold text-white shadow-md"
    style={{ width: size, height: size, borderRadius: size * 0.24, background: "linear-gradient(140deg,#2bb3bf,#0b5d66)" }}
  >
    {/* App-Symbol = Logo-Zeichen von PS Professional Solutions, weiß auf Petrol */}
    <img src="/media/brand/ps-mark.webp" alt="" aria-hidden decoding="async" className="w-[72%] [filter:brightness(0)_invert(1)]" />
  </span>
);

export const HeroScene3D = ({ scrollFx = true }: { scrollFx?: boolean }) => {
  const { language } = useLanguage();
  const pick = (t: L) => (language === "en" ? t.en : language === "tr" ? t.tr : t.de);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [12, -12]), { stiffness: 80, damping: 18 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-16, 16]), { stiffness: 80, damping: 18 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const spread = useTransform(scrollYProgress, [0, 1], [1, reduce || !scrollFx ? 1 : 2.4]);
  const sceneRotX = useTransform(scrollYProgress, [0, 1], [0, reduce || !scrollFx ? 0 : 35]);
  const fade = useTransform(scrollYProgress, [0.5, 1], [1, scrollFx ? 0 : 1]);
  const [bars, setBars] = useState(0);

  useEffect(() => {
    if (reduce) return;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const onMove = (e: PointerEvent) => {
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    let t = 0;
    const id = fine
      ? 0
      : window.setInterval(() => {
          t += 0.05;
          mx.set(Math.sin(t) * 0.6);
          my.set(Math.cos(t * 0.7) * 0.4);
        }, 50);
    if (fine) window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.clearInterval(id);
    };
  }, [reduce, mx, my]);

  useEffect(() => {
    const id = window.setTimeout(() => setBars(1), 600);
    return () => window.clearTimeout(id);
  }, []);

  // Abstand der Karten vom Handy wächst beim Scrollen (auseinanderfliegen)
  const useZ = (z: number) => useTransform(spread, (s) => z * s);
  const zBrowser = useZ(-160);
  const zGoogle = useZ(140);
  const zSeo = useZ(90);
  const zStore = useZ(190);
  const zCode = useZ(240);
  const zNotif = useZ(220);

  return (
    <div ref={ref} aria-hidden className="relative h-full w-full" style={{ perspective: 1300 }}>
      <motion.div
        className="absolute inset-0 [transform-style:preserve-3d]"
        style={{ rotateX: reduce ? 0 : rx, rotateY: reduce ? -14 : ry, opacity: fade }}
      >
        <motion.div className="absolute inset-0 [transform-style:preserve-3d]" style={{ rotateX: sceneRotX }}>
          {/* Website im Hintergrund */}
          <FloatCard z={zBrowser} layer={-2} x={-19} y={-11} delay={0.4} className="w-[19rem] overflow-hidden p-0">
            <div className="flex items-center gap-1.5 border-b border-[#0b1f2a]/10 px-3 py-2">
              <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
              <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
              <span className="h-2 w-2 rounded-full bg-[#28c840]" />
              <span className="ml-2 rounded bg-[#0b1f2a]/5 px-2 py-0.5 text-[10px] text-[#3d5560]">ihr-betrieb.de</span>
            </div>
            <div className="space-y-2 p-3">
              <div className="h-16 rounded-lg bg-gradient-to-r from-[#0f7c86] to-[#2bb3bf] p-2.5 text-white">
                <div className="text-sm font-bold">{pick(T.brand)}</div>
                <div className="mt-2 h-1.5 w-24 rounded-full bg-white/60" />
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <div className="h-8 rounded-md bg-[#0b1f2a]/5" />
                <div className="h-8 rounded-md bg-[#0b1f2a]/5" />
                <div className="h-8 rounded-md bg-[#0b1f2a]/5" />
              </div>
            </div>
          </FloatCard>

          {/* Handy mit App */}
          <div className="absolute left-1/2 top-1/2 z-[100] -translate-x-1/2 -translate-y-1/2 [transform-style:preserve-3d]">
            <Phone3D width={200} rotateY={-12} rotateX={4}>
              <div className="flex h-full flex-col bg-[#f4f9fa] px-3 pb-3 pt-8 text-[#0b1f2a]">
                <div className="flex items-center gap-2">
                  <AppIcon size={30} />
                  <span className="text-sm font-bold">{pick(T.brand)}</span>
                </div>
                <div className="mt-3 rounded-xl bg-white p-2.5 shadow-sm">
                  <div className="text-[10px] font-semibold text-[#0f7c86]">{pick(T.today)}</div>
                  <div className="mt-1.5 grid grid-cols-3 gap-1">
                    {["09:00", "11:30", "14:00"].map((s, i) => (
                      <span key={s} className={`rounded-md py-1 text-center text-[10px] font-semibold ${i === 1 ? "bg-[#0f7c86] text-white" : "bg-[#0b1f2a]/5"}`}>
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-2 space-y-1.5">
                  <div className="h-10 rounded-xl bg-white shadow-sm" />
                  <div className="h-10 rounded-xl bg-white shadow-sm" />
                </div>
                <div className="mt-auto flex items-center justify-center gap-1.5 rounded-xl bg-[#0b1f2a] py-2 text-[11px] font-semibold text-white">
                  <CalendarCheck className="h-3.5 w-3.5" /> {pick(T.book)}
                </div>
              </div>
            </Phone3D>
          </div>

          {/* Google-Treffer */}
          <FloatCard z={zGoogle} layer={2} x={-31} y={11} delay={1} className="w-60 p-3">
            <div className="flex items-center gap-2 rounded-full border border-[#0b1f2a]/10 px-2.5 py-1 text-[11px] text-[#3d5560]">
              <Search className="h-3 w-3" /> {pick(T.query)}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0f7c86] text-[11px] font-bold text-white">1</span>
              <div>
                <div className="text-xs font-semibold text-[#1a0dab]">{pick(T.brand)}</div>
                <div className="text-[10px] text-[#3d5560]">{pick(T.top)}</div>
              </div>
            </div>
          </FloatCard>

          {/* SEO-Kurve */}
          <FloatCard z={zSeo} layer={1} x={24} y={-15} delay={0.2} className="w-52 p-3">
            <div className="flex items-center justify-between text-[11px] font-semibold text-[#0b1f2a]">
              {pick(T.seo)} <TrendingUp className="h-3.5 w-3.5 text-[#10B981]" />
            </div>
            <div className="mt-2 flex h-16 items-end gap-1.5">
              {[28, 36, 34, 48, 58, 72, 92].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-[#0f7c86] to-[#2bb3bf] transition-[height] duration-1000 ease-out"
                  style={{ height: `${bars ? h : 6}%`, transitionDelay: `${i * 90}ms` }}
                />
              ))}
            </div>
          </FloatCard>

          {/* App Store */}
          <FloatCard z={zStore} layer={3} x={28} y={13} delay={0.7} className="flex w-56 items-center gap-2.5 p-3">
            <AppIcon size={40} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-bold text-[#0b1f2a]">{pick(T.brand)}</div>
              <div className="text-[10px] text-[#3d5560]">{pick(T.store)}</div>
            </div>
            <span className="rounded-full bg-[#0a84ff] px-3 py-1 text-[11px] font-bold text-white">{pick(T.get)}</span>
          </FloatCard>

          {/* Code */}
          <FloatCard z={zCode} layer={5} x={22} y={-33} delay={1.4} className="!border-[#0b141a] !bg-[#0b141a] px-3 py-2 font-mono text-[11px] text-[#9fe7ee]">
            <span className="flex items-center gap-1.5">
              <Code2 className="h-3.5 w-3.5" /> {"<App />"}
            </span>
          </FloatCard>

          {/* Anfrage */}
          <FloatCard z={zNotif} layer={4} x={9} y={22} delay={0.9} className="flex items-center gap-2 px-3 py-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#10B981]">
              <Bell className="h-3.5 w-3.5 text-white" />
            </span>
            <span className="text-[11px] leading-tight">
              <span className="block font-semibold text-[#0b1f2a]">{pick(T.notif)}</span>
              <span className="text-[#3d5560]">{pick(T.notifSub)}</span>
            </span>
          </FloatCard>
        </motion.div>
      </motion.div>
    </div>
  );
};
