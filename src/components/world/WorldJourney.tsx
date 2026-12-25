import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  animate,
  motion,
  motionValue,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  AboutStation,
  AppStation,
  ClientsStation,
  ContactStation,
  GoogleStation,
  LiveContext,
  ProblemStation,
  ProjectStation,
  PromiseStation,
  SolutionStation,
  StartStation,
  usePick,
} from "./Stations";

// „Andere Dimension“: Der Bildschirm bleibt stehen, das Scrollen fliegt eine Kamera durch einen 3D-Raum.
// Jede Station steht an einem Punkt im Raum (x, y, z) mit eigener Blickrichtung (yaw).
// Die Welt wird so verschoben/gedreht, dass die aktuelle Station flach und in Originalgröße vor einem steht.

type Station = {
  key: string;
  label: { de: string; en: string; tr: string };
  x: number;
  y: number;
  z: number;
  yaw: number;
};

const GAP = 2400;
const STATIONS: Station[] = [
  {
    key: "start",
    label: { de: "Start", en: "Start", tr: "Başlangıç" },
    x: 0,
    y: 0,
    z: 0,
    yaw: 0,
  },
  {
    key: "problem",
    label: { de: "Das Problem", en: "The problem", tr: "Sorun" },
    x: 1300,
    y: 200,
    z: -GAP,
    yaw: -28,
  },
  {
    key: "loesung",
    label: { de: "Die Lösung", en: "The solution", tr: "Çözüm" },
    x: 2000,
    y: -150,
    z: -2 * GAP,
    yaw: -12,
  },
  {
    key: "app",
    label: { de: "Ihre App", en: "Your app", tr: "Uygulamanız" },
    x: 1100,
    y: 100,
    z: -3 * GAP,
    yaw: 22,
  },
  {
    key: "google",
    label: { de: "Bei Google", en: "On Google", tr: "Google'da" },
    x: -200,
    y: -200,
    z: -4 * GAP,
    yaw: 34,
  },
  {
    key: "projekte",
    label: { de: "Projekte", en: "Projects", tr: "Projeler" },
    x: -1300,
    y: 150,
    z: -5 * GAP,
    yaw: 12,
  },
  {
    key: "kunden",
    label: {
      de: "Kunden & Partner",
      en: "Clients & partners",
      tr: "Müşteriler",
    },
    x: -1900,
    y: -250,
    z: -6 * GAP,
    yaw: -6,
  },
  {
    key: "ueber",
    label: { de: "Über mich", en: "About me", tr: "Hakkımda" },
    x: -1500,
    y: 100,
    z: -7 * GAP,
    yaw: -22,
  },
  {
    key: "zusagen",
    label: { de: "Zusagen", en: "Promises", tr: "Sözler" },
    x: -500,
    y: 120,
    z: -8 * GAP,
    yaw: -32,
  },
  {
    key: "kontakt",
    label: { de: "Kontakt", en: "Contact", tr: "İletişim" },
    x: 300,
    y: -900,
    z: -9 * GAP,
    yaw: -10,
  },
];
const N = STATIONS.length;
// Jede Station hat ihre eigene Raumfarbe; unterwegs gehen die Farben ineinander über.
const SKY = [
  "#ffffff",
  "#111a26",
  "#f0f8f9",
  "#071c24",
  "#ffffff",
  "#eef6f8",
  "#e3f1f4",
  "#ffffff",
  "#eaf5f6",
  "#0f7c86",
];
const DARK = new Set([1, 3, 9]);
const DWELL = 0.5; // Anteil je Abschnitt, in dem die Kamera an der Station stehen bleibt

const ease = (u: number) =>
  u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

// Gleichmäßiger Fortschritt f (0…N-1) → Kamera-Fortschritt mit Haltephasen an den Stationen
const camPos = (f: number) => {
  const i = Math.min(N - 2, Math.floor(f));
  const u = f - i;
  const k = u < DWELL ? 0 : ease((u - DWELL) / (1 - DWELL));
  return i + k;
};

// Kamera bei Fortschritt c (Station-Index mit Nachkommastellen)
const camAt = (c: number) => {
  const i = Math.max(0, Math.min(N - 2, Math.floor(c)));
  const u = Math.max(0, Math.min(1, c - i));
  const a = STATIONS[i];
  const b = STATIONS[i + 1];
  // Kurven: unterwegs leicht seitlich ausholen und rollen
  const arc = Math.sin(u * Math.PI);
  return {
    x: lerp(a.x, b.x, u) + arc * 260 * (i % 2 ? -1 : 1),
    y: lerp(a.y, b.y, u) - arc * 140,
    z: lerp(a.z, b.z, u),
    yaw: lerp(a.yaw, b.yaw, u),
    roll: arc * 6 * (i % 2 ? 1 : -1),
    pitch: arc * -4,
  };
};

// Pseudo-Zufall mit festem Startwert (gleiche Teilchen bei jedem Laden)
const rand = (seed: number) => {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

const Particles = ({ count }: { count: number }) => {
  const parts = useMemo(() => {
    const r = rand(42);
    const zMin = STATIONS[N - 1].z - 1500;
    return Array.from({ length: count }, (_, i) => {
      const z = 1500 + r() * (zMin - 1500);
      const ring = 700 + r() * 2200;
      const ang = r() * Math.PI * 2;
      const kind = r();
      return {
        i,
        x: Math.cos(ang) * ring + lerpX(z),
        y: Math.sin(ang) * ring * 0.6,
        z,
        size: 4 + r() * 14,
        kind:
          kind < 0.5
            ? "dot"
            : kind < 0.72
              ? "node"
              : kind < 0.9
                ? "gear"
                : "code",
        hue: r() < 0.5 ? "#2bb3bf" : r() < 0.5 ? "#283442" : "#0a5261",
        txt: ["</>", "{ }", "SEO", "App", "UX", "✓", "★", "API"][
          Math.floor(r() * 8)
        ],
      };
    });
  }, [count]);
  return (
    <>
      {parts.map((p) => (
        <div
          key={p.i}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0"
          style={{ transform: `translate3d(${p.x}px, ${p.y}px, ${p.z}px)` }}
        >
          {p.kind === "dot" && (
            <span
              className="block rounded-full"
              style={{
                width: p.size,
                height: p.size,
                background: p.hue,
                opacity: 0.35,
              }}
            />
          )}
          {p.kind === "node" && (
            <span className="flex items-center" style={{ opacity: 0.4 }}>
              <span
                className="block rounded-full"
                style={{
                  width: p.size * 0.7,
                  height: p.size * 0.7,
                  background: p.hue,
                }}
              />
              <span
                className="block h-0.5"
                style={{ width: p.size * 4, background: p.hue }}
              />
              <span
                className="block h-0.5 origin-left rotate-45"
                style={{ width: p.size * 2.2, background: p.hue }}
              />
            </span>
          )}
          {p.kind === "gear" && (
            <span
              className="block rounded-full border-2"
              style={{
                width: p.size * 3,
                height: p.size * 3,
                borderColor: p.hue,
                opacity: 0.3,
              }}
            />
          )}
          {p.kind === "code" && (
            <span
              className="block whitespace-nowrap font-mono font-semibold"
              style={{ fontSize: 18 + p.size * 2, color: p.hue, opacity: 0.25 }}
            >
              {p.txt}
            </span>
          )}
        </div>
      ))}
    </>
  );
};

// x-Lage der Route bei Tiefe z (damit Teilchen um den Weg herum verteilt sind)
function lerpX(z: number) {
  const c = Math.max(0, Math.min(N - 1, -z / GAP));
  const i = Math.min(N - 2, Math.floor(c));
  return lerp(STATIONS[i].x, STATIONS[i + 1].x, c - i);
}

// Leuchtende Route am Boden zwischen den Stationen
const Track = ({ glow }: { glow: boolean }) => (
  <>
    {STATIONS.slice(0, -1).map((a, i) => {
      const b = STATIONS[i + 1];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const len = Math.hypot(dx, dz);
      const ang = (Math.atan2(dx, -dz) * 180) / Math.PI;
      const mx = (a.x + b.x) / 2;
      const mz = (a.z + b.z) / 2;
      return (
        <div
          key={i}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0"
          style={{
            width: 10,
            height: len,
            transform: `translate3d(${mx - 5}px, ${520 - len / 2}px, ${mz}px) rotateY(${-ang}deg) rotateX(90deg)`,
            background:
              "linear-gradient(to bottom, transparent, rgba(22,135,139,0.6) 12%, rgba(43,179,191,0.6) 88%, transparent)",
            borderRadius: 6,
            boxShadow: glow ? "0 0 24px rgba(43,179,191,0.5)" : undefined,
          }}
        />
      );
    })}
  </>
);

// Jede Station wird einzeln projiziert (eigene Ebene direkt unter dem perspective-Element).
// So schneiden sich keine 3D-Flächen, und die Reihenfolge steuert z-index (nah = vorne).
// Passt eine Station an den Bildschirm an: Ist sie höher (oder breiter) als der freie Platz zwischen
// Kopfleiste oben und den Knöpfen unten, wird sie verkleinert – so wird auf kleinen Handys und iPads nichts abgeschnitten.
const FitBox = ({ children }: { children: ReactNode }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState({ scale: 1, dy: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Bezugsgröße des Bildschirms: ändert sich nur bei echter Größenänderung (Drehen, Fenster), nicht wenn auf
    // Handy/iPad beim Scrollen die Adressleiste ein- und ausfährt – sonst würde jede Station dabei kurz springen.
    const view = { w: 0, h: 0 };
    const readView = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w !== view.w || Math.abs(h - view.h) > 140 || !view.h) {
        view.w = w;
        view.h = h;
        return true;
      }
      return false;
    };
    const measure = () => {
      const vw = view.w;
      const vh = view.h;
      const top = vw < 768 ? 86 : 88; // Kopfleiste (auf dem Handy samt Abstand)
      const bottom = vw < 768 ? 92 : 64; // Knöpfe und Fortschritt unten
      const h = el.offsetHeight;
      const w = el.offsetWidth;
      if (!h || !w) return;
      const scale = Math.min(1, (vh - top - bottom - 8) / h, (vw - 16) / w);
      setFit((o) =>
        Math.abs(o.scale - scale) < 0.01 && o.dy === (top - bottom) / 2
          ? o
          : { scale, dy: (top - bottom) / 2 },
      );
    };
    readView();
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (readView()) measure();
      }, 150);
    };
    window.addEventListener("resize", onResize);
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("resize", onResize);
    };
  }, []);
  return (
    <div
      ref={ref}
      style={{
        transform: `translate(-50%, -50%) translateY(${fit.dy}px) scale(${fit.scale})`,
      }}
    >
      {children}
    </div>
  );
};

// Raumfarbe einer Station: liegt über der vorherigen und blendet beim Hinfliegen ein (ergibt genau den Farbverlauf)
const SkyLayer = ({
  i,
  color,
  f,
}: {
  i: number;
  color: string;
  f: MotionValue<number>;
}) => {
  const opacity = useTransform(f, (v) =>
    i === 0 ? 1 : Math.max(0, Math.min(1, v - (i - 1))),
  );
  // ganz verdeckte (darunterliegende) und noch unsichtbare Flächen gar nicht zeichnen
  const visibility = useTransform(f, (v) =>
    (i === 0 || v > i - 1) && v < i + 1.01 ? "visible" : "hidden",
  );
  return (
    <motion.div
      aria-hidden
      className="absolute inset-0 [will-change:opacity]"
      style={{ backgroundColor: color, opacity, visibility }}
    />
  );
};

// Handy/iPad: ganz normales Scrollen (macht das iPhone selbst, ohne dass die Seite mitrechnen muss – deshalb flüssig).
// Jede Station ist eine Bühne: Sie bleibt beim Scrollen kurz stehen (sticky). Erreicht sie die Bildschirmmitte, schwenkt
// sie räumlich aus der Tiefe ein und ihre Abläufe (t von 0 bis 1) spielen von selbst ab; beim Weiterscrollen fliegt sie
// groß nach vorne weg. Alles als CSS-Übergang, den Safari selbst abspielt – beim Scrollen wird nichts berechnet.
// (Alle Varianten, bei denen JavaScript beim Scrollen jedes Bild berechnet, haben auf iPhone/iPad geruckelt.)
type Pos = "ahead" | "here" | "past";
// Folgt die Bewegung direkt dem Finger (vor und zurück)? Nur wo der Browser scrollgesteuerte CSS-Animationen selbst in
// einem eigenen Grafik-Thread abspielt: Safari ab iOS 26.4 und Chrome/Android. Sonst die Variante mit Übergängen.
// Nur 5 Schlüsselbilder pro Station, rein in CSS (`.ps-tsec` in index.css) – kein JavaScript beim Scrollen.
// Zum Testen: ?scrub=1 erzwingt, ?scrub=0 schaltet ab.
const SCRUB = (() => {
  if (typeof window === "undefined") return false;
  const q = new URLSearchParams(location.search).get("scrub");
  if (q === "0") return false;
  if (q === "1") return true;
  if (!window.CSS?.supports?.("animation-timeline: view()")) return false;
  // Achtung: Safari ab iOS 26 meldet im User-Agent eine eingefrorene alte iOS-Version („OS 18_6“). Maßgeblich ist
  // daher die Safari-Version („Version/26.4“). Apps ohne diese Angabe (Chrome auf dem iPhone, Instagram-Browser)
  // nutzen dieselbe WebKit-Engine – dort reicht, dass sie scrollgesteuerte Animationen überhaupt kann.
  const ua = navigator.userAgent;
  const apple =
    /iPhone|iPad|iPod/.test(ua) ||
    (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const ver = ua.match(/Version\/(\d+)\.(\d+)/);
  if (apple && ver) return +ver[1] > 26 || (+ver[1] === 26 && +ver[2] >= 4);
  return true;
})();
const TouchSection = ({
  idx,
  t,
  count,
  children,
}: {
  idx: number;
  t: MotionValue<number>;
  count: number;
  children: ReactNode;
}) => {
  const ref = useRef<HTMLElement>(null);
  const [pos, setPos] = useState<Pos>(idx === 0 ? "here" : "ahead");
  const [near, setNear] = useState(idx <= 1);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let anim: ReturnType<typeof animate> | undefined;
    // Problem-Station endet beim vollen Durcheinander (danach würden die Zettel verschwinden)
    const { end, dur } = touchRun(idx);
    // im Voraus aufbauen, wenn die Station noch gut einen Bildschirm entfernt ist
    const pre = new IntersectionObserver(
      ([e]) => e.isIntersecting && setNear(true),
      { rootMargin: "150% 0px 150% 0px" },
    );
    // „dran“ ist die Station, solange sie die Bildschirmmitte überdeckt
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true);
          setPos("here");
          if (!anim && t.get() < end)
            anim = animate(t, end, { duration: dur, ease: "linear" });
        } else if (e.boundingClientRect.top < 0) {
          setPos("past");
        } else if (idx > 0) {
          // wieder unter der Mitte (zurückgescrollt): zurücksetzen, damit sie beim nächsten Mal erneut einschwenkt
          setPos("ahead");
          anim?.stop();
          anim = undefined;
          t.set(0);
        }
      },
      { rootMargin: "-48% 0px -48% 0px" },
    );
    pre.observe(el);
    io.observe(el);
    return () => {
      pre.disconnect();
      io.disconnect();
      anim?.stop();
    };
  }, [idx, t]);
  const prev = STATIONS[Math.max(0, idx - 1)];
  const dir = idx === 0 ? 1 : Math.sign(STATIONS[idx].x - prev.x) || 1; // Seite, aus der die Station kommt
  const pose =
    pos === "here"
      ? "translate3d(0,0,0) scale(1) perspective(1100px) rotateY(0deg) rotateX(0deg)"
      : pos === "ahead"
        ? `translate3d(${dir * 45}vw, 6vh, 0) scale(0.5) perspective(1100px) rotateY(${dir * 38}deg) rotateX(-10deg)`
        : `translate3d(${-dir * 18}vw, -4vh, 0) scale(1.7) perspective(1100px) rotateY(${-dir * 24}deg) rotateX(8deg)`;
  return (
    <section
      ref={ref}
      className="relative h-[165svh]"
      style={{ backgroundColor: SKY[idx] }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div
          aria-hidden
          className={`absolute inset-0 ${DARK.has(idx) ? "bg-[radial-gradient(ellipse_at_50%_45%,rgba(22,135,139,0.45)_0%,transparent_60%)]" : "bg-[radial-gradient(ellipse_at_50%_35%,rgba(255,255,255,0.9)_0%,transparent_65%)]"}`}
        />
        {pos === "here" && <TouchParticles count={count} />}
        <div
          className="absolute left-1/2 top-1/2 h-0 w-0 [will-change:transform,opacity]"
          style={{
            transform: pose,
            opacity: pos === "here" ? 1 : 0,
            visibility: pos === "here" ? "visible" : "hidden",
            transition:
              pos === "here"
                ? "transform 1.15s cubic-bezier(0.16,1,0.3,1), opacity 0.55s ease-out, visibility 0s"
                : "transform 0.8s cubic-bezier(0.5,0,0.75,0.3), opacity 0.6s ease-in, visibility 0s linear 0.8s",
          }}
          aria-hidden={pos !== "here"}
        >
          <div className="absolute left-0 top-0">
            {near && (
              <LiveContext.Provider value={pos === "here"}>
                <FitBox>{children}</FitBox>
              </LiveContext.Provider>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

// Handy/iPad mit scrollgesteuerten CSS-Animationen (SCRUB): eine feste Bühne wie am Computer. Jede Station hat ihren
// Abschnitt des Scrollwegs (TOUCH_STEP svh): sie kommt klein und gedreht aus der Tiefe, schwenkt ein, steht kurz und fliegt
// groß nach vorne weg, während die nächste schon einschwenkt – vor und zurück, direkt am Finger. Die Bewegung selbst ist
// reines CSS (`.ps-st-*` in index.css) und läuft im Grafik-Thread des Browsers; JavaScript merkt sich beim Scrollen nur,
// welche Station gerade dran ist (für Abläufe, Klickbarkeit und Vorab-Aufbau).
const TOUCH_STEP = 140;
const DEBUG =
  typeof window !== "undefined" &&
  new URLSearchParams(location.search).has("debug");
// Wie weit (end) und wie lange (Sekunden) der Ablauf einer Station auf Handy/iPad läuft – lang genug, dass man jeden
// Schritt sieht (am Computer bestimmt das Scrollen das Tempo). Problem endet beim vollen Durcheinander.
const touchRun = (i: number) => {
  const k = STATIONS[i].key;
  if (k === "problem") return { end: 0.5, dur: 3.5 };
  if (k === "loesung") return { end: 1, dur: 3 };
  if (k === "app") return { end: 1, dur: 10 };
  if (k === "google") return { end: 1, dur: 7 };
  return { end: 1, dur: 3.2 };
};
const TouchStage = ({
  ts,
  contents,
  count,
  stageRef,
}: {
  ts: MotionValue<number>[];
  contents: ReactNode[];
  count: number;
  stageRef: React.RefObject<HTMLDivElement | null>;
}) => {
  const [cur, setCur] = useState(0);
  const [mounted, setMounted] = useState(() => STATIONS.map((_, i) => i <= 1));
  useEffect(() => {
    const box = stageRef.current;
    if (!box) return;
    let last = -1;
    const onScroll = () => {
      const unit =
        (box.firstElementChild as HTMLElement | null)?.offsetHeight ||
        innerHeight;
      const y = -box.getBoundingClientRect().top;
      const c = Math.max(
        0,
        Math.min(N - 1, Math.round(y / ((unit * TOUCH_STEP) / 100))),
      );
      if (c !== last) {
        last = c;
        setCur(c);
      }
      // Abläufe in den Stationen folgen dem Finger: Ziel-Fortschritt aus der Scrollposition (wie am Computer).
      // Station i hat den Scrollweg (i-1)…(i+1) Schritte; t läuft, während sie steht (26–70 % davon).
      const S = (unit * TOUCH_STEP) / 100;
      for (let i = 1; i < N; i++) {
        const q = (y - (i - 1) * S) / (2 * S);
        target[i] = Math.max(0, Math.min(1, (q - 0.26) / 0.44));
      }
      kick();
    };
    // Weich nachführen statt springen: Scroll-Ereignisse kommen auf dem iPhone unregelmäßig, das iPhone selbst scrollt
    // aber gleichmäßig – direkt gesetzt würden die Teile in den Stationen „zappeln“. So gleiten sie zeitbasiert
    // (Halbwertszeit ~45 ms) zum Ziel; nur Stationen in der Nähe werden bewegt.
    const target = STATIONS.map(() => 0);
    let raf = 0;
    let prev = 0;
    const step = (now: number) => {
      const dt = prev ? Math.min(64, now - prev) : 16;
      prev = now;
      const k = 1 - Math.pow(0.5, dt / 45);
      let moving = false;
      for (let i = 1; i < N; i++) {
        const v = ts[i].get();
        const d = target[i] - v;
        if (d === 0) continue;
        if (Math.abs(i - last) > 1 || Math.abs(d) < 0.0015)
          ts[i].set(target[i]);
        else {
          ts[i].set(v + d * k);
          moving = true;
        }
      }
      raf = moving ? requestAnimationFrame(step) : 0;
      if (!moving) prev = 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    const onScrollRaf = onScroll;
    onScroll();
    window.addEventListener("scroll", onScrollRaf, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScrollRaf);
      cancelAnimationFrame(raf);
    };
  }, [stageRef, ts]);
  // aktuelle und benachbarte Stationen aufbauen (bleiben danach eingehängt), alle anderen nach dem Laden nach und nach
  useEffect(() => {
    setMounted((m) =>
      m.every((v, i) => v || Math.abs(i - cur) > 2)
        ? m
        : m.map((v, i) => v || Math.abs(i - cur) <= 2),
    );
  }, [cur]);
  useEffect(() => {
    const ids = STATIONS.map((_, i) =>
      window.setTimeout(
        () => setMounted((m) => (m[i] ? m : m.map((v, k) => v || k === i))),
        3000 + i * 450,
      ),
    );
    return () => ids.forEach((id) => window.clearTimeout(id));
  }, []);
  return (
    <div
      ref={stageRef}
      className="ps-reise relative"
      style={{ height: `calc(${(N - 1) * TOUCH_STEP}svh + 100svh)` }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {SKY.map((c, i) => (
          <div
            key={i}
            aria-hidden
            className={`absolute inset-0 ${i > 0 ? "ps-sky" : ""}`}
            style={{
              backgroundColor: c,
              animationRange:
                i > 0
                  ? `contain ${(i - 1) * TOUCH_STEP}svh contain ${(i + 1) * TOUCH_STEP}svh`
                  : undefined,
              // verdeckte und noch unsichtbare Farbflächen gar nicht zeichnen
              visibility: i < cur - 1 || i > cur + 1 ? "hidden" : "visible",
            }}
          >
            <div
              className={`absolute inset-0 ${DARK.has(i) ? "bg-[radial-gradient(ellipse_at_50%_45%,rgba(22,135,139,0.45)_0%,transparent_60%)]" : "bg-[radial-gradient(ellipse_at_50%_35%,rgba(255,255,255,0.9)_0%,transparent_65%)]"}`}
            />
          </div>
        ))}
        <TouchParticles count={count} />
        {STATIONS.map((st, i) => {
          const prev = STATIONS[Math.max(0, i - 1)];
          const dir = i === 0 ? 1 : Math.sign(st.x - prev.x) || 1;
          const kind = i === 0 ? "f" : i === N - 1 ? "z" : "a";
          const from = i === 0 ? 0 : (i - 1) * TOUCH_STEP;
          const to = i === 0 ? TOUCH_STEP : (i + 1) * TOUCH_STEP;
          const active = i === cur;
          return (
            <div
              key={st.key}
              className={`ps-st ps-st-${kind}-${dir < 0 ? "l" : "r"} absolute left-1/2 top-1/2 h-0 w-0 [will-change:transform,opacity]`}
              style={{
                animationRange: `contain ${from}svh contain ${to}svh`,
                zIndex: i < cur ? 60 : 50 - Math.abs(i - cur),
                visibility: Math.abs(i - cur) > 1 ? "hidden" : "visible",
                pointerEvents: active ? "auto" : "none",
              }}
              aria-hidden={!active}
            >
              <div className="absolute left-0 top-0">
                {mounted[i] && (
                  <LiveContext.Provider value={active}>
                    <FitBox>{contents[i]}</FitBox>
                  </LiveContext.Provider>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const DebugBox = () => {
  const [txt, setTxt] = useState("");
  useEffect(() => {
    const id = window.setInterval(() => {
      const d = (
        window as unknown as {
          __psDbg?: {
            touch: boolean;
            reduce: boolean;
            scrub: boolean;
            ts: MotionValue<number>[];
          };
        }
      ).__psDbg;
      const ver =
        navigator.userAgent.match(/Version\/[\d.]+/)?.[0] ?? "keine Version";
      const sup = !!window.CSS?.supports?.("animation-timeline: view()");
      const mode = !d
        ? "?"
        : d.reduce
          ? "Bewegung reduziert (iPhone-Einstellung)"
          : !d.touch
            ? "Computer"
            : d.scrub
              ? "Bühne (Finger)"
              : "Ersatz";
      setTxt(
        `${mode} | ${ver} | CSS-Scroll ${sup ? "ja" : "nein"} | App ${d?.ts[3].get().toFixed(2)} | Google ${d?.ts[4].get().toFixed(2)} | y ${Math.round(scrollY)}`,
      );
    }, 250);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="pointer-events-none fixed left-2 right-2 top-24 z-[999] rounded-lg bg-black/85 p-2 font-mono text-[11px] leading-snug text-white">
      {txt}
    </div>
  );
};

// Handy/iPad: Sternenflug im Hintergrund – zeitgesteuerte Animation (läuft in Safari auf der Grafikkarte)
const TouchParticles = ({ count }: { count: number }) => {
  const parts = useMemo(() => {
    const r = rand(7);
    return Array.from({ length: count }, (_, i) => ({
      i,
      ang: r() * Math.PI * 2,
      rad: 0.25 + r() * 0.6,
      phase: r(),
      size: 6 + r() * 10,
      ring: r() < 0.35,
      hue: r() < 0.5 ? "#2bb3bf" : r() < 0.5 ? "#283442" : "#0a5261",
    }));
  }, [count]);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-1/2 top-[45%] h-0 w-0"
    >
      {parts.map((p) => (
        <TouchParticle key={p.i} p={p} />
      ))}
    </div>
  );
};
const TouchParticle = ({
  p,
}: {
  p: {
    ang: number;
    rad: number;
    phase: number;
    size: number;
    ring: boolean;
    hue: string;
  };
}) => {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof el.animate !== "function") return;
    const frames: Keyframe[] = [];
    for (let k = 0; k <= 8; k++) {
      const z = k / 8;
      const s = 0.15 + z * z * 2.6;
      frames.push({
        offset: z,
        transform: `translate3d(${Math.cos(p.ang) * p.rad * 50 * s}vw, ${Math.sin(p.ang) * p.rad * 50 * s}vh, 0) scale(${s})`,
        opacity: (z < 0.15 ? z / 0.15 : z > 0.85 ? (1 - z) / 0.15 : 1) * 0.45,
      });
    }
    const dur = 7000;
    const a = el.animate(frames, {
      duration: dur,
      iterations: Infinity,
      delay: -p.phase * dur,
      easing: "linear",
    });
    return () => a.cancel();
  }, [p]);
  return (
    <span
      ref={ref}
      className="absolute left-0 top-0 block rounded-full opacity-0 [will-change:transform,opacity]"
      style={{
        width: p.size,
        height: p.size,
        marginLeft: -p.size / 2,
        marginTop: -p.size / 2,
        background: p.ring ? "transparent" : p.hue,
        border: p.ring ? `2px solid ${p.hue}` : undefined,
      }}
    />
  );
};

const StationSlot = ({
  s,
  idx,
  f,
  cam,
  children,
}: {
  s: Station;
  idx: number;
  f: MotionValue<number>;
  cam: MotionValue<string>;
  children: ReactNode;
}) => {
  const opacity = useTransform(f, (v) => {
    const d = v - idx;
    if (d > 0) return d < 0.45 ? 1 : d < 0.9 ? 1 - (d - 0.45) / 0.45 : 0; // vorbeigeflogen: ausblenden
    const a = -d;
    return a < 0.45 ? 1 : a < 0.9 ? 1 - (a - 0.45) / 0.45 : 0;
  });
  const transform = useTransform(
    cam,
    (c) =>
      `${c} translate3d(${s.x}px, ${s.y}px, ${s.z}px) rotateY(${s.yaw}deg)`,
  );
  const zIndex = useTransform(
    f,
    (v) => 100 - Math.round(Math.abs(v - idx) * 10),
  );
  // beim Ankommen schwenkt die Station räumlich ein, beim Weiterfliegen kippt sie weg
  const swingY = useTransform(
    f,
    (v) => Math.max(-1, Math.min(1, v - idx)) * -26,
  );
  const swingX = useTransform(f, (v) => Math.max(-1, Math.min(1, v - idx)) * 8);
  const swingZ = useTransform(
    f,
    (v) => -Math.abs(Math.max(-1, Math.min(1, v - idx))) * 220,
  );
  // unsichtbare Stationen (Deckkraft 0) gar nicht erst zeichnen – spart auf Handy und iPad viel Rechenarbeit
  const visibility = useTransform(f, (v) =>
    Math.abs(v - idx) >= 0.9 ? "hidden" : "visible",
  );
  const [active, setActive] = useState(idx === 0);
  const [live, setLive] = useState(idx === 0);
  // Inhalt erst einhängen, wenn die Station in die Nähe kommt (Bilder und Animationen laden nicht alle auf einmal),
  // danach eingehängt lassen, damit es beim Zurückscrollen nicht ruckelt
  const [near, setNear] = useState(idx <= 1);
  useMotionValueEvent(f, "change", (v) => {
    const d = Math.abs(v - idx);
    if (d < 0.5 !== active) setActive(d < 0.5);
    if (d < 0.95 !== live) setLive(d < 0.95);
    // nur Stationen in der Nähe sind eingehängt – weit entfernte laufen nicht im Hintergrund mit (wichtig für Handy/iPad)
    const n = near ? d < 2.2 : d < 1.6;
    if (n !== near) setNear(n);
  });
  return (
    <motion.div
      className="absolute left-1/2 top-1/2 h-0 w-0"
      style={{
        opacity,
        transform,
        zIndex,
        visibility,
        perspective: 1400,
        pointerEvents: active ? "auto" : "none",
      }}
      aria-hidden={!active}
    >
      <motion.div
        className="absolute left-0 top-0"
        style={{ rotateY: swingY, rotateX: swingX, z: swingZ }}
      >
        {near && (
          <LiveContext.Provider value={live}>
            <FitBox>{children}</FitBox>
          </LiveContext.Provider>
        )}
      </motion.div>
    </motion.div>
  );
};

type Props = { title: string; subtitle: string };

export const WorldJourney = ({ title, subtitle }: Props) => {
  const pick = usePick();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  const springy = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 24,
    mass: 0.4,
  });
  // Handy/iPad: normales Scrollen mit einschwenkenden Stationen (TouchSection), kein Kameraflug
  const [touch] = useState(
    () => window.matchMedia("(hover: none), (pointer: coarse)").matches,
  );
  const smooth = springy;
  const f = useTransform(smooth, (v) =>
    camPos(Math.max(0, Math.min(1, v)) * (N - 1)),
  );
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(max-width: 767px)");
    const on = () => setMobile(m.matches);
    on();
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);

  // Mausbewegung → Kamera schaut leicht mit
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 18 });
  const smy = useSpring(my, { stiffness: 60, damping: 18 });

  // Anflug beim Öffnen: die Kamera kommt aus großer Entfernung und dreht sich ein
  const intro = useMotionValue(window.scrollY < 50 ? 1 : 0);
  useEffect(() => {
    if (intro.get() === 0) return;
    let c: ReturnType<typeof animate> | undefined;
    const go = () => {
      if (c) return;
      c = animate(intro, 0, {
        duration: 2.8,
        ease: [0.16, 1, 0.3, 1],
        delay: 0.15,
      });
    };
    // erst starten, wenn der Ladebildschirm weg ist (sonst sieht man den Anflug nicht)
    if ((window as unknown as { __psLoaded?: boolean }).__psLoaded) go();
    window.addEventListener("ps:loaded", go);
    const fallback = setTimeout(go, 5000);
    return () => {
      window.removeEventListener("ps:loaded", go);
      clearTimeout(fallback);
      c?.stop();
    };
  }, [intro]);

  const world = useTransform(
    [f, smx, smy, intro] as MotionValue<number>[],
    ([c, ax, ay, n]: number[]) => {
      const k = camAt(c);
      return `rotateX(${k.pitch + ay * -3 + n * 18}deg) rotateZ(${k.roll + n * -28}deg) rotateY(${-k.yaw + ax * 4 + n * 30}deg) translate3d(${-k.x + n * 900}px, ${-k.y - n * 500}px, ${-k.z - n * 5200}px)`;
    },
  );

  // Lokaler Fortschritt je Station (für Abläufe in der Station)
  const local = STATIONS.map((_, i) =>
    // eslint-disable-next-line react-hooks/rules-of-hooks
    useTransform(smooth, (v) => {
      const g = Math.max(0, Math.min(1, v)) * (N - 1);
      return Math.max(0, Math.min(1, (g - (i - 0.15)) / (DWELL + 0.15)));
    }),
  );

  const [cur, setCur] = useState(0);
  useMotionValueEvent(f, "change", (v) => setCur(Math.round(v)));
  const bar = useTransform(smooth, (v) => Math.max(0, Math.min(1, v)));
  const glow = useTransform(
    f,
    STATIONS.map((_, i) => i),
    SKY.map((_, i) => (DARK.has(i) ? 0.06 : 0.9)),
  );
  const tealGlow = useTransform(
    f,
    STATIONS.map((_, i) => i),
    SKY.map((_, i) => (DARK.has(i) ? 1 : 0)),
  );
  const dark = DARK.has(cur);
  const gridY = useTransform(smooth, (v) => -((v * 4000) % 80));

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top:
        top +
        (total * (i + DWELL * 0.4)) / (N - 1) -
        (i === 0 ? (total * (DWELL * 0.4)) / (N - 1) : 0),
      behavior: "smooth",
    });
  };

  const content = (i: number, ts: MotionValue<number>[] = local): ReactNode => {
    switch (STATIONS[i].key) {
      case "start":
        return <StartStation title={title} subtitle={subtitle} />;
      case "problem":
        return <ProblemStation t={ts[i]} />;
      case "loesung":
        return <SolutionStation t={ts[i]} />;
      case "app":
        return <AppStation t={ts[i]} />;
      case "google":
        return <GoogleStation t={ts[i]} />;
      case "projekte":
        return <ProjectStation />;
      case "kunden":
        return <ClientsStation />;
      case "ueber":
        return <AboutStation />;
      case "zusagen":
        return <PromiseStation />;
      default:
        return <ContactStation />;
    }
  };

  // Stationsinhalte nur einmal erzeugen: beim Wechsel der aktuellen Station muss so nicht jede Station neu gezeichnet werden
  // (die Bewegungswerte in local[] bleiben immer dieselben Objekte, die Sprache holt sich jede Station selbst)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  // Handy/iPad: Abläufe in den Stationen laufen zeitgesteuert ab, sobald die Station ins Bild kommt
  const touchT = useMemo(() => STATIONS.map(() => motionValue(0)), []);
  // Prüf-Anzeige (nur mit ?debug=1): zeigt auf dem echten Gerät, welche Variante läuft
  if (typeof window !== "undefined")
    (window as unknown as { __psDbg?: unknown }).__psDbg = {
      touch,
      reduce,
      scrub: SCRUB,
      ts: touchT,
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const touchContents = useMemo(
    () => (touch ? STATIONS.map((_, i) => content(i, touchT)) : []),
    [title, subtitle, touch],
  );
  const contents = useMemo(
    () => STATIONS.map((_, i) => content(i)),
    [title, subtitle],
  );

  if (touch && !reduce && SCRUB) {
    return (
      <div id="reise">
        {DEBUG && <DebugBox />}
        <TouchStage
          ts={touchT}
          contents={touchContents}
          count={mobile ? 10 : 14}
          stageRef={ref}
        />
      </div>
    );
  }

  if (touch && !reduce) {
    return (
      <div ref={ref} id="reise" className="relative">
        {DEBUG && <DebugBox />}
        {STATIONS.map((s, i) => (
          <TouchSection
            key={s.key}
            idx={i}
            t={touchT[i]}
            count={mobile ? 10 : 14}
          >
            {touchContents[i]}
          </TouchSection>
        ))}
      </div>
    );
  }

  if (reduce) {
    return (
      <div className="bg-[#f4f9fa]">
        {DEBUG && <DebugBox />}
        {STATIONS.map((s, i) => (
          <section
            key={s.key}
            className="flex justify-center px-4 py-16"
            style={{ backgroundColor: SKY[i] }}
          >
            {contents[i]}
          </section>
        ))}
      </div>
    );
  }

  return (
    <section
      ref={ref}
      id="reise"
      className="relative bg-[#eef6f7]"
      style={{ height: `${N * 125}vh` }}
    >
      <div
        className="sticky top-0 h-[100svh] overflow-hidden [will-change:transform]"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          mx.set((e.clientX - r.left) / r.width - 0.5);
          my.set((e.clientY - r.top) / r.height - 0.5);
        }}
      >
        {/* Himmel: heller Verlauf mit feinem Raster, das sich mitbewegt */}
        {/* Raumfarben als übereinanderliegende Flächen, die nur ein-/ausgeblendet werden (Deckkraft läuft auf der Grafikkarte,
            ein Farbwechsel des Hintergrunds müsste dagegen bei jedem Bild den ganzen Bildschirm neu malen) */}
        {SKY.map((c, i) => (
          <SkyLayer key={i} i={i} color={c} f={f} />
        ))}
        <motion.div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#ffffff_0%,transparent_65%)] [will-change:opacity]"
          style={{ opacity: glow }}
        />
        <motion.div
          aria-hidden
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(22,135,139,0.45)_0%,transparent_60%)] [will-change:opacity]"
          style={{ opacity: tealGlow }}
        />
        <div
          aria-hidden
          className="absolute inset-x-[-20%] bottom-[-10%] h-[60%] origin-bottom overflow-hidden opacity-60"
          style={{ transform: "perspective(600px) rotateX(70deg)" }}
        >
          <motion.div
            className="absolute inset-x-0 -top-20 bottom-0 [will-change:transform] [background-image:linear-gradient(#0f7c8622_1px,transparent_1px),linear-gradient(90deg,#0f7c8622_1px,transparent_1px)] [background-size:80px_80px]"
            style={{ y: gridY }}
          />
        </div>

        <>
          {/* 3D-Welt */}
          <div
            className="absolute inset-0"
            style={{
              perspective: mobile ? 900 : 1100,
              perspectiveOrigin: "50% 45%",
            }}
          >
            {/* Teilchen und Route: eine gemeinsame 3D-Ebene hinter den Stationen */}
            <div className="absolute left-1/2 top-1/2 z-0 h-0 w-0 [transform-style:preserve-3d]">
              <motion.div
                className="absolute left-0 top-0 h-0 w-0 [transform-style:preserve-3d]"
                style={{ transform: world }}
              >
                <Track glow />
                <Particles count={130} />
              </motion.div>
            </div>
            {STATIONS.map((s, i) => (
              <StationSlot key={s.key} s={s} idx={i} f={f} cam={world}>
                {contents[i]}
              </StationSlot>
            ))}
          </div>
        </>
        {/* Routen-Anzeige: schmale, feste Leiste mit Punkten – nur die aktuelle Station steht als Schild daneben,
            die anderen erscheinen beim Darüberfahren. So überdeckt sie keine Inhalte und bleibt immer lesbar. */}
        <nav
          aria-label={pick({
            de: "Stationen der Reise",
            en: "Journey stations",
            tr: "Yolculuk durakları",
          })}
          className="absolute right-3 top-1/2 z-20 hidden -translate-y-1/2 xl:block"
        >
          <ol className="flex flex-col items-center gap-2.5 rounded-full bg-white px-2 py-3 shadow-[0_10px_30px_-10px_rgba(11,31,42,0.45)] ring-1 ring-[#0b1f2a]/10">
            {STATIONS.map((s, i) => (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={pick(s.label)}
                  aria-current={i === cur ? "step" : undefined}
                  className="group relative flex h-4 w-4 items-center justify-center"
                >
                  <span
                    className={`block rounded-full transition-all ${i === cur ? "h-4 w-4 bg-[#0f7c86]" : i < cur ? "h-2.5 w-2.5 bg-[#0f7c86]" : "h-2.5 w-2.5 bg-[#0b1f2a]/25 group-hover:bg-[#0b1f2a]"}`}
                  />
                  <span
                    className={`pointer-events-none absolute right-7 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold shadow-lg ${i === cur ? "bg-[#0f7c86] text-white" : "hidden bg-[#0b1f2a] text-white group-hover:block group-focus-visible:block"}`}
                  >
                    {pick(s.label)}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {/* Fortschritt unten (alle Geräte) */}
        <div className="absolute inset-x-0 bottom-0 z-20 flex items-center gap-3 px-4 pb-4 sm:px-8">
          <span
            className={`min-w-[7.5rem] text-sm font-semibold transition-colors ${dark ? "text-white" : "text-[#0b1f2a]"}`}
          >
            {pick(STATIONS[cur].label)}
          </span>
          <div
            className={`h-1 flex-1 overflow-hidden rounded-full ${dark ? "bg-white/15" : "bg-[#0b1f2a]/10"}`}
          >
            <motion.div
              className={`h-full origin-left rounded-full rtl:origin-right [will-change:transform] ${dark ? "bg-[#7ee0e8]" : "bg-[#0f7c86]"}`}
              style={{ scaleX: bar }}
            />
          </div>
          <span
            className={`text-xs tabular-nums ${dark ? "text-white/60" : "text-[#3d5560]"}`}
          >
            {cur + 1}/{N}
          </span>
        </div>
      </div>
    </section>
  );
};
