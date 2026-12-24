import type { Ctx } from "../server/env";
import SEO_META from "../server/seo-meta.json";
import { articleHtml, articleSchema, getArticle } from "../server/articles";

// Gibt jeder Unterseite schon im ersten HTML ihren Titel, ihre Beschreibung und ihr
// Vorschaubild mit. Google, WhatsApp, Facebook & Co. sehen so die richtigen Angaben,
// auch ohne JavaScript auszuführen. Die Daten erzeugt tools/seo-snapshot.mjs.
type Meta = { title: string; description: string; robots: string; image: string; schemas: string[]; content?: string };
const META = SEO_META as Record<string, Meta>;
const DOMAIN = "https://ps-professional-solutions.de";
const DEFAULT_IMAGE = `${DOMAIN}/og-image.jpg`;

// Kontaktwege und Anfrageformular für Besucher und Programme ohne JavaScript
// (das Formular schickt an /api/forms und leitet danach zur Terminbuchung weiter)
const CONTACT_HTML = `<h2>Kontakt</h2>
<p><a href="#kontakt">Angebot anfragen</a> · <a href="/termin">Termin buchen</a></p>
<p>Telefon: <a href="tel:+4915207595260">+49 152 0759 5260</a> · E-Mail: <a href="mailto:info@ps-professional-solutions.de">info@ps-professional-solutions.de</a> · <a href="https://wa.me/4915207595260">WhatsApp</a></p>
<form id="kontakt" method="post" action="/api/forms">
<input type="hidden" name="form" value="kontakt">
<label>Name <input name="first_name" required autocomplete="name"></label>
<label>E-Mail <input name="email" type="email" required autocomplete="email"></label>
<label>Telefon <input name="phone" type="tel" autocomplete="tel"></label>
<label>Anliegen <select name="topic"><option value="website">Website</option><option value="app">App-Entwicklung</option><option value="software">Software-Entwicklung</option><option value="chat">KI-Live-Chat</option><option value="telefon">KI-Telefonassistent</option><option value="sonstiges">Sonstiges</option></select></label>
<button type="submit">Angebot anfragen</button>
</form>`;

// Seitenstruktur für Suchmaschinen und KI-Crawler ohne JavaScript.
// Kopfzeile und Fußzeile entstehen sonst erst im Browser: im ausgelieferten HTML hatte eine
// Unterseite dadurch praktisch keinen eingehenden Link (nur /termin), und 25 von 37 Seiten
// waren allein über die Sitemap erreichbar. Diese Links stehen im <noscript>-Block und sind
// für Besucher mit JavaScript unsichtbar.
const SITE_NAV: { heading: string; links: [string, string][] }[] = [
  {
    heading: "Leistungen",
    links: [
      ["/webseiten", "Website erstellen lassen"],
      ["/app-entwicklung", "App-Entwicklung"],
      ["/software-entwicklung", "Software-Entwicklung"],
      ["/ki-telefon-assistent", "KI-Telefonassistent"],
      ["/ki-live-chat", "KI-Live-Chat"],
      ["/intelligente-termin-automation", "Online-Terminbuchung"],
      ["/google-business-optimierung", "Google-Unternehmensprofil"],
      ["/all-in-one-dashboard", "CRM & Dashboard"],
    ],
  },
  {
    heading: "Branchen",
    links: [
      ["/handwerker", "Website für Handwerker"],
      ["/beautysalon", "Friseure & Beautysalons"],
      ["/gesundheitswesen", "Arztpraxen & Therapie"],
      ["/gastronomie", "Gastronomie & Restaurants"],
      ["/kfz-zulassung", "Kfz-Zulassung"],
      ["/vereine", "Vereine"],
      ["/bildung", "Bildung & Nachhilfe"],
      ["/textil", "Textil & Merch"],
      ["/schneiderei", "Schneiderei & Atelier"],
      ["/festivals", "Festivals & Events"],
    ],
  },
  {
    heading: "Standort",
    links: [
      ["/webdesign-dortmund", "Webdesign Dortmund"],
      ["/webdesign-ruhrgebiet", "Webdesign Ruhrgebiet"],
      ["/guenstige-website", "Günstige Website"],
      ["/kostenlose-website", "Kostenlose Website"],
    ],
  },
  {
    heading: "Preise & Produkte",
    links: [
      ["/preise", "Preise & Pakete"],
      ["/nfc-karten", "NFC-Bewertungskarten"],
      ["/design-druck", "Design & Druck"],
    ],
  },
  {
    heading: "Unternehmen",
    links: [
      ["/ueber-uns", "Über uns"],
      ["/erfolgsgeschichten", "Referenzen & Fallstudien"],
      ["/ablauf", "Ablauf der Zusammenarbeit"],
      ["/karriere", "Karriere"],
      ["/integrationen", "Integrationen"],
      ["/ki-lexikon", "KI-Lexikon"],
      ["/magazin", "Magazin"],
      ["/termin", "Termin buchen"],
    ],
  },
];

const PAGE_LABELS: Record<string, string> = {};
for (const group of SITE_NAV) for (const [to, label] of group.links) PAGE_LABELS[to] = label;

const OTHER_LABELS: Record<string, string> = {
  "/": "Startseite",
  "/info": "Impressum",
  "/datenschutz": "Datenschutz",
  "/agb": "AGB",
  "/analyse-bestaetigungen": "Anfrage bestätigt",
};

// Gleiche Angaben wie im Impressum – hilft Google, Firma und Adresse eindeutig zuzuordnen
const SITE_FOOTER = `<footer>
<h2>PS Professional Solutions</h2>
<p>Webdesign, App- und Software-Entwicklung aus Dortmund · Inhaber: Pankaj Mondjal · Lindenhorster Str. 185 · 44339 Dortmund</p>
<p><a href="/info">Impressum</a> · <a href="/datenschutz">Datenschutz</a> · <a href="/agb">AGB</a> · <a href="/ueber-uns">Über uns</a> · <a href="/preise">Preise</a> · <a href="/magazin">Magazin</a> · <a href="/termin">Termin buchen</a></p>
</footer>`;

const ORG_SCHEMA = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": `${DOMAIN}/#organization`,
  name: "PS Professional Solutions",
  url: `${DOMAIN}/`,
  image: DEFAULT_IMAGE,
  logo: `${DOMAIN}/media/vibe.filesafe.space/1778931020193405557/attachments/98e2f944-6284-4364-828f-058da15e3823.png`,
  telephone: "+4915207595260",
  email: "info@ps-professional-solutions.de",
  founder: { "@type": "Person", name: "Pankaj Mondjal" },
  address: {
    "@type": "PostalAddress",
    streetAddress: "Lindenhorster Str. 185",
    postalCode: "44339",
    addressLocality: "Dortmund",
    addressCountry: "DE",
  },
  geo: { "@type": "GeoCoordinates", latitude: 51.5381, longitude: 7.4378 },
  areaServed: [
    { "@type": "City", name: "Dortmund" },
    { "@type": "AdministrativeArea", name: "Ruhrgebiet" },
    { "@type": "Country", name: "Deutschland" },
  ],
  priceRange: "€",
  sameAs: [
    "https://www.instagram.com/ps_professional_solutions/",
    "https://www.tiktok.com/@psprofessional.solutions",
  ],
});

const WEBSITE_SCHEMA = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${DOMAIN}/#website`,
  url: `${DOMAIN}/`,
  name: "PS Professional Solutions",
  inLanguage: "de-DE",
  publisher: { "@id": `${DOMAIN}/#organization` },
});

const esc = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// data-rh: so übernimmt react-helmet diese Angaben im Browser, statt sie doppelt anzulegen
const tag = (name: string, attrs: Record<string, string>) =>
  `<${name} data-rh="true" ${Object.entries(attrs)
    .map(([k, v]) => `${k}="${esc(v)}"`)
    .join(" ")}>`;

type Crumb = { name: string; url: string };

const breadcrumbTrail = (path: string, fallbackLabel: string): Crumb[] => {
  if (path === "/") return [];
  if (path.startsWith("/magazin/")) {
    return [
      { name: "Startseite", url: "/" },
      { name: "Magazin", url: "/magazin" },
      { name: fallbackLabel, url: path },
    ];
  }
  const label = PAGE_LABELS[path] || OTHER_LABELS[path] || fallbackLabel;
  if (!label) return [];
  return [
    { name: "Startseite", url: "/" },
    { name: label, url: path },
  ];
};

const breadcrumbSchema = (trail: Crumb[]) =>
  trail.length < 2
    ? ""
    : JSON.stringify({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: trail.map((crumb, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: crumb.name,
          item: `${DOMAIN}${crumb.url}`,
        })),
      });

const siteNavHtml = () =>
  `<nav aria-label="Hauptnavigation">${SITE_NAV.map(
    (group) =>
      `<h2>${esc(group.heading)}</h2><ul>${group.links
        .map(([to, label]) => `<li><a href="${to}">${esc(label)}</a></li>`)
        .join("")}</ul>`,
  ).join("")}</nav>`;

const breadcrumbHtml = (trail: Crumb[]) =>
  trail.length < 2
    ? ""
    : `<nav aria-label="Brotkrümelnavigation"><ol>${trail
        .map((crumb, i) =>
          i === trail.length - 1
            ? `<li><span>${esc(crumb.name)}</span></li>`
            : `<li><a href="${crumb.url}">${esc(crumb.name)}</a></li>`,
        )
        .join("")}</ol></nav>`;

const headFor = (path: string, m: Meta, trail: Crumb[]) => {
  const url = `${DOMAIN}${path}`;
  const image = m.image || DEFAULT_IMAGE;
  const crumb = breadcrumbSchema(trail);
  const schemas = [...(Array.isArray(m.schemas) ? m.schemas : []), ORG_SCHEMA, WEBSITE_SCHEMA];
  if (crumb) schemas.push(crumb);
  return [
    tag("meta", { name: "description", content: m.description }),
    tag("meta", { name: "robots", content: m.robots }),
    tag("link", { rel: "canonical", href: url }),
    tag("meta", { property: "og:title", content: m.title }),
    tag("meta", { property: "og:description", content: m.description }),
    tag("meta", { property: "og:type", content: path === "/" ? "website" : "article" }),
    tag("meta", { property: "og:url", content: url }),
    tag("meta", { property: "og:image", content: image }),
    tag("meta", { property: "og:image:width", content: "1200" }),
    tag("meta", { property: "og:image:height", content: "630" }),
    tag("meta", { property: "og:site_name", content: "PS Professional Solutions" }),
    tag("meta", { property: "og:locale", content: "de_DE" }),
    tag("meta", { name: "twitter:card", content: "summary_large_image" }),
    tag("meta", { name: "twitter:title", content: m.title }),
    tag("meta", { name: "twitter:description", content: m.description }),
    tag("meta", { name: "twitter:image", content: image }),
    ...schemas.map((s) => `<script data-rh="true" type="application/ld+json">${s.replace(/</g, "\\u003c")}</script>`),
  ].join("\n    ");
};

// Alte Adressen der früheren Website (noch bei Google bekannt) dauerhaft umleiten
const OLD_PATHS: Record<string, string> = {
  "/home": "/",
  "/funnel": "/",
  "/agentur": "/ueber-uns",
  "/potenzial-check": "/termin",
};

export const onRequest = async ({ request, env, next }: Ctx & { next: () => Promise<Response> }) => {
  const url = new URL(request.url);

  // Eine Adresse pro Seite: www und Schrägstrich am Ende dauerhaft (301) umleiten, statt
  // dieselbe Seite doppelt auszuliefern. Vorher antworteten beide Varianten mit 200.
  if (request.method === "GET" || request.method === "HEAD") {
    if (url.hostname.startsWith("www.")) {
      const clean = new URL(request.url);
      clean.hostname = url.hostname.slice(4);
      return Response.redirect(clean.toString(), 301);
    }
    if (url.pathname.length > 1 && url.pathname.endsWith("/") && !url.pathname.startsWith("/api/")) {
      const clean = new URL(request.url);
      clean.pathname = url.pathname.replace(/\/+$/, "");
      return Response.redirect(clean.toString(), 301);
    }
  }

  const target = OLD_PATHS[new URL(request.url).pathname.replace(/\/+$/, "")];
  if (target) return Response.redirect(new URL(target, request.url).toString(), 301);
  const response = await next();
  if (request.method !== "GET" || url.pathname.startsWith("/api/")) return response;
  if (!(response.headers.get("content-type") || "").includes("text/html")) return response;

  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
  if (path === "/admin") {
    const res = new Response(response.body, response);
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
    return res;
  }

  let meta = META[path];
  // Magazin-Artikel aus der Datenbank: Titel, Beschreibung, Artikel- und FAQ-Daten direkt im HTML
  const articleMatch = path.match(/^\/magazin\/([a-z0-9-]{3,90})$/);
  if (!meta && articleMatch) {
    const a = await getArticle(env, articleMatch[1]).catch(() => null);
    if (a && a.status === "live") {
      meta = { title: `${a.title} | PS Professional Solutions`, description: a.description, robots: "index, follow", image: "", schemas: articleSchema(a), content: articleHtml(a) };
    }
  }
  // Unbekannte Adressen: Seite trotzdem zeigen (React zeigt „nicht gefunden“), aber mit Status 404
  const res = new Response(response.body, { status: meta ? response.status : 404, headers: response.headers });
  if (!meta) {
    res.headers.set("X-Robots-Tag", "noindex");
    return res;
  }

  const breadcrumbLabel = (meta.title || "").split(" | ")[0];
  const trail = breadcrumbTrail(path, breadcrumbLabel);

  return new HTMLRewriter()
    .on("title", {
      element(el) {
        el.setInnerContent(meta.title);
      },
    })
    .on("head", {
      element(el) {
        el.append(headFor(path, meta, trail), { html: true });
        // Land des Besuchers (von Cloudflare, nur Ländercode, nichts wird gespeichert) – für die automatische Sprachwahl
        const country = String((request as unknown as { cf?: { country?: string } }).cf?.country || "").replace(/[^A-Z]/g, "").slice(0, 2);
        if (country) el.append(`<meta name="ps-country" content="${country}">`, { html: true });
      },
    })
    // Navigation, Breadcrumbs und Fußzeile als echte Links für Crawler ohne JavaScript
    // (Browser mit JavaScript sehen weiterhin nur die React-Oberfläche)
    .on("body", {
      element(el) {
        el.prepend(
          `<noscript>${siteNavHtml()}${breadcrumbHtml(trail)}${meta.content || ""}${CONTACT_HTML}${SITE_FOOTER}</noscript>`,
          { html: true },
        );
      },
    })
    .transform(res);
};
