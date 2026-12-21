# PS Professional Solutions – Hinweise für Claude

Der Inhaber (Pankaj) ist kein Entwickler: auf Deutsch, einfach und Schritt für Schritt erklären.

## Plattform-Standard
- **Alle Websites (eigene und Kunden) laufen auf Cloudflare Pages.** Nicht Netlify oder andere Anbieter vorschlagen.
- Code liegt auf GitHub (`wabble1508-dotcom/...`), Cloudflare baut bei jedem Push auf `main` automatisch.
- Domains: Nameserver beim Registrar auf Cloudflare umstellen, danach im Pages-Projekt unter „Custom domains“ verbinden.
  Vorher die DNS-Einträge prüfen, besonders E-Mail (MX, SPF, DKIM wie `strato-dkim-0002._domainkey`, DMARC) – automatische Scans übersehen DKIM-Einträge oft.

## Diese Website
- Frontend: Vite + React + TypeScript + Tailwind (`src/`), 18 Sprachen.
- Backend: Cloudflare Pages Functions (`functions/api/`), gemeinsamer Code in `server/`.
  - `/api/chat` – KI-Livechat (Claude Haiku 5.5), Anweisungen in `server/prompt.ts`
  - `/api/forms`, `/api/slots`, `/api/book`, `/api/admin`
  - `/api/prospects` – Admin-Reiter „Akquise“ (`server/prospects.ts`, `src/components/admin/ProspectsTab.tsx`): Betriebe aus OpenStreetMap (Overpass) suchen, WhatsApp-/Instagram-/E-Mail-Text aus festen Vorlagen in `server/prospects.ts` (keine KI-Kosten), Inhaber sendet selbst; D1-Tabelle `prospects`. Nichts wird automatisch verschickt (UWG §7).
  - Kalender (`server/calendar.ts`): `/api/calendar?key=…` = Abo aller Buchungen (ICS, Schlüssel aus ADMIN_PASSWORD abgeleitet, Link im Admin-Reiter „Termine“); `BUSY_CALENDAR_URL` (Admin → Einstellungen, z. B. iCloud-Link) sperrt belegte Zeiten in `/api/slots` und `/api/book`; Bestätigungs-Mails mit .ics-Anhang.
  - `/api/social` + `/api/social-image` – neueste Instagram-Beiträge (offizielle API, Schlüssel wird in D1-Tabelle `settings` automatisch verlängert, Bilder über eigene Domain). Anzeige: `SocialFeedSection` im Layout vor dem Footer, Zuordnung zu Seiten per Stichwort in `src/lib/socialTopics.ts`; TikTok-Profil-Einbettung erst nach Einwilligung.
  - Instagram-Schlüssel: IG… (Instagram-Login, graph.instagram.com) oder EAA… (Facebook-Login → Seite + verknüpftes IG-Konto werden in `resolveMeta` (`server/social.ts`) ermittelt, graph.facebook.com, Cache `fb_meta`).
  - `/api/instagram-webhook` – Instagram-Autopilot (`server/instagramBot.ts`): KI beantwortet DMs, Kommentar-Stichwörter → automatische DM, Begrüßungsfragen (Ice Breakers); pausiert 12 h, wenn der Inhaber selbst antwortet. Texte in `server/socialConfig.ts`, Verläufe in `chats` (id `ig_<nutzer>`).
  - `/api/social-ai` – KI-Texter für Make.com (Header `x-make-secret`): `captions`, `plan`, `week`, `setup-icebreakers`; `GET ?action=week-cron` (ohne Schlüssel, max. 1× pro 6 Tage) wird sonntags von `.github/workflows/content-woche.yml` aufgerufen. Make-Szenarien und Einrichtung: `social/ANLEITUNG-SOCIAL.md`.
- WebsiteNova-CRM-Anbindung (`server/crm.ts`): Schlüssel `WEBSITENOVA_API_KEY` (Admin → Einstellungen), POST an `https://websitenova.de/api/public/v1/leads`; Akquise (ab „angeschrieben“), Kontakt-/E-Book-Formular, Terminbuchung, neue Instagram-DMs. Fehler blockieren nie.
- Admin-Passwort (`server/adminAuth.ts`): zuerst `ADMIN_PASSWORD` aus Cloudflare; nach „Passwort ändern“ (Admin → Einstellungen) gilt nur noch der PBKDF2-Hash in D1 `settings`/`admin_auth`, dazu ein neuer Zufallsschlüssel (`adminSecret`) für Kalender-Abo-Link und Abmelde-Links (alte Abmelde-Links bleiben gültig).
- Terminbuchung: `/termin` = neutrale Buchungsseite (für Links in Artikeln, Mails, Buttons), `/analyse-bestaetigungen` = „Vielen Dank“ nach Formular (noindex).
- Datenbank: Cloudflare D1, Binding `DB` (Datenbank `ps-website-db`, EU).
- Instagram-/Make-Schlüssel (`INSTAGRAM_TOKEN`, `INSTAGRAM_APP_SECRET`, `INSTAGRAM_VERIFY_TOKEN`, `MAKE_SECRET`) können statt in Cloudflare auch im Admin-Reiter „Social-Media“ eingetragen werden (D1 `settings`, Schlüssel `cfg:<NAME>`, geladen von `functions/api/_middleware.ts`); Cloudflare-Secrets haben Vorrang.
- E-Mail-Versand (`server/mail.ts`): bevorzugt SMTP über das Strato-Postfach mondjal@ps-professional-solutions.de (`server/smtp.ts`, `cloudflare:sockets`, smtp.strato.de:465; Passwort `SMTP_PASSWORD` im Admin → Einstellungen, Test-Knopf dort), sonst Resend.
- Secrets in Cloudflare: `ADMIN_PASSWORD`, `ANTHROPIC_API_KEY`, optional `RESEND_API_KEY`, `NOTIFY_EMAIL`, `MAIL_FROM`, `INSTAGRAM_TOKEN`, `INSTAGRAM_APP_SECRET`, `INSTAGRAM_VERIFY_TOKEN`, `MAKE_SECRET`.
- Live: https://ps-professional-solutions.de (Pages-Projekt `ps-website`, ps-website-dv6.pages.dev). Domain bei Strato registriert, DNS bei Cloudflare.
- Details für den Inhaber: `ANLEITUNG.md`.

## SEO
- `functions/_middleware.ts` setzt Titel, Beschreibung, Canonical, Open-Graph-Tags und JSON-LD pro Seite ins HTML (für Google und Link-Vorschauen), Daten aus `server/seo-meta.json`.
- Nach Änderungen an Seitentiteln/-beschreibungen oder neuen Routen: `npm run build && node tools/seo-snapshot.mjs "$(npm root -g)/playwright"` – aktualisiert `server/seo-meta.json` und `public/sitemap.xml`.
- Unbekannte Adressen liefern Status 404, `/admin` ist noindex.
- Vorschaubilder für geteilte Links: je Seite `public/og/<seite>.jpg` (1200×630), erzeugt mit `node tools/og-images.mjs "$(npm root -g)/playwright"` (Texte/Symbole dort pflegen, danach Snapshot neu erzeugen). Fallback `public/og-image.jpg`.
- Deutsche Google-Titel/-Beschreibungen aller Seiten zentral in `src/lib/seoOverrides.ts` (keine Ranking-Garantien, „kostenlos“ nur ehrlich als 0 € Einrichtung).
- SEO-Landingpages (günstige/kostenlose Website, Webdesign Dortmund, Software-Entwicklung): Inhalte in `src/lib/landingPages.ts`, Vorlage `src/components/SeoLandingPage.tsx`.
- Google Search Console (Domain-Property) und Google Analytics 4 laufen im Konto mondjal@ps-professional-solutions.de. GA4 (Mess-ID `G-TTD23ZTRSQ`, `src/lib/analytics.ts`) lädt nur nach Einwilligung „Statistik“ im Cookie-Banner (`src/lib/consent.ts`, `CookieBanner.tsx`); beim Widerruf werden die `_ga`-Cookies gelöscht. Datenschutzerklärung Abschnitt 4 beschreibt das – bei Änderungen mitpflegen.
- Bilder: große Fotos/Logos als WebP (max. 1600 px, Originale liegen daneben), Bilder unterhalb des sichtbaren Bereichs mit `loading="lazy"`.
- Für KI-Suchmaschinen: Seitentext steht als `<noscript>` im HTML (vom Snapshot erzeugt) und `public/llms.txt` fasst Firma, Preise und Seiten zusammen – bei Preisänderungen mitpflegen.

## Übersetzungen
- Viele Seiten haben Texte nur auf Deutsch/Englisch/Türkisch im Code. Fehlende Übersetzungen ergänzt `src/lib/i18n/overlay.ts` zur Laufzeit aus `src/lib/i18n/dict/<sprache>.json` (Schlüssel = exakt angezeigter deutscher bzw. englischer Text).
- Nach Textänderungen oder neuen Seiten: `npm run build && node tools/i18n-extract.mjs "$(npm root -g)/playwright"` → `tools/i18n-todo/<sprache>.json` listet neue, unübersetzte Texte; diese übersetzen und in die jeweilige `dict/<sprache>.json` eintragen.
- Bereiche mit `data-no-translate` (Chat-Verlauf, Admin) werden nicht angefasst. Impressum/Datenschutz zeigen in Fremdsprachen den Hinweis, dass die deutsche Fassung verbindlich ist.

## Design (nicht nach KI-Vorlage aussehen)
- Regeln aus den Skills frontend-design (Anthropic), Impeccable und Vercel web-design-guidelines: Startseite (live seit Dez. 2026): oben eine 3D-Welt `src/components/world/WorldJourney.tsx` – Bildschirm bleibt stehen, Scrollen fliegt eine Kamera durch den Raum von Station zu Station (Start, Problem, Lösung, App-Prozess, Google, Projekte nur SkyJoin (Matou nicht mehr bewerben), Kunden & Partner als Logo-Wand (Matou als Kunde ja, aber kein Showcase/Werbung), Über mich mit B.A., Zusagen ohne Preise, Kontakt mit Social-Knöpfen; Start hell und kräftig (große fette Navy-Überschrift, Petrol-Kicker als volle Pille, volle Petrol-Buttons, gestrichelte Umlaufbahn mit farbigen Karten nur ab md, auf dem Handy Laufband; keine Zahnräder, nichts blass/durchscheinend), helle und dunkle Räume im Wechsel mit Petrol-Leuchten, jede Station schwenkt beim Ankommen räumlich ein (StationSlot), Problem-Zettel in Tiefe, Leistungen fächern aus einem Stapel; jede Station eigene Raumfarbe in Markenfarben (Petrol #0a5261/#16878b/#2bb3bf, Dunkelblau #283442); Marken-Elemente aus dem Logo in `world/Brand.tsx` (Zahnrad mit Leiterbahnen, Logo-Zeichen `public/media/brand/ps-mark.png`); Inhalte in `world/Stations.tsx`, jede Station einzeln projiziert, damit sich keine 3D-Flächen schneiden; Kamera-Anflug startet nach dem Ladebildschirm über das Ereignis `ps:loaded`; `FitBox` verkleinert jede Station automatisch, wenn sie nicht zwischen Kopfleiste und untere Knöpfe passt (kleine Handys, iPad); Stationen-Leiste rechts nur ab xl als schmale Punkte-Leiste; Umlaufbahn am Start passt sich der Breite an, unter lg Laufband; App-Symbol überall = PS-Logo-Zeichen (`AppIcon`); Seiten-Snapshot nutzt reducedMotion, damit alle Stationen-Texte im HTML landen), danach Kontakt und FAQ. Preise nicht in den Vordergrund stellen. Bisheriger Stand: Startseite im B2B-Stil, komplett hell (Standard ohne `dark`-Klasse, Dunkel nur über den Schalter im Kopf): Kopfbereich mit 3D-Arbeitsplatz aus echten Dingen (Handy mit App, Website, Google-Treffer, SEO-Kurve, App Store; `src/components/three/`, CSS-3D, keine abstrakte Kugel mehr); App-Geschichte `AppStory.tsx` („Vom Chaos zur eigenen App“, 900vh) direkt nach den Leistungen: Problem (verpasste Anrufe, Zettel, nicht bei Google) wird ins Handy gezogen, Code und Test, Prüfung durch Apple, App Store (plus Android), Startbildschirm, Kalender füllt sich; Beispiel-Websites (Live-Vorschau) von der Startseite entfernt; Abschnitte danach bewegen sich beim Scrollen räumlich (`ScrollStage.tsx`, je Abschnitt eigene Variante); WebsiteNova-Abschnitt entfernt; Schriftband `KineticBand.tsx` (läuft mit dem Scrollen), Maus-Ring `CursorFollower.tsx` (Text über `data-cursor`), Portfolio als 3D-Laptop, der beim Scrollen aufklappt; Leistungen mit kleinen Szenen je Hauptleistung (`ServiceScenes.tsx`) und schwebendem 3D-Symbol in der „Außerdem“-Liste; weitere Formen in der Scroll-Reise (`ScrollJourney.tsx`, fester Bühnenbereich, braucht `overflow-x-clip` statt `hidden` im Layout) und im Kennzahlen-Bereich; weiches Scrollen per Lenis nur Startseite/Desktop, `src/hooks/useSmoothScroll.ts`), darunter Live-Website-Vorschau (`LivePreviewSection` in `HeroDemo.tsx`) und Umsatz-Rechner (`PotentialCalculator.tsx`, Anfragen als Formular `potenzial` an `/api/forms`, Werte immer als Schätzung mit Annahmen kennzeichnen).
- Vermeiden: einzelnes Wort in Überschriften kursiv/farbig, Großbuchstaben-Labels über Überschriften, Nummern 01/02/03 ohne echte Reihenfolge, Mittelpunkt-Listen „A · B · C“, „→“ an Buttons, Einblenden jedes Abschnitts (`FadeIn` ist bewusst ohne Animation), gleiche Hover-Effekte auf allen Karten.
- Schrift lokal: IBM Plex Sans (Überschriften und Text); Bricolage/Instrument Serif nur für die Beispiel-Websites in der Live-Vorschau. Logo-Laufbänder auf weißer Fläche (Inline-Style, weil `.dark .bg-white` sonst abgedunkelt wird), Logos ohne Rahmen. Glas-Optik über `.glass` in `src/index.css`. `prefers-reduced-motion` immer beachten.

## KI-Kosten
- Alle KI-Aufrufe (Chat, Instagram, Akquise, E-Mail-Strecken, Social-KI) nutzen `claude-haiku-5-5` mit `effort: "low"` – nicht auf teurere Modelle umstellen, der Inhaber zahlt per Guthaben.

## Prüfen vor dem Push
- `npm run build` und `npx tsc -p functions/tsconfig.json`
