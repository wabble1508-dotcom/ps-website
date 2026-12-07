import type { D1Database } from "@cloudflare/workers-types";

// Einstellungen aus Cloudflare (Pages → Settings → Variables and Secrets / Bindings)
export type Env = {
  DB: D1Database;
  ANTHROPIC_API_KEY: string;
  ADMIN_PASSWORD: string;
  RESEND_API_KEY?: string;
  /** Passwort des Postfachs mondjal@ps-professional-solutions.de (Strato oder IONOS) – E-Mails gehen dann direkt von dort raus */
  SMTP_PASSWORD?: string;
  /** Postfach-Adresse für die Anmeldung (Standard: mondjal@ps-professional-solutions.de) */
  SMTP_USER?: string;
  /** Mailserver, z. B. smtp.ionos.de (ohne Angabe werden Strato und IONOS probiert) */
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  NOTIFY_EMAIL?: string;
  MAIL_FROM?: string;
  /** WhatsApp Business (Meta Cloud API) für Sofort-Meldungen aufs Handy */
  WHATSAPP_TOKEN?: string;
  WHATSAPP_PHONE_ID?: string;
  /** Handynummer für die Meldungen, z. B. 4915207595260 */
  WHATSAPP_TO?: string;
  /** Genehmigte Nachrichtenvorlage mit einer Variablen (nötig außerhalb des 24-Stunden-Fensters) */
  WHATSAPP_TEMPLATE?: string;
  WHATSAPP_TEMPLATE_LANG?: string;
  ANTHROPIC_BASE_URL?: string;
  /** Instagram-Zugangsschlüssel (Instagram API mit Instagram-Login), wird automatisch verlängert */
  INSTAGRAM_TOKEN?: string;
  /** Privater Link eines freigegebenen Kalenders (z. B. iCloud), dessen Termine Buchungszeiten blockieren */
  BUSY_CALENDAR_URL?: string;
  /** „Instagram-App-Geheimschlüssel“ aus dem Meta-Entwicklerportal – prüft, dass Webhooks echt von Instagram kommen */
  INSTAGRAM_APP_SECRET?: string;
  /** Selbst ausgedachtes Wort, das du im Meta-Portal beim Webhook als „Verify Token“ einträgst */
  INSTAGRAM_VERIFY_TOKEN?: string;
  /** Geheimer Schlüssel für Make.com-Aufrufe an /api/social-ai */
  MAKE_SECRET?: string;
  /** API-Schlüssel aus WebsiteNova (Einstellungen → API-Schlüssel) – Interessenten landen automatisch im CRM */
  WEBSITENOVA_API_KEY?: string;
  /** Adresse von WebsiteNova (Standard: https://websitenova.de) */
  WEBSITENOVA_URL?: string;
};

export type Ctx = { request: Request; env: Env };
