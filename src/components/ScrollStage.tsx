import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

// Hülle, die einen Abschnitt beim Scrollen räumlich bewegt: beim Hereinkommen kippt, schwenkt oder
// zoomt er in die Gerade, beim Verlassen neigt er sich leicht nach hinten. Jeder Abschnitt bekommt
// eine eigene Bewegung, damit sich die Seite durchgehend lebendig anfühlt.
// Bei „Bewegung reduzieren“ bleibt alles ruhig.
type Variant = "tilt" | "left" | "right" | "zoom" | "rise";

const ENTER: Record<Variant, { rotateX: number; rotateY: number; x: number; y: number; scale: number }> = {
  tilt: { rotateX: 24, rotateY: 0, x: 0, y: 140, scale: 0.92 },
  left: { rotateX: 6, rotateY: 22, x: -120, y: 60, scale: 0.94 },
  right: { rotateX: 6, rotateY: -22, x: 120, y: 60, scale: 0.94 },
  zoom: { rotateX: 12, rotateY: 0, x: 0, y: 40, scale: 0.78 },
  rise: { rotateX: 0, rotateY: 0, x: 0, y: 200, scale: 1 },
};

export const ScrollStage = ({ children, variant = "tilt" }: { children: ReactNode; variant?: Variant }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const e = ENTER[variant];
  const k = [0, 0.3, 0.8, 1];
  const rotateX = useTransform(p, k, [e.rotateX, 0, 0, -8]);
  const rotateY = useTransform(p, k, [e.rotateY, 0, 0, 0]);
  const x = useTransform(p, k, [e.x, 0, 0, 0]);
  const y = useTransform(p, k, [e.y, 0, 0, -40]);
  const scale = useTransform(p, k, [e.scale, 1, 1, 0.96]);
  const opacity = useTransform(p, [0, 0.18, 0.9, 1], [0.2, 1, 1, 0.6]);
  if (reduce) return <div>{children}</div>;
  return (
    <div ref={ref} style={{ perspective: 1600 }}>
      <motion.div style={{ rotateX, rotateY, x, y, scale, opacity, transformOrigin: "50% 0%" }}>{children}</motion.div>
    </div>
  );
};
