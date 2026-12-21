// Marken-Elemente aus dem PS-Logo: Zahnrad mit Leiterbahnen, Petrol-Verlauf, Logo-Zeichen.
export const BRAND = {
  navy: "#283442",
  deep: "#0a5261",
  teal: "#16878b",
  light: "#2bb3bf",
  mark: "/media/brand/ps-mark.webp",
};

// Zahnrad-Umriss als SVG-Pfad (Zähne gleichmäßig verteilt)
const gearPath = (teeth: number, rOut: number, rIn: number, cx = 100, cy = 100) => {
  const pts: string[] = [];
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const seq: [number, number][] = [
      [rIn, a],
      [rOut, a + step * 0.12],
      [rOut, a + step * 0.42],
      [rIn, a + step * 0.54],
    ];
    seq.forEach(([r, t]) => pts.push(`${(cx + r * Math.cos(t)).toFixed(1)},${(cy + r * Math.sin(t)).toFixed(1)}`));
  }
  return `M${pts.join("L")}Z`;
};
const GEAR = gearPath(12, 96, 82);

// Zahnrad mit Leiterbahnen wie im Logo
export const BrandGear = ({ size = 200, className = "", stroke = BRAND.teal, opacity = 1, id = "g" }: { size?: number; className?: string; stroke?: string; opacity?: number; id?: string }) => (
  <svg width={size} height={size} viewBox="0 0 200 200" className={className} style={{ opacity }} aria-hidden>
    <defs>
      <linearGradient id={`bg-${id}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={BRAND.deep} />
        <stop offset="1" stopColor={BRAND.light} />
      </linearGradient>
    </defs>
    <path d={GEAR} fill="none" stroke={stroke === "grad" ? `url(#bg-${id})` : stroke} strokeWidth="6" strokeLinejoin="round" />
    <circle cx="100" cy="100" r="62" fill="none" stroke={stroke === "grad" ? `url(#bg-${id})` : stroke} strokeWidth="3" />
    {/* Leiterbahnen */}
    <g fill="none" stroke={stroke === "grad" ? `url(#bg-${id})` : stroke} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M100 40 V72 L118 90 H140" />
      <path d="M70 60 V84 L86 100 V128" />
      <path d="M128 64 L140 76" />
      <path d="M100 160 V126 L120 106" />
      <path d="M62 112 H82 L94 124" />
    </g>
    <g fill={stroke === "grad" ? `url(#bg-${id})` : stroke}>
      {[
        [100, 40],
        [140, 90],
        [70, 60],
        [86, 128],
        [140, 76],
        [100, 160],
        [120, 106],
        [62, 112],
        [94, 124],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" />
      ))}
    </g>
  </svg>
);

// Kleines Marken-Zeichen vor Abschnitts-Hinweisen
export const MiniGear = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 200 200" className={`inline-block h-3.5 w-3.5 ${className}`} aria-hidden>
    <path d={GEAR} fill="currentColor" />
    <circle cx="100" cy="100" r="42" fill="white" />
  </svg>
);
