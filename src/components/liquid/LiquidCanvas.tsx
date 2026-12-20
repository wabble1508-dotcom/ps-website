import { useEffect, useRef, useState } from "react";
import type { LiquidHandle, LiquidVariant } from "./liquidScene";

// Hülle für die flüssige 3D-Form. Three.js wird erst nachgeladen, wenn WebGL geht und keine
// reduzierte Bewegung eingestellt ist; sonst bleibt der ruhige Farbverlauf darunter stehen.
// Außerhalb des sichtbaren Bereichs wird das Rendern angehalten (spart Akku).

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

type Props = { variant: LiquidVariant; className?: string };

export const LiquidCanvas = ({ variant, className = "" }: Props) => {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = wrap.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !webglAvailable()) return;

    let handle: LiquidHandle | null = null;
    let cancelled = false;
    let visible = true;

    const progress = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // hero: 0 oben, 1 wenn ausgescrollt; ambient: -0.5 … 0.5 während der Abschnitt durchläuft
      return variant === "hero"
        ? Math.min(Math.max(-r.top / r.height, 0), 1)
        : Math.min(Math.max((vh - r.top) / (vh + r.height), 0), 1) - 0.5;
    };
    const onScroll = () => handle?.setScroll(progress());

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      handle?.setPaused(!visible);
    });
    io.observe(el);

    // Erst laden, wenn der Browser Luft hat, damit Text und Knöpfe zuerst erscheinen
    const start = () =>
      import("./liquidScene").then(({ createLiquidScene }) => {
        if (cancelled) return;
        handle = createLiquidScene(cv, variant);
        handle.setPaused(!visible);
        onScroll();
        setReady(true);
      });
    const idle = "requestIdleCallback" in window ? window.requestIdleCallback(start, { timeout: 1200 }) : globalThis.setTimeout(start, 300);

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelled = true;
      if ("cancelIdleCallback" in window) window.cancelIdleCallback(idle as number);
      else clearTimeout(idle as number);
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      handle?.dispose();
    };
  }, [variant]);

  return (
    <div ref={wrap} aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {/* Ruhiger Ersatz, solange (oder falls) keine 3D-Grafik läuft */}
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ${ready ? "opacity-0" : "opacity-100"}`}
        style={{
          background:
            variant === "hero"
              ? "radial-gradient(40% 55% at 72% 50%, rgba(126,227,238,0.28), rgba(10,24,32,0) 70%)"
              : "radial-gradient(35% 60% at 20% 50%, rgba(126,227,238,0.12), rgba(10,24,32,0) 70%)",
        }}
      />
      <canvas
        ref={canvas}
        className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
      />
    </div>
  );
};
