import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import App from "./App.tsx";
// Eigene Schriften, lokal ausgeliefert (keine Verbindung zu Google Fonts – DSGVO)
import "@fontsource-variable/ibm-plex-sans";
// Nur für die Beispiel-Websites in der Live-Vorschau (werden erst geladen, wenn sie angezeigt werden)
import "@fontsource-variable/bricolage-grotesque/standard.css";
import "@fontsource/instrument-serif/400.css";
import "./index.css";
import { initAnalytics } from "./lib/analytics";

// Google Analytics nur, wenn der Besucher „Statistik“ zugestimmt hat
initAnalytics();

createRoot(document.getElementById("root")!).render(
  <HelmetProvider>
    <App />
  </HelmetProvider>,
);
