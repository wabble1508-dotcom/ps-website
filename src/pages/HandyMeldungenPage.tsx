import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type ConfigItem = { id: string; name: string; set: boolean; inAdmin: boolean };
type PushResult = { channel: string; ok: boolean; error?: string };

const PW_KEY = "admin-pw";

// Eigene, kurze Seite nur für die Meldungen aufs Handy. Bewusst getrennt vom großen
// Admin-Bereich, damit zwischen den vielen Einstellungen nichts gesucht werden muss.
const FIELDS: { name: string; label: string; hint: string; placeholder: string }[] = [
  {
    name: "WHATSAPP_TOKEN",
    label: "WhatsApp: Zugangsschlüssel",
    hint: "business.facebook.com → WhatsApp Manager → „API-Einrichtung“ → dauerhafter Schlüssel (beginnt mit EAA…).",
    placeholder: "EAA…",
  },
  {
    name: "WHATSAPP_PHONE_ID",
    label: "WhatsApp: Nummern-ID",
    hint: "Im WhatsApp Manager unter „Telefonnummern“ steht neben deiner Nummer eine lange Ziffernfolge – das ist die Nummern-ID.",
    placeholder: "z. B. 123456789012345",
  },
  {
    name: "WHATSAPP_TO",
    label: "Deine Handynummer für die Meldungen",
    hint: "Mit Ländervorwahl, ohne + und ohne Leerzeichen.",
    placeholder: "4915207595260",
  },
  {
    name: "WHATSAPP_TEMPLATE",
    label: "Vorlage (optional)",
    hint: "Nur nötig, wenn Meldungen auch nach 24 Stunden Pause ankommen sollen: Vorlage „Utility“ mit einer Variablen {{1}} anlegen und den Namen hier eintragen.",
    placeholder: "z. B. neue_anfrage",
  },
];

export const HandyMeldungenPage = () => {
  const [password, setPassword] = useState(() => {
    try {
      return sessionStorage.getItem(PW_KEY) || "";
    } catch {
      return "";
    }
  });
  const [input, setInput] = useState("");
  const [items, setItems] = useState<ConfigItem[]>([]);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = async () => {
    if (!password) return;
    try {
      const res = await fetch("/api/admin?type=config", { headers: { Authorization: `Bearer ${password}` } });
      if (res.status === 401) {
        setError("Das Passwort stimmt nicht.");
        setPassword("");
        return;
      }
      const data = await res.json();
      setItems((data.items || []) as ConfigItem[]);
      setError("");
    } catch {
      setError("Daten konnten nicht geladen werden.");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [password]);

  const save = async (name: string) => {
    const value = drafts[name]?.trim();
    if (!value) return;
    setSaved("");
    setError("");
    const res = await fetch("/api/admin?type=config", {
      method: "POST",
      headers: { Authorization: `Bearer ${password}`, "Content-Type": "application/json" },
      body: JSON.stringify({ name, value }),
    });
    if (!res.ok) {
      setError((await res.json().catch(() => ({}))).error || "Speichern hat nicht geklappt.");
      return;
    }
    setDrafts((d) => ({ ...d, [name]: "" }));
    setSaved(name);
    load();
  };

  const test = async () => {
    setMessage("Sende …");
    const r = await fetch("/api/admin?type=pushtest", { headers: { Authorization: `Bearer ${password}` } })
      .then((x) => x.json().catch(() => ({ ok: false, error: "Unlesbare Antwort" })))
      .catch(() => ({ ok: false, error: "Verbindung fehlgeschlagen" }));
    const lines = ((r.results || []) as PushResult[])
      .map((x) => `${x.ok ? "✅" : "❌"} ${x.channel}${x.error ? `: ${x.error}` : ""}`)
      .join("\n");
    setMessage(r.ok ? `✅ Nachricht verschickt.\n${lines}` : `❌ ${r.error || lines}`);
  };

  const isSet = (name: string) => Boolean(items.find((i) => i.name === name)?.set);

  if (!password) {
    return (
      <div className="min-h-screen bg-muted/40" data-no-translate>
        <Helmet>
          <title>Meldungen aufs Handy – PS Professional Solutions</title>
          <meta name="robots" content="noindex,nofollow" />
        </Helmet>
        <div className="mx-auto max-w-md px-4 py-16">
          <h1 className="mb-4 text-2xl font-bold text-primary">Meldungen aufs Handy</h1>
          <form
            className="flex flex-col gap-3 rounded-xl bg-background p-6 shadow"
            onSubmit={(e) => {
              e.preventDefault();
              try {
                sessionStorage.setItem(PW_KEY, input);
              } catch {
                // ignorieren
              }
              setPassword(input);
              setInput("");
            }}
          >
            <label className="font-medium">Admin-Passwort</label>
            <Input type="password" value={input} onChange={(e) => setInput(e.target.value)} autoFocus />
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit">Anmelden</Button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/40" data-no-translate>
      <Helmet>
        <title>Meldungen aufs Handy – PS Professional Solutions</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      <div className="mx-auto max-w-2xl px-4 py-12">
        <h1 className="text-2xl font-bold text-primary">📱 Meldungen aufs Handy</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Jede Anfrage über die Website – auch aus dem Website-Check – geht zusätzlich per WhatsApp aufs Handy, sobald die
          drei Felder unten gespeichert sind. Fehlt etwas, sagt der Test-Knopf genau, was.
        </p>
        {error && <p className="mt-3 text-sm text-destructive">{error}</p>}

        <div className="mt-6 flex flex-col gap-3">
          {FIELDS.map((f) => (
            <div key={f.name} className="flex flex-col gap-2 rounded-xl bg-background p-4 shadow">
              <p className="font-semibold">
                {isSet(f.name) ? "✅" : "❌"} {f.label}
                <span className="text-sm font-normal text-muted-foreground">
                  {" "}
                  · {isSet(f.name) ? "eingetragen" : "fehlt noch"}
                </span>
              </p>
              <p className="text-sm text-muted-foreground">{f.hint}</p>
              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  save(f.name);
                }}
              >
                <Input
                  type="password"
                  autoComplete="off"
                  placeholder={isSet(f.name) ? "Neuen Wert einfügen, um ihn zu ersetzen" : f.placeholder}
                  value={drafts[f.name] || ""}
                  onChange={(e) => setDrafts((d) => ({ ...d, [f.name]: e.target.value }))}
                />
                <Button type="submit">Speichern</Button>
              </form>
              {saved === f.name && <p className="text-sm text-green-700">Gespeichert ✔</p>}
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-col gap-2 rounded-xl bg-background p-4 shadow">
          <p className="font-semibold">Test-Nachricht</p>
          <p className="text-sm text-muted-foreground">
            Schickt eine echte WhatsApp-Nachricht an deine Nummer. Kommt nichts an, steht hier die Meldung von Meta im
            Klartext.
          </p>
          <Button variant="outline" className="self-start" onClick={test}>
            Test-Nachricht senden
          </Button>
          {message && <p className="text-sm whitespace-pre-wrap">{message}</p>}
        </div>

        <p className="mt-6 text-xs text-muted-foreground">
          Hinweis von WhatsApp: freie Texte sind nur 24 Stunden nach deiner letzten eigenen Nachricht an die
          Business-Nummer erlaubt. Schreib ihr einmal „Test“ – oder trage oben eine genehmigte Vorlage ein.
        </p>
      </div>
    </div>
  );
};

export default HandyMeldungenPage;
