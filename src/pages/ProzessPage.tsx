import { Link } from "react-router-dom";
import { FadeIn } from "@/components/FadeIn";
import { Button } from "@/components/ui/button";
import { useContactForm } from "@/components/ContactFormDialog";
import { SEO } from "@/components/SEO";
import { useLanguage } from "@/components/LanguageContext";
import {
  Search,
  PenTool,
  Code,
  Rocket,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { AnimatedTimeline } from "@/components/AnimatedTimeline";

// Vorher 156 Wörter und eine H1 ohne Suchbegriff ("Der Weg zur Automatisierung").
// Jetzt: H1 nennt das, wonach gesucht wird, jeder Schritt sagt, was der Kunde am Ende
// hat, dazu vier Fragen zum Ablauf. Keine Zeitangaben, die wir nicht belegen können.
export default function ProzessPage() {
  const { openForm } = useContactForm();
  const { language } = useLanguage();
  const isEn = language === "en";

  const steps = [
    {
      icon: <Search className="w-8 h-8" />,
      title: isEn ? "1. Potential Analysis" : "1. Potenzial-Analyse",
      description: isEn
        ? "We analyze your current workflows, website, and customer acquisition processes to identify the biggest leverage points for automation and SEO."
        : "Wir analysieren Ihre aktuellen Workflows, Ihre Website und Kundengewinnung, um die größten Hebel für Automatisierung und SEO zu identifizieren.",
      result: isEn
        ? "You get a written summary of where time and enquiries are lost today."
        : "Sie erhalten eine schriftliche Zusammenfassung, wo heute Zeit und Anfragen verloren gehen.",
    },
    {
      icon: <PenTool className="w-8 h-8" />,
      title: isEn ? "2. Strategy & Concept" : "2. Strategie & Konzept",
      description: isEn
        ? "You receive a customized concept: From the structure of your new website to the exact dialogue scripts for your AI telephone assistant."
        : "Sie erhalten ein maßgeschneidertes Konzept: Von der Struktur Ihrer neuen Website bis hin zu den exakten Dialog-Skripten für Ihren KI-Telefon-Assistenten.",
      result: isEn
        ? "Fixed scope and fixed price, before anything is built."
        : "Fester Leistungsumfang und fester Preis – bevor gebaut wird.",
    },
    {
      icon: <Code className="w-8 h-8" />,
      title: isEn
        ? "3. Implementation & Integration"
        : "3. Umsetzung & Integration",
      description: isEn
        ? "We build everything turnkey. We design the website, program the AI, and seamlessly integrate everything into your existing calendar or CRM."
        : "Wir bauen alles schlüsselfertig. Wir designen die Website, programmieren die KI und integrieren alles nahtlos in Ihren bestehenden Kalender oder Ihr CRM.",
      result: isEn
        ? "A preview link you can click through, on your phone and on your desktop."
        : "Ein Vorschau-Link, den Sie auf Handy und Rechner durchklicken können.",
    },
    {
      icon: <Rocket className="w-8 h-8" />,
      title: isEn ? "4. Go-Live & Support" : "4. Go-Live & Support",
      description: isEn
        ? "After thorough testing, we go live. We continuously monitor the systems, optimize SEO, and are always available for adjustments."
        : "Nach ausführlichen Tests gehen wir live. Wir überwachen die Systeme kontinuierlich, optimieren das SEO und stehen jederzeit für Anpassungen bereit.",
      result: isEn
        ? "A running system, monitoring, and a direct contact – no ticket queue."
        : "Ein laufendes System, Überwachung und ein direkter Ansprechpartner – kein Ticketsystem.",
    },
  ];

  const included = [
    isEn
      ? "Website or app built to measure, including hosting and updates"
      : "Website oder App nach Maß, inklusive Hosting und Aktualisierungen",
    isEn
      ? "Telephone assistant and online booking, connected to your calendar"
      : "KI-Telefonassistent und Online-Terminbuchung, angebunden an Ihren Kalender",
    isEn
      ? "Google Business profile and technical SEO set up correctly from day one"
      : "Google-Unternehmensprofil und technisches SEO von Anfang an korrekt eingerichtet",
    isEn
      ? "A single place for enquiries, appointments and messages"
      : "Eine Stelle für Anfragen, Termine und Nachrichten",
    isEn
      ? "Personal support from the first call, no call centre"
      : "Persönliche Betreuung ab dem ersten Gespräch, kein Callcenter",
  ];

  const faq = [
    {
      q: isEn ? "How long does a project take?" : "Wie lange dauert ein Projekt?",
      a: isEn
        ? "It depends on the scope: a website is faster than an app with a customer portal. You get a realistic date with the concept, not before."
        : "Das hängt vom Umfang ab: eine Website geht schneller als eine App mit Kundenportal. Einen realistischen Termin nennen wir mit dem Konzept, nicht vorher.",
    },
    {
      q: isEn ? "What does it cost?" : "Was kostet das?",
      a: isEn
        ? "Websites start at 49 € per month without a setup fee; apps and individual software are quoted per project. The price is agreed before the first line of code."
        : "Websites starten bei 49 € im Monat ohne Einrichtungsgebühr, Apps und individuelle Software werden pro Projekt kalkuliert. Der Preis steht fest, bevor die erste Zeile Code entsteht.",
    },
    {
      q: isEn ? "Do I have to be available during the project?" : "Muss ich während des Projekts verfügbar sein?",
      a: isEn
        ? "Two appointments are enough: the analysis and the concept approval. Everything else runs without you – you only see the result."
        : "Zwei Termine reichen: die Analyse und die Abnahme des Konzepts. Alles andere läuft ohne Sie – Sie sehen das Ergebnis.",
    },
    {
      q: isEn ? "What happens after go-live?" : "Was passiert nach dem Livegang?",
      a: isEn
        ? "We keep monitoring the site, the telephone assistant and the booking. Changes are included in the monthly price."
        : "Wir überwachen Website, Telefonassistent und Buchung weiter. Änderungen sind im Monatspreis enthalten.",
    },
  ];

  return (
    <div className="w-full bg-white">
      <SEO
        title={
          isEn
            ? "Our Process | PS Professional Solutions"
            : "Ablauf der Zusammenarbeit | Vom Erstgespräch zum Livegang"
        }
        description={
          isEn
            ? "From analysis to go-live: This is how we implement your AI automation and website transparently and efficiently."
            : "Vom kostenlosen Erstgespräch bis zum Livegang: So setzen wir Ihre Website, App oder Automatisierung transparent und Schritt für Schritt um."
        }
      />

      {/* Hero Section */}
      <section className="dark bg-secondary py-24 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('/media/vibe.filesafe.space/1778931020193405557/assets/cd64b89b-6d75-4307-b596-a997ff8dec3f.webp')] opacity-5 bg-cover bg-center"></div>
        <FadeIn className="container relative z-10 mx-auto px-4">
          <h1 className="text-4xl md:text-6xl font-bold text-white mb-6">
            {isEn
              ? "From first call to go-live"
              : "Vom Erstgespräch zum Livegang"}
          </h1>
          <p className="text-xl text-white/80 max-w-2xl mx-auto">
            {isEn
              ? "Transparent, fast, and turnkey. How we transform your business in 4 simple steps."
              : "Transparent, schnell und schlüsselfertig. Wie wir Ihren Betrieb in 4 einfachen Schritten transformieren."}
          </p>
        </FadeIn>
      </section>

      {/* Animated Timeline Section */}
      <section className="py-24 relative overflow-hidden bg-muted/20">
        <div className="container mx-auto px-4">
          <AnimatedTimeline steps={steps} />
        </div>
      </section>

      {/* Ergebnis je Schritt */}
      <section className="py-20">
        <div className="container mx-auto max-w-4xl px-4">
          <FadeIn direction="up">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              {isEn ? "What you have after each step" : "Was Sie nach jedem Schritt haben"}
            </h2>
            <p className="mb-10 max-w-2xl text-lg text-muted-foreground">
              {isEn
                ? "No step ends with a slide deck only. Each one leaves you with something you can use."
                : "Kein Schritt endet mit einer Präsentation. Jeder Schritt hinterlässt etwas, das Sie nutzen können."}
            </p>
          </FadeIn>
          <div className="space-y-4">
            {steps.map((step, i) => (
              <FadeIn key={step.title} direction="up" delay={i * 80}>
                <div className="flex items-start gap-4 rounded-2xl border border-border/60 p-6">
                  <CheckCircle2 className="mt-1 h-6 w-6 shrink-0 text-primary" />
                  <div>
                    <h3 className="mb-1 font-bold">{step.title}</h3>
                    <p className="text-muted-foreground">{step.result}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Leistungsumfang */}
      <section className="bg-muted/30 py-20">
        <div className="container mx-auto max-w-4xl px-4">
          <FadeIn direction="up">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              {isEn ? "What is included" : "Was im Projekt enthalten ist"}
            </h2>
            <p className="mb-10 max-w-2xl text-lg text-muted-foreground">
              {isEn
                ? "Depending on what you book – these parts are the foundation."
                : "Je nachdem, was Sie buchen – diese Bausteine gehören zur Grundlage."}
            </p>
          </FadeIn>
          <ul className="grid gap-4 md:grid-cols-2">
            {included.map((item, i) => (
              <FadeIn key={item} delay={i * 60}>
                <li className="flex items-start gap-3 rounded-xl bg-white p-5 shadow-sm">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              </FadeIn>
            ))}
          </ul>
          <FadeIn direction="up">
            <p className="mt-10 text-muted-foreground">
              {isEn ? "Details and prices: " : "Details und Preise: "}
              <Link to="/preise" className="font-semibold text-primary underline">
                {isEn ? "Prices" : "Preise"}
              </Link>
              {" · "}
              <Link
                to="/ki-telefon-assistent"
                className="font-semibold text-primary underline"
              >
                {isEn ? "AI telephone assistant" : "KI-Telefonassistent"}
              </Link>
              {" · "}
              <Link
                to="/intelligente-termin-automation"
                className="font-semibold text-primary underline"
              >
                {isEn ? "Online booking" : "Online-Terminbuchung"}
              </Link>
            </p>
          </FadeIn>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20">
        <div className="container mx-auto max-w-4xl px-4">
          <FadeIn direction="up">
            <h2 className="mb-10 text-3xl font-bold md:text-4xl">
              {isEn ? "Questions about the process" : "Fragen zum Ablauf"}
            </h2>
          </FadeIn>
          <div className="space-y-6">
            {faq.map((item, i) => (
              <FadeIn key={item.q} direction="up" delay={i * 80}>
                <div className="rounded-2xl border border-border/60 p-6">
                  <h3 className="mb-2 font-bold">{item.q}</h3>
                  <p className="text-muted-foreground">{item.a}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-muted/30 text-center">
        <FadeIn className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-secondary mb-6">
            {isEn ? "Ready for Step 1?" : "Bereit für Schritt 1?"}
          </h2>
          <p className="text-lg text-muted-foreground mb-10 max-w-2xl mx-auto">
            {isEn
              ? "Let's find out together how much potential lies in your business."
              : "Lassen Sie uns gemeinsam herausfinden, wie viel Potenzial in Ihrem Betrieb steckt."}
          </p>
          <Button
            size="lg"
            className="h-14 px-10 text-lg font-semibold shadow-xl hover:scale-105 transition-transform"
            onClick={() => openForm("contact", "Ablauf")}
          >
            {isEn ? "Start Free Analysis" : "Kostenlose Analyse starten"}{" "}
            <ArrowRight className="ml-2 w-5 h-5" />
          </Button>
        </FadeIn>
      </section>
    </div>
  );
}
