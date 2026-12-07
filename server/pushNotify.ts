import type { Env } from "./env";

// Sofort-Benachrichtigung aufs Handy: WhatsApp (Meta Cloud API) und/oder Telegram.
// Wird bei jeder Meldung an den Inhaber mitgeschickt – siehe notifyOwner in server/mail.ts.
// Ohne eingetragene Zugänge passiert nichts (die Website funktioniert dann wie vorher).
const GRAPH = "https://graph.facebook.com/v23.0";

const digits = (value?: string) => (value || "").replace(/[^\d]/g, "");

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

export type PushResult = { channel: string; ok: boolean; error?: string };

// Meta antwortet außerhalb des 24-Stunden-Fensters mit 131047 – das ist der häufigste Stolperstein.
const whatsappHint = (raw: string) =>
  /131047|re-engagement|24 ?hour/i.test(raw)
    ? `${raw} → WhatsApp erlaubt freie Texte nur 24 Stunden nach deiner letzten eigenen Nachricht an die Business-Nummer. Schreib dieser Nummer einmal „Test“, dann kommt die Meldung sofort an – oder hinterlege eine Vorlage (Feld „WhatsApp: Vorlage“).`
    : raw;

export const pushChannels = (env: Env): string[] => {
  const list: string[] = [];
  if (env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_ID) list.push("WhatsApp");
  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) list.push("Telegram");
  return list;
};

export const pushConfigured = (env: Env) => pushChannels(env).length > 0;

/** Wirft nur, wenn gar kein Kanal eingerichtet ist – Fehler einzelner Kanäle stehen im Ergebnis (für den Test-Knopf) */
export const sendPushOrThrow = async (env: Env, subject: string, text: string): Promise<PushResult[]> => {
  const body = clip(`${subject}\n\n${text}`.trim(), 3500);
  const results: PushResult[] = [];

  if (env.WHATSAPP_TOKEN && env.WHATSAPP_PHONE_ID) {
    const to = digits(env.WHATSAPP_TO) || "4915207595260";
    const template = (env.WHATSAPP_TEMPLATE || "").trim();
    // Außerhalb des 24-Stunden-Fensters verlangt WhatsApp eine genehmigte Vorlage mit einer Variablen.
    const payload = template
      ? {
          messaging_product: "whatsapp",
          to,
          type: "template",
          template: {
            name: template,
            language: { code: (env.WHATSAPP_TEMPLATE_LANG || "de").trim() },
            components: [{ type: "body", parameters: [{ type: "text", text: clip(body, 900) }] }],
          },
        }
      : { messaging_product: "whatsapp", to, type: "text", text: { body, preview_url: false } };
    try {
      const res = await fetch(`${GRAPH}/${env.WHATSAPP_PHONE_ID}/messages`, {
        method: "POST",
        headers: { Authorization: `Bearer ${env.WHATSAPP_TOKEN}`, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const answer = await res.text();
      if (!res.ok) throw new Error(`WhatsApp ${res.status}: ${clip(answer, 300)}`);
      results.push({ channel: "WhatsApp", ok: true });
    } catch (err) {
      results.push({ channel: "WhatsApp", ok: false, error: whatsappHint(err instanceof Error ? err.message : String(err)) });
    }
  }

  if (env.TELEGRAM_BOT_TOKEN && env.TELEGRAM_CHAT_ID) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text: body, disable_web_page_preview: true }),
      });
      const answer = await res.text();
      if (!res.ok) throw new Error(`Telegram ${res.status}: ${clip(answer, 300)}`);
      results.push({ channel: "Telegram", ok: true });
    } catch (err) {
      results.push({ channel: "Telegram", ok: false, error: err instanceof Error ? err.message : String(err) });
    }
  }

  if (!results.length) throw new Error("Kein WhatsApp- oder Telegram-Zugang eingetragen");
  return results;
};

/** Best-effort: Fehler werden nur geloggt, damit eine Anfrage nie an der Benachrichtigung scheitert */
export const sendPush = async (env: Env, subject: string, text: string) => {
  if (!pushConfigured(env)) return;
  try {
    const results = await sendPushOrThrow(env, subject, text);
    for (const r of results) if (!r.ok) console.error("Push", r.channel, r.error);
  } catch (err) {
    console.error("Push", err);
  }
};
