import { useEffect, useState, type ReactNode } from "react";

// Auf Handy/iPad werden Teile unterhalb der 3D-Welt (Kontakt, FAQ, Instagram, Fußzeile, Chat …) erst aufgebaut, wenn
// der Ladebildschirm verschwindet – und dann nacheinander (delay), damit das iPhone nie lange blockiert ist.
// Vorher sind sie ohnehin unsichtbar. Suchmaschinen-Bots, Computer und Aufrufe mit Sprungmarke (#faqs) bekommen
// alles sofort.
const DEFER =
  typeof window !== "undefined" &&
  window.matchMedia("(hover: none), (pointer: coarse)").matches &&
  !/bot|crawl|spider|slurp|facebookexternalhit|whatsapp|preview/i.test(navigator.userAgent) &&
  !location.hash;

export const AfterLoad = ({ children, delay = 0 }: { children: ReactNode; delay?: number }) => {
  const [ok, setOk] = useState(() => !DEFER || !!(window as unknown as { __psLoaded?: boolean }).__psLoaded);
  useEffect(() => {
    if (ok) return;
    let t = 0;
    const go = () => {
      t = window.setTimeout(() => setOk(true), 120 + delay);
    };
    if ((window as unknown as { __psLoaded?: boolean }).__psLoaded) go();
    else window.addEventListener("ps:loaded", go, { once: true });
    // Sicherheitsnetz, falls das Startsignal ausbleibt (z. B. Unterseite ohne Ladebildschirm)
    const fallback = window.setTimeout(() => setOk(true), 9000 + delay);
    return () => {
      window.removeEventListener("ps:loaded", go);
      window.clearTimeout(t);
      window.clearTimeout(fallback);
    };
  }, [ok, delay]);
  return ok ? <>{children}</> : null;
};
