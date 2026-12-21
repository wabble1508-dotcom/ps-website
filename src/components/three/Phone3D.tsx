import type { ReactNode } from "react";
import { motion, type MotionValue } from "framer-motion";

// Handy mit echter Dicke (gestapelte Ebenen), damit es beim Drehen wie ein Gegenstand wirkt.
// Größe über width (px), Seitenverhältnis 9:19.
export const Phone3D = ({
  width = 220,
  rotateX,
  rotateY,
  rotateZ,
  children,
  className = "",
}: {
  width?: number;
  rotateX?: MotionValue<number> | number;
  rotateY?: MotionValue<number> | number;
  rotateZ?: MotionValue<number> | number;
  children: ReactNode;
  className?: string;
}) => {
  const height = Math.round(width * 2.05);
  const radius = Math.round(width * 0.16);
  const depth = Math.max(8, Math.round(width * 0.05));
  return (
    <motion.div
      className={`relative [transform-style:preserve-3d] ${className}`}
      style={{ width, height, rotateX, rotateY, rotateZ }}
    >
      {/* Gehäuse-Kanten: mehrere Ebenen nach hinten */}
      {Array.from({ length: depth }).map((_, i) => (
        <div
          key={i}
          className="absolute inset-0"
          style={{
            borderRadius: radius,
            transform: `translateZ(${-i - 1}px)`,
            background: i === depth - 1 ? "#1d262c" : i % 3 === 0 ? "#3a464d" : "#2b353b",
          }}
        />
      ))}
      {/* Rückseite mit Kamera */}
      <div
        className="absolute inset-0 [backface-visibility:hidden]"
        style={{ borderRadius: radius, transform: `translateZ(${-depth - 1}px) rotateY(180deg)`, background: "linear-gradient(145deg,#2f3b42,#151c20)" }}
      >
        <div className="absolute left-[10%] top-[5%] h-[18%] w-[38%] rounded-[30%] bg-[#0d1316] shadow-inner" />
      </div>
      {/* Vorderseite */}
      <div
        className="absolute inset-0 overflow-hidden border-[6px] border-[#0d1316] bg-white [backface-visibility:hidden]"
        style={{ borderRadius: radius, transform: "translateZ(1px)" }}
      >
        <div className="absolute left-1/2 top-2 z-20 h-[3.2%] w-[30%] -translate-x-1/2 rounded-full bg-[#0d1316]" />
        {children}
        {/* Glanz */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent" />
      </div>
    </motion.div>
  );
};

// Flache Karte, die im 3D-Raum schwebt (sanftes Auf und Ab).
export const FloatCard = ({
  children,
  z = 0,
  x = 0,
  y = 0,
  delay = 0,
  className = "",
  float = true,
  layer = 0,
  style,
}: {
  children: ReactNode;
  z?: number | MotionValue<number>;
  x?: number;
  y?: number;
  delay?: number;
  className?: string;
  float?: boolean;
  /** Zeichenreihenfolge (höher = weiter vorn), falls der Browser die Tiefe nicht selbst sortiert */
  layer?: number;
  style?: Record<string, unknown>;
}) => (
  // x/y: Abstand von der Mitte in Prozent der Bühne
  <motion.div className="absolute [transform-style:preserve-3d]" style={{ left: `${50 + x}%`, top: `${50 + y}%`, z, zIndex: 100 + layer, ...style }}>
    <div className="-translate-x-1/2 -translate-y-1/2">
      <motion.div
        animate={float ? { y: [0, -10, 0] } : undefined}
        transition={float ? { duration: 5 + delay, repeat: Infinity, ease: "easeInOut", delay } : undefined}
        className={`rounded-2xl border border-white/80 bg-white/90 shadow-[0_30px_60px_-28px_rgba(11,31,42,0.55)] backdrop-blur ${className}`}
      >
        {children}
      </motion.div>
    </div>
  </motion.div>
);
