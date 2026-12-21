import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/components/LanguageContext";

// Kleine, lebendige Szenen für die drei Hauptleistungen. Sie laufen nur, solange sie sichtbar sind,
// und stehen bei „Bewegung reduzieren“ still.
type L = { de: string; en: string; tr: string };
const usePick = () => {
  const { language } = useLanguage();
  return (t: L) => (language === "en" ? t.en : language === "tr" ? t.tr : t.de);
};

const useTicker = (steps: number, ms: number) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-10% 0px" });
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!inView || reduce) return;
    const id = setInterval(() => setStep((s) => (s + 1) % steps), ms);
    return () => clearInterval(id);
  }, [inView, reduce, steps, ms]);
  return { ref, step: reduce ? steps - 1 : step, reduce };
};

// Website: Ihr Betrieb klettert in den Suchergebnissen nach oben
export const SearchScene = () => {
  const pick = usePick();
  const { ref, step } = useTicker(3, 1800);
  const you = { id: "you", label: pick({ de: "Ihr Betrieb", en: "Your business", tr: "İşletmeniz" }) };
  const others = [
    { id: "a", label: "" },
    { id: "b", label: "" },
  ];
  const order = step === 0 ? [...others, you] : step === 1 ? [others[0], you, others[1]] : [you, ...others];
  return (
    <div ref={ref} aria-hidden className="w-full max-w-[14.5rem] origin-center scale-110 rounded-xl border border-[#0b1f2a]/10 bg-white p-3 shadow-[0_18px_40px_-28px_rgba(15,124,134,0.6)]">
      <div className="flex items-center gap-2 rounded-full border border-[#0b1f2a]/10 px-3 py-1.5 text-[11px] text-[#3d5560]">
        <svg viewBox="0 0 16 16" className="h-3 w-3"><circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="2" /><path d="M11 11l4 4" stroke="currentColor" strokeWidth="2" /></svg>
        {pick({ de: "friseur dortmund", en: "hairdresser dortmund", tr: "kuaför dortmund" })}
      </div>
      <div className="mt-2 space-y-1.5">
        {order.map((r, i) => (
          <motion.div
            key={r.id}
            layout
            transition={{ type: "spring", stiffness: 260, damping: 26 }}
            className={`flex items-center gap-2 rounded-lg px-2 py-1.5 ${r.id === "you" ? "bg-[#0f7c86]/10" : ""}`}
          >
            <span className="w-3 text-[10px] font-semibold text-[#3d5560]">{i + 1}</span>
            {r.id === "you" ? (
              <span className="text-xs font-semibold text-[#0f7c86]">{r.label}</span>
            ) : (
              <span className="h-2 flex-1 rounded-full bg-[#0b1f2a]/10" />
            )}
            {r.id === "you" && i === 0 && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="ml-auto text-[10px] font-semibold text-[#0b1f2a]">
                ★ 4,9
              </motion.span>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// App: Handy bekommt eine neue Buchung
export const AppScene = () => {
  const pick = usePick();
  const { ref, step } = useTicker(4, 1500);
  const slots = ["09:00", "10:30", "14:00"];
  return (
    <div ref={ref} aria-hidden className="relative mx-auto h-40 w-[7.5rem] scale-110 rounded-[1.4rem] border-[5px] border-[#0b1f2a] bg-white p-2 shadow-[0_18px_40px_-24px_rgba(11,31,42,0.7)]">
      <div className="mx-auto mb-2 h-1.5 w-8 rounded-full bg-[#0b1f2a]/80" />
      <div className="space-y-1.5">
        {slots.map((s, i) => (
          <div
            key={s}
            className={`flex items-center justify-between rounded-md px-1.5 py-1 text-[10px] font-medium transition-colors duration-500 ${
              step >= 2 && i === 1 ? "bg-[#0f7c86] text-white" : "bg-[#0b1f2a]/5 text-[#3d5560]"
            }`}
          >
            {s}
            <span className={`h-1.5 w-1.5 rounded-full ${step >= 2 && i === 1 ? "bg-white" : "bg-[#0f7c86]/40"}`} />
          </div>
        ))}
      </div>
      <motion.div
        animate={{ scale: step === 1 ? 0.9 : 1 }}
        className="mt-2 rounded-md bg-[#0b1f2a] py-1 text-center text-[10px] font-semibold text-white"
      >
        {pick({ de: "Buchen", en: "Book", tr: "Rezerve" })}
      </motion.div>
      <AnimatePresence>
        {step === 3 && (
          <motion.div
            initial={{ y: -16, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -16, opacity: 0 }}
            className="absolute -left-10 -right-10 top-3 rounded-xl border border-[#0b1f2a]/10 bg-white/95 px-2.5 py-1.5 text-[10px] shadow-lg"
          >
            <span className="font-semibold text-[#0b1f2a]">{pick({ de: "Neue Buchung", en: "New booking", tr: "Yeni rezervasyon" })}</span>
            <span className="block text-[#3d5560]">{pick({ de: "Di, 10:30 Uhr", en: "Tue, 10:30", tr: "Salı, 10:30" })}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Software: Datenpunkte fließen zwischen verbundenen Systemen
export const FlowScene = () => {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const nodes = [
    { x: 30, y: 30, t: "Web" },
    { x: 170, y: 30, t: "CRM" },
    { x: 30, y: 120, t: "KI" },
    { x: 170, y: 120, t: "Kal." },
  ];
  const paths = ["M30 30 L100 75 L170 30", "M30 120 L100 75 L170 120", "M30 30 L100 75 L170 120", "M30 120 L100 75 L170 30"];
  return (
    <div ref={ref} aria-hidden className="mx-auto w-full max-w-[16rem]">
      <svg viewBox="0 0 200 150" className="h-40 w-full overflow-visible">
        {paths.map((d) => (
          <path key={d} d={d} fill="none" stroke="#0f7c86" strokeOpacity="0.25" strokeWidth="1.5" strokeDasharray="3 4" />
        ))}
        <circle cx="100" cy="75" r="14" fill="#0b1f2a" />
        <path d="M95 75l3 3 7-7" stroke="#fff" strokeWidth="2" fill="none" />
        {!reduce &&
          inView &&
          paths.map((d, i) => (
            <circle key={i} r="3.5" fill="#2bb3bf">
              <animateMotion dur="2.6s" begin={`${i * 0.65}s`} repeatCount="indefinite" path={d} />
            </circle>
          ))}
        {nodes.map((n) => (
          <g key={n.t}>
            <rect x={n.x - 22} y={n.y - 13} width="44" height="26" rx="8" fill="#fff" stroke="#0b1f2a" strokeOpacity="0.12" />
            <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="10" fontWeight="600" fill="#0b1f2a">
              {n.t}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
