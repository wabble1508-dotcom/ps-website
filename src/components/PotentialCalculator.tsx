import { useId, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Briefcase, Check, Copy, HardHat, Stethoscope, Store } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

// Umsatz- & Zeitersparnis-Rechner für Betriebe (KMU). Alle Werte sind Schätzungen auf Basis der
// unten genannten Annahmen – deshalb steht das auch so im Rechner (keine Umsatzgarantie, UWG).

const BRANCHES = [
  { id: "handwerk", label: "Handwerk & Bau", icon: HardHat, conv: 0.02, close: 0.3 },
  { id: "dienstleistung", label: "Dienstleistung & Beratung", icon: Briefcase, conv: 0.015, close: 0.2 },
  { id: "praxis", label: "Praxis & Gesundheit", icon: Stethoscope, conv: 0.03, close: 0.5 },
  { id: "gewerbe", label: "Lokales Gewerbe", icon: Store, conv: 0.025, close: 0.35 },
] as const;

const WEEKS_PER_MONTH = 4.33;
const CONVERSION_UPLIFT = 0.015; // +1,5 Prozentpunkte
const AI_CATCH_RATE = 0.8; // 80 % der verpassten Anfragen
const MINUTES_PER_REQUEST = 6; // Zeit für Rückruf, Terminabstimmung, Notizen

const eur = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const num = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 });
const num1 = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 1 });

const SliderRow = ({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}) => {
  const id = useId();
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label id={id} className="text-sm font-medium text-slate-700">
          {label}
        </label>
        <span className="text-base font-semibold tabular-nums text-slate-900">{display}</span>
      </div>
      <Slider
        aria-labelledby={id}
        className="mt-3"
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => onChange(v)}
      />
      <div className="mt-1.5 flex justify-between text-xs tabular-nums text-slate-500">
        <span>{num.format(min)}</span>
        <span>{num.format(max)}</span>
      </div>
    </div>
  );
};

export const PotentialCalculator = () => {
  const [branchId, setBranchId] = useState<(typeof BRANCHES)[number]["id"]>("handwerk");
  const [visitors, setVisitors] = useState(1500);
  const [value, setValue] = useState(800);
  const [missed, setMissed] = useState(8);
  const [web, setWeb] = useState(true);
  const [ai, setAi] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", company: "", phone: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [copied, setCopied] = useState(false);

  const branch = BRANCHES.find((b) => b.id === branchId)!;

  const r = useMemo(() => {
    const currentLeads = visitors * branch.conv;
    const currentRevenue = currentLeads * branch.close * value;
    const webLeads = web ? visitors * CONVERSION_UPLIFT : 0;
    const webRevenue = webLeads * branch.close * value;
    const missedPerMonth = missed * WEEKS_PER_MONTH;
    const aiLeads = ai ? missedPerMonth * AI_CATCH_RATE : 0;
    const aiRevenue = aiLeads * branch.close * value;
    const hours = ai ? (missedPerMonth * AI_CATCH_RATE * MINUTES_PER_REQUEST) / 60 : 0;
    const extra = webRevenue + aiRevenue;
    return { currentLeads, currentRevenue, webLeads, webRevenue, aiLeads, aiRevenue, hours, extra, potential: currentRevenue + extra };
  }, [visitors, value, missed, web, ai, branch]);

  const chart = [
    { name: "Aktuell", value: Math.round(r.currentRevenue) },
    { name: "Mit PS Professional Solutions", value: Math.round(r.potential) },
  ];

  const summary = [
    `Potenzial-Rechnung – PS Professional Solutions`,
    `Branche: ${branch.label}`,
    `Website-Besucher pro Monat: ${num.format(visitors)}`,
    `Durchschnittlicher Kundenwert: ${eur.format(value)}`,
    `Verpasste Anrufe/Anfragen pro Woche: ${missed}`,
    `Module: ${[web && "Conversion-starkes Webdesign", ai && "KI-Telefon- & Chat-Assistent"].filter(Boolean).join(", ") || "keine"}`,
    ``,
    `Zusätzlicher Monatsumsatz (Schätzung): ${eur.format(r.extra)}`,
    `Zusätzlicher Jahresumsatz (Schätzung): ${eur.format(r.extra * 12)}`,
    `Gerettete Anfragen pro Monat durch KI-Assistent: ${num1.format(r.aiLeads)}`,
    `Gesparte Telefonzeit pro Monat: ca. ${num1.format(r.hours)} Std.`,
  ].join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary + (form.name || form.company || form.phone ? `\n\nKontakt: ${[form.name, form.company, form.phone].filter(Boolean).join(", ")}` : ""));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/forms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form: "potenzial",
          page: "/",
          language: "de",
          fields: { first_name: form.name, company: form.company, phone: form.phone, message: summary },
        }),
      });
      setState(res.ok ? "sent" : "error");
    } catch {
      setState("error");
    }
  };

  const Kpi = ({ label, value, accent }: { label: string; value: string; accent?: boolean }) => (
    <div className="rounded-xl border border-[#e2e8f0] bg-white p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className={`mt-2 text-3xl font-semibold tabular-nums ${accent ? "text-[#10B981]" : "text-slate-900"}`}>{value}</p>
    </div>
  );

  return (
    <section id="rechner" className="scroll-mt-24 bg-white py-20 text-slate-900 md:py-24">
      <div className="container mx-auto max-w-6xl px-4">
        <div className="mb-10 max-w-3xl">
          <h2 className="text-balance text-4xl font-semibold leading-[1.08] md:text-5xl">Was bringt Ihnen eine bessere Website?</h2>
          <p className="mt-4 text-lg text-slate-600">
            Rechnen Sie in 30 Sekunden aus, wie viel zusätzlicher Umsatz und wie viel Zeit für Ihren Betrieb möglich ist.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
          {/* Eingaben */}
          <div className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-6 md:p-7">
            <p id="branche-label" className="text-sm font-medium text-slate-700">
              Branche
            </p>
            <div role="radiogroup" aria-labelledby="branche-label" className="mt-3 grid grid-cols-2 gap-2">
              {BRANCHES.map((b) => {
                const Icon = b.icon;
                const active = b.id === branchId;
                return (
                  <button
                    key={b.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setBranchId(b.id)}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                      active ? "border-[#3B82F6] bg-[#3B82F6]/10 text-slate-900" : "border-[#e2e8f0] bg-white text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {b.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-7 space-y-7">
              <SliderRow label="Website-Besucher pro Monat" value={visitors} display={num.format(visitors)} min={200} max={10000} step={100} onChange={setVisitors} />
              <SliderRow label="Durchschnittlicher Kundenwert" value={value} display={eur.format(value)} min={100} max={5000} step={50} onChange={setValue} />
              <SliderRow label="Verpasste Anrufe oder späte Anfragen pro Woche" value={missed} display={String(missed)} min={1} max={30} step={1} onChange={setMissed} />
            </div>

            <div className="mt-7 space-y-3 border-t border-[#e2e8f0] pt-6">
              <label className="flex cursor-pointer items-start justify-between gap-4">
                <span>
                  <span className="block text-sm font-medium text-slate-900">Conversion-starkes Webdesign</span>
                  <span className="block text-xs text-slate-500">Annahme: +1,5 Prozentpunkte mehr Anfragen aus Ihren Besuchern</span>
                </span>
                <Switch checked={web} onCheckedChange={setWeb} />
              </label>
              <label className="flex cursor-pointer items-start justify-between gap-4">
                <span>
                  <span className="block text-sm font-medium text-slate-900">24/7 KI-Telefon- & Chat-Assistent</span>
                  <span className="block text-xs text-slate-500">Annahme: fängt 80 % der verpassten Anfragen auf</span>
                </span>
                <Switch checked={ai} onCheckedChange={setAi} />
              </label>
            </div>
          </div>

          {/* Ergebnisse */}
          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <Kpi label="Zusätzlicher Monatsumsatz" value={eur.format(r.extra)} accent />
              <Kpi label="Zusätzlicher Jahresumsatz" value={eur.format(r.extra * 12)} />
              <Kpi label="Gerettete Anfragen pro Monat" value={num1.format(r.aiLeads)} />
            </div>

            <div className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-5">
              <p className="text-sm font-medium text-slate-700">Monatsumsatz aus der Website: aktuell vs. Potenzial</p>
              <div className="mt-4 h-56" role="img" aria-label={`Aktuell ${eur.format(r.currentRevenue)}, mit Optimierung ${eur.format(r.potential)} pro Monat`}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chart} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                    <CartesianGrid stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 12 }} axisLine={{ stroke: "#e2e8f0" }} tickLine={false} />
                    <YAxis tickFormatter={(v: number) => `${num.format(v / 1000)}k`} tick={{ fill: "#64748b", fontSize: 12 }} axisLine={false} tickLine={false} width={44} />
                    <Tooltip
                      cursor={{ fill: "rgba(59,130,246,0.08)" }}
                      formatter={(v: number) => [eur.format(v), "Monatsumsatz"]}
                      contentStyle={{ background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: 8, color: "#0f172a" }}
                      labelStyle={{ color: "#475569" }}
                    />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]} isAnimationActive={false} maxBarSize={120}>
                      <Cell fill="#3B82F6" />
                      <Cell fill="#10B981" />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e2e8f0] bg-[#f8fafc] p-5 text-sm">
              <p className="font-medium text-slate-700">Aufschlüsselung pro Monat</p>
              <dl className="mt-3 divide-y divide-[#e2e8f0]">
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">Website-Optimierung ({num1.format(r.webLeads)} Anfragen mehr)</dt>
                  <dd className="font-semibold tabular-nums text-slate-900">{eur.format(r.webRevenue)}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">KI-Assistent ({num1.format(r.aiLeads)} gerettete Anfragen)</dt>
                  <dd className="font-semibold tabular-nums text-slate-900">{eur.format(r.aiRevenue)}</dd>
                </div>
                <div className="flex justify-between gap-4 py-2.5">
                  <dt className="text-slate-500">Gesparte Telefonzeit</dt>
                  <dd className="font-semibold tabular-nums text-slate-900">ca. {num1.format(r.hours)} Std.</dd>
                </div>
              </dl>
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                Schätzung, keine Umsatzgarantie. Annahmen für {branch.label}: {num1.format(branch.conv * 100)} % der Besucher fragen heute an,{" "}
                {num.format(branch.close * 100)} % der Anfragen werden zu Kunden, {MINUTES_PER_REQUEST} Minuten Aufwand pro Anfrage.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setState("idle");
                setOpen(true);
              }}
              className="h-12 rounded-lg bg-[#3B82F6] px-6 text-base font-semibold text-white transition-colors hover:bg-[#2563eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2  sm:self-end"
            >
              Kostenlose Potenzial-Analyse anfordern
            </button>
          </div>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg border-[#e2e8f0] bg-white text-slate-900">
          <DialogHeader>
            <DialogTitle>Ihre Potenzial-Analyse</DialogTitle>
            <DialogDescription className="text-slate-500">
              Wir prüfen Ihre Zahlen persönlich und melden uns werktags innerhalb von 24 Stunden – kostenlos und unverbindlich.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-3 gap-2 rounded-lg border border-[#e2e8f0] p-3 text-center text-sm">
            <div>
              <p className="text-xs text-slate-500">Pro Monat</p>
              <p className="font-semibold tabular-nums text-[#10B981]">{eur.format(r.extra)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Pro Jahr</p>
              <p className="font-semibold tabular-nums">{eur.format(r.extra * 12)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Anfragen</p>
              <p className="font-semibold tabular-nums">+{num1.format(r.aiLeads + r.webLeads)}</p>
            </div>
          </div>
          {state === "sent" ? (
            <p className="rounded-lg bg-[#10B981]/15 p-4 text-sm text-[#047857]" role="status">
              Danke! Ihre Anfrage ist angekommen. Wir rufen Sie zurück.
            </p>
          ) : (
            <form onSubmit={send} className="space-y-3">
              {(
                [
                  ["name", "Name", "name", "text", true],
                  ["company", "Firma", "organization", "text", false],
                  ["phone", "Telefonnummer", "tel", "tel", true],
                ] as const
              ).map(([key, label, ac, type, req]) => (
                <label key={key} className="block text-sm">
                  <span className="text-slate-600">
                    {label}
                    {req && " *"}
                  </span>
                  <input
                    name={key}
                    type={type}
                    autoComplete={ac}
                    required={req}
                    value={form[key]}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    className="mt-1 h-11 w-full rounded-md border border-[#e2e8f0] bg-[#f8fafc] px-3 text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6]"
                  />
                </label>
              ))}
              {state === "error" && (
                <p className="text-sm text-red-300" role="alert">
                  Das hat nicht geklappt. Bitte rufen Sie uns an: +49 152 0759 5260.
                </p>
              )}
              <p className="text-xs text-slate-500">
                Ihre Angaben nutzen wir nur für die Bearbeitung Ihrer Anfrage. Mehr in der{" "}
                <a href="/datenschutz" className="underline">
                  Datenschutzerklärung
                </a>
                .
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="submit"
                  disabled={state === "sending"}
                  className="h-11 flex-1 rounded-md bg-[#3B82F6] px-4 font-semibold text-white transition-colors hover:bg-[#2563eb] disabled:opacity-60"
                >
                  {state === "sending" ? "Wird gesendet…" : "Analyse anfordern"}
                </button>
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-[#e2e8f0] px-4 font-semibold text-slate-700 transition-colors hover:border-slate-500"
                >
                  {copied ? <Check className="h-4 w-4 text-[#10B981]" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
                  {copied ? "Kopiert" : "Ergebnis kopieren"}
                </button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
};
