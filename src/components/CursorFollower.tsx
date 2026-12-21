import { useEffect, useRef, useState } from "react";

// Ring, der der Maus weich folgt (nur Rechner mit Maus, nicht bei „Bewegung reduzieren“).
// Über Links/Knöpfen wird er größer, über Elementen mit data-cursor="Text" zeigt er den Text.
// Der normale Mauszeiger bleibt sichtbar.
export const CursorFollower = () => {
  const ring = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState("");
  const [hot, setHot] = useState(false);

  useEffect(() => {
    const ok =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setEnabled(ok);
    if (!ok) return;
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0, visible = false;
    const onMove = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      if (!visible && ring.current) {
        visible = true;
        cx = x;
        cy = y;
        ring.current.style.opacity = "1";
      }
      const t = e.target as Element | null;
      const lab = t?.closest?.("[data-cursor]")?.getAttribute("data-cursor") ?? "";
      setLabel(lab);
      setHot(!lab && !!t?.closest?.("a,button,[role=button],input,select,textarea,label"));
    };
    const onLeave = () => {
      visible = false;
      if (ring.current) ring.current.style.opacity = "0";
    };
    const tick = () => {
      cx += (x - cx) * 0.18;
      cy += (y - cy) * 0.18;
      if (ring.current) ring.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  if (!enabled) return null;
  const size = label ? 96 : hot ? 52 : 28;
  return (
    <div
      ref={ring}
      aria-hidden
      className="pointer-events-none fixed left-0 top-0 z-[70] opacity-0 transition-opacity duration-300"
      data-no-translate
    >
      <div
        className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-center text-xs font-semibold leading-tight transition-all duration-300 ease-out ${
          label
            ? "border-transparent bg-[#0b1f2a] text-white shadow-[0_10px_30px_-10px_rgba(11,31,42,0.6)]"
            : hot
              ? "border-[#0f7c86]/60 bg-[#0f7c86]/10"
              : "border-[#0f7c86]/50"
        }`}
        style={{ width: size, height: size }}
      >
        {label && <span className="px-2">{label}</span>}
      </div>
    </div>
  );
};
