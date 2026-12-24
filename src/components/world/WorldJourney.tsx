import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  animate,
  motion,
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

// Handy/iPad mit neuem Browser (Safari ab iOS 26, Chrome ab 115): Der Flug läuft als scrollgesteuerte Animation direkt
// auf der Grafikkarte – unabhängig von JavaScript. Das ruckelt nicht, auch wenn das Gerät gerade beschäftigt ist, und
// Safari muss vergrößerte Stationen nicht bei jedem Bild neu zeichnen (Safari ab 26.4 rechnet das in eigenem Thread).
// Ältere Browser nutzen weiter die JS-Variante; zum Vergleich erzwingt ?flug=js die JS-Variante.
type ScrollAnim = { on: boolean; section: RefObject<HTMLElement | null> };
const ScrollAnimContext = createContext<ScrollAnim>({
  on: false,
  section: { current: null },
});
const canScrollAnimate = () =>
  typeof window !== "undefined" &&
  "ViewTimeline" in window &&
  typeof Element.prototype.animate === "function";
// Schlüsselbilder über den ganzen Scrollweg vorab berechnen (c = Kamera-Position wie bei der JS-Variante, p = Fortschritt)
const sampleFrames = (
  fn: (c: number, p: number) => Keyframe,
  steps = 280,
): Keyframe[] => {
  const kf: Keyframe[] = [];
  for (let k = 0; k <= steps; k++) {
    const p = k / steps;
    kf.push({ ...fn(camPos(p * (N - 1)), p), offset: p });
  }
  return kf;
};
const useScrollAnim = (
  target: RefObject<HTMLElement | null>,
  build: () => Keyframe[],
  deps: unknown[] = [],
) => {
  const { on, section } = useContext(ScrollAnimContext);
  useEffect(() => {
    const el = target.current;
    const sec = section.current;
    if (!on || !el || !sec) return;
    try {
      const VT = (
        window as unknown as {
          ViewTimeline: new (o: object) => AnimationTimeline;
        }
      ).ViewTimeline;
      const anim = el.animate(build(), {
        timeline: new VT({ subject: sec, axis: "block" }),
        rangeStart: "contain 0%",
        rangeEnd: "contain 100%",
        fill: "both",
        easing: "linear",
      } as KeyframeAnimationOptions);
      return () => anim.cancel();
    } catch {
      return;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, ...deps]);
  return on;
};

const DBG = typeof location !== "undefined" ? new URLSearchParams(location.search).get("dbg") || "" : "";
const sc = (k: number) =>
  DBG.includes("noscale") ? "" : DBG.includes("z") ? `perspective(1000px) translateZ(${1000 * (1 - 1 / k)}px)` : `scale(${k})`;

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
  const opAt = (v: number) =>
    i === 0 ? 1 : Math.max(0, Math.min(1, v - (i - 1)));
  const opacity = useTransform(f, opAt);
  const ref = useRef<HTMLDivElement>(null);
  const sda = useScrollAnim(ref, () =>
    sampleFrames((c) => ({ opacity: opAt(c) }), 120),
  );
  // ganz verdeckte (darunterliegende) und noch unsichtbare Flächen gar nicht zeichnen
  const visibility = useTransform(f, (v) =>
    (i === 0 || v > i - 1) && v < i + 1.01 ? "visible" : "hidden",
  );
  return (
    <motion.div
      ref={ref}
      aria-hidden
      className="absolute inset-0 [will-change:opacity]"
      style={{
        backgroundColor: color,
        opacity: sda ? undefined : opacity,
        visibility,
      }}
    />
  );
};

// Handy/iPad: derselbe Flug, aber ohne echten 3D-Raum. Jede Station kommt klein aus der Tiefe (von der Seite der Route),
// wächst auf Originalgröße und fliegt beim Weiterscrollen groß an einem vorbei. Nur Verschiebung, Größe und Deckkraft –
// das rechnet die Grafikkarte, deshalb bleibt es auf Handy und iPad flüssig. Inhalte bleiben nach dem ersten Besuch eingehängt
// (kein erneuter Aufbau beim Hin- und Herscrollen).
const TouchSlot = ({
  idx,
  f,
  children,
}: {
  idx: number;
  f: MotionValue<number>;
  children: ReactNode;
}) => {
  const prev = STATIONS[Math.max(0, idx - 1)];
  const here = STATIONS[idx];
  const dir = idx === 0 ? 0 : Math.sign(here.x - prev.x) || 1; // Seite, aus der die Station kommt
  const trAt = (v: number) => {
    const d = v - idx;
    if (d <= 0) {
      const a = Math.min(1, -d);
      const e = a * a;
      // räumliches Einschwenken wie am Computer: eine flache Ebene mit eigener Perspektive (bleibt eine einzige
      // Grafik-Ebene, darum auf Handy/iPad ohne Mehraufwand – kein echter 3D-Raum)
      return `translate3d(${dir * e * 55}vw, ${e * -8}vh, 0) ${sc(1 - 0.62 * a)} perspective(1100px) rotateY(${a * (dir || 1) * 34}deg) rotateX(${a * -9}deg)`;
    }
    const a = Math.min(1, d);
    return `translate3d(${-dir * a * 25}vw, ${a * 6}vh, 0) ${sc(1 + 1.3 * a)} perspective(1100px) rotateY(${a * -(dir || 1) * 26}deg) rotateX(${a * 8}deg)`;
  };
  const opAt = (v: number) => {
    const d = v - idx;
    if (d > 0) return d < 0.05 ? 1 : Math.max(0, 1 - (d - 0.05) / 0.3);
    const a = -d;
    return a < 0.45 ? 1 : a < 0.9 ? 1 - (a - 0.45) / 0.45 : 0;
  };
  const transform = useTransform(f, trAt);
  const opacity = useTransform(f, opAt);
  const ref = useRef<HTMLDivElement>(null);
  const sda = useScrollAnim(ref, () =>
    sampleFrames((c) => ({ transform: trAt(c), opacity: opAt(c) })),
  );
  const visibility = useTransform(f, (v) =>
    v - idx >= 0.36 || idx - v >= 0.9 ? "hidden" : "visible",
  );
  const zIndex = useTransform(f, (v) =>
    v - idx > 0 ? 60 : 50 - Math.round(Math.abs(v - idx) * 10),
  );
  const [active, setActive] = useState(idx === 0);
  const [live, setLive] = useState(idx === 0);
  const [near, setNear] = useState(idx <= 1);
  useMotionValueEvent(f, "change", (v) => {
    const d = Math.abs(v - idx);
    if (d < 0.5 !== active) setActive(d < 0.5);
    if (d < 0.95 !== live) setLive(d < 0.95);
    if (!near && d < 1.6) setNear(true);
  });
  // Stationen nach dem Laden nacheinander im Voraus aufbauen (kleine Häppchen), damit das nicht erst beim Scrollen
  // passiert – sonst hakt es auf Handy/iPad genau beim Ankommen an einer neuen Station
  useEffect(() => {
    if (near) return;
    const id = window.setTimeout(() => setNear(true), 3000 + idx * 450);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <motion.div
      ref={ref}
      className="absolute left-1/2 top-1/2 h-0 w-0 [will-change:transform,opacity]"
      style={{
        transform: sda ? undefined : transform,
        opacity: sda ? undefined : opacity,
        visibility,
        zIndex,
        pointerEvents: active ? "auto" : "none",
      }}
      aria-hidden={!active}
    >
      <div className="absolute left-0 top-0">
        {near && (
          <LiveContext.Provider value={live && !DBG.includes("still")}>
            <FitBox>{children}</FitBox>
          </LiveContext.Provider>
        )}
      </div>
    </motion.div>
  );
};

// Handy/iPad: Teilchen, die beim Scrollen auf einen zufliegen (Sternenflug) – kleine Elemente, nur Verschiebung/Größe
const TouchParticles = ({
  f,
  count,
}: {
  f: MotionValue<number>;
  count: number;
}) => {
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
        <TouchParticle key={p.i} p={p} f={f} />
      ))}
    </div>
  );
};
const TouchParticle = ({
  p,
  f,
}: {
  p: {
    ang: number;
    rad: number;
    phase: number;
    size: number;
    ring: boolean;
    hue: string;
  };
  f: MotionValue<number>;
}) => {
  // Tiefe läuft mit dem Scrollen von hinten (0) nach vorne (1) und beginnt dann wieder hinten
  const dAt = (v: number) => (v * 0.9 + p.phase) % 1;
  const trAt = (z: number) => {
    const k = 0.15 + z * z * 2.6;
    return `translate3d(${Math.cos(p.ang) * p.rad * 50 * k}vw, ${Math.sin(p.ang) * p.rad * 50 * k}vh, 0) scale(${k})`;
  };
  const opAt = (z: number) =>
    (z < 0.15 ? z / 0.15 : z > 0.85 ? (1 - z) / 0.15 : 1) * 0.45;
  const depth = useTransform(f, dAt);
  const transform = useTransform(depth, trAt);
  const opacity = useTransform(depth, opAt);
  const ref = useRef<HTMLSpanElement>(null);
  const sda = useScrollAnim(ref, () =>
    sampleFrames(
      (c) => ({ transform: trAt(dAt(c)), opacity: opAt(dAt(c)) }),
      900,
    ),
  );
  return (
    <motion.span
      ref={ref}
      className="absolute left-0 top-0 block rounded-full [will-change:transform,opacity]"
      style={{
        transform: sda ? undefined : transform,
        opacity: sda ? undefined : opacity,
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

// Hintergrund-Ebene, die auf Handy/iPad (wenn möglich) per scrollgesteuerter Animation bewegt wird
const lerpAt = (c: number, vals: number[]) => {
  const i = Math.max(0, Math.min(N - 2, Math.floor(c)));
  const u = Math.max(0, Math.min(1, c - i));
  return vals[i] + (vals[i + 1] - vals[i]) * u;
};
const FrameLayer = ({
  className,
  style,
  build,
}: {
  className: string;
  style: Record<string, unknown>;
  build: () => Keyframe[];
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const sda = useScrollAnim(ref, build);
  return (
    <motion.div
      ref={ref}
      aria-hidden
      className={className}
      style={sda ? undefined : style}
    />
  );
};
const GLOW_VALS = SKY.map((_, i) => (DARK.has(i) ? 0.06 : 0.9));
const TEAL_VALS = SKY.map((_, i) => (DARK.has(i) ? 1 : 0));
const gridFrames = (): Keyframe[] => {
  // Raster rückt alle 2 % Scrollweg um ein Feld (80 px) weiter – als Sägezahn
  const kf: Keyframe[] = [];
  for (let k = 0; k < 50; k++) {
    kf.push({ transform: "translateY(0px)", offset: k / 50 });
    kf.push({ transform: "translateY(-80px)", offset: (k + 1) / 50 - 0.0001 });
  }
  kf.push({ transform: "translateY(0px)", offset: 1 });
  return kf;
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
          <LiveContext.Provider value={live && !DBG.includes("still")}>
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
  const [touch, setTouch] = useState(false); // Handy/iPad: Flug ohne echten 3D-Raum (TouchSlot), damit es flüssig bleibt
  // Handy/iPad mit scrollgesteuerten Animationen: Flug folgt direkt dem Finger (iOS-Schwung glättet ohnehin),
  // dann passen Zustände (sichtbare Station, Animationen in den Stationen) genau zum Bild auf der Grafikkarte
  const [sda, setSda] = useState(false);
  const smooth = sda ? scrollYProgress : springy;
  const f = useTransform(smooth, (v) =>
    camPos(Math.max(0, Math.min(1, v)) * (N - 1)),
  );
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    const isTouch = window.matchMedia(
      "(hover: none), (pointer: coarse)",
    ).matches;
    setTouch(isTouch);
    // Abgeschaltet: In Safari/WebKit (getestet 26.6) braucht damit jedes Bild über eine Sekunde – nur zum Testen per ?flug=sda
    setSda(
      isTouch && canScrollAnimate() && /[?&]flug=sda\b/.test(location.search),
    );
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

  const content = (i: number): ReactNode => {
    switch (STATIONS[i].key) {
      case "start":
        return <StartStation title={title} subtitle={subtitle} />;
      case "problem":
        return <ProblemStation t={local[i]} />;
      case "loesung":
        return <SolutionStation t={local[i]} />;
      case "app":
        return <AppStation t={local[i]} />;
      case "google":
        return <GoogleStation t={local[i]} />;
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
  const scrollAnim = useMemo(() => ({ on: sda, section: ref }), [sda]);
  const contents = useMemo(
    () => STATIONS.map((_, i) => content(i)),
    [title, subtitle],
  );

  if (reduce) {
    return (
      <div className="bg-[#f4f9fa]">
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
        <ScrollAnimContext.Provider value={scrollAnim}>
          {/* Himmel: heller Verlauf mit feinem Raster, das sich mitbewegt */}
          {/* Raumfarben als übereinanderliegende Flächen, die nur ein-/ausgeblendet werden (Deckkraft läuft auf der Grafikkarte,
            ein Farbwechsel des Hintergrunds müsste dagegen bei jedem Bild den ganzen Bildschirm neu malen) */}
          {SKY.map((c, i) => (
            <SkyLayer key={i} i={i} color={c} f={f} />
          ))}
          <FrameLayer
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,#ffffff_0%,transparent_65%)] [will-change:opacity]"
            style={{ opacity: glow }}
            build={() =>
              sampleFrames((c) => ({ opacity: lerpAt(c, GLOW_VALS) }), 160)
            }
          />
          <FrameLayer
            className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_45%,rgba(22,135,139,0.45)_0%,transparent_60%)] [will-change:opacity]"
            style={{ opacity: tealGlow }}
            build={() =>
              sampleFrames((c) => ({ opacity: lerpAt(c, TEAL_VALS) }), 160)
            }
          />
          <div
            aria-hidden
            className="absolute inset-x-[-20%] bottom-[-10%] h-[60%] origin-bottom overflow-hidden opacity-60"
            style={{ transform: "perspective(600px) rotateX(70deg)" }}
          >
            <FrameLayer
              className="absolute inset-x-0 -top-20 bottom-0 [will-change:transform] [background-image:linear-gradient(#0f7c8622_1px,transparent_1px),linear-gradient(90deg,#0f7c8622_1px,transparent_1px)] [background-size:80px_80px]"
              style={{ y: gridY }}
              build={gridFrames}
            />
          </div>

          {touch ? (
            <div className="absolute inset-0">
              {!DBG.includes("p0") && <TouchParticles f={f} count={mobile ? 14 : 22} />}
              {STATIONS.map((s, i) => (
                <TouchSlot key={s.key} idx={i} f={f}>
                  {contents[i]}
                </TouchSlot>
              ))}
            </div>
          ) : (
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
          )}
        </ScrollAnimContext.Provider>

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
