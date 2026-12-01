import { SEO } from "@/components/SEO";
import { FadeIn } from "@/components/FadeIn";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useContactForm } from "@/components/ContactFormDialog";
import { useLanguage } from "@/components/LanguageContext";
import {
  ArrowRight,
  Link as LinkIcon,
  Zap,
  MessageCircle,
  Calendar,
  Share2,
  ShoppingCart,
  CheckCircle2,
  Mail,
  Database,
  Clock,
} from "lucide-react";

// Die Seite hatte 94 Wörter – für Google zu wenig, um sie als eigenständige Seite zu
// bewerten. Die Abschnitte unten beschreiben nur Anbindungen, die in diesem Projekt
// tatsächlich laufen (server/ und functions/api/), damit hier nichts erfunden wird.
const IntegrationenPage = () => {
  const { openForm } = useContactForm();
  const { language } = useLanguage();
  const isEn = language === "en";

  const integrations = [
    {
      name: "Zapier & Make",
      icon: Zap,
      desc: isEn
        ? "Automate workflows across 5000+ apps"
        : "Automatisieren Sie Workflows über 5000+ Apps",
    },
    {
      name: "WhatsApp & SMS",
      icon: MessageCircle,
      desc: isEn
        ? "Direct customer communication & reminders"
        : "Direkte Kundenkommunikation & Erinnerungen",
    },
    {
      name: "Google Calendar & Outlook",
      icon: Calendar,
      desc: isEn
        ? "Seamless appointment synchronization"
        : "Nahtlose Terminsynchronisation",
    },
    {
      name: "Facebook & Instagram",
      icon: Share2,
      desc: isEn
        ? "Lead generation & auto-replies"
        : "Leadgenerierung & Auto-Replies",
    },
    {
      name: "Shopify & WooCommerce",
      icon: ShoppingCart,
      desc: isEn
        ? "E-commerce & order automation"
        : "E-Commerce & Bestellautomation",
    },
    {
      name: "CRM Systems",
      icon: LinkIcon,
      desc: isEn
        ? "HubSpot, Salesforce, GoHighLevel & more"
        : "HubSpot, Salesforce, GoHighLevel & mehr",
    },
  ];

  const steps = [
    {
      title: isEn ? "First call" : "Erstgespräch",
      text: isEn
        ? "We look at which tools you use today and where data is entered twice."
        : "Wir sehen uns an, welche Tools Sie heute nutzen und wo Daten doppelt eingetragen werden.",
    },
    {
      title: isEn ? "Build the interface" : "Schnittstelle bauen",
      text: isEn
        ? "We connect the systems through the provider's official API – not through a workaround that breaks later."
        : "Wir verbinden die Systeme über die offizielle API des Anbieters – nicht über eine Zwischenlösung, die später ausfällt.",
    },
    {
      title: isEn ? "Trial run" : "Testbetrieb",
      text: isEn
        ? "Two weeks in parallel, then everything that is no longer needed is switched off."
        : "Zwei Wochen parallel, danach wird abgeschaltet, was nicht mehr gebraucht wird.",
    },
  ];

  const running = [
    {
      icon: Calendar,
      title: isEn ? "Google & Apple Calendar" : "Google Kalender & Apple Kalender",
      text: isEn
        ? "Appointments booked on the website appear in your calendar automatically, as a subscription and without double bookings. Times that are already taken in a shared calendar block the booking form."
        : "Termine, die auf der Website gebucht werden, erscheinen automatisch in Ihrem Kalender – als Abo und ohne Doppelbuchungen. Zeiten, die in einem freigegebenen Kalender belegt sind, sperren das Buchungsformular.",
    },
    {
      icon: Database,
      title: isEn ? "WebsiteNova CRM" : "WebsiteNova-CRM",
      text: isEn
        ? "Every enquiry from the website becomes a lead automatically – with name, phone number and the topic the customer selected."
        : "Jede Anfrage von der Website wird automatisch als Lead angelegt – mit Name, Telefonnummer und dem Anliegen, das der Kunde ausgewählt hat.",
    },
    {
      icon: MessageCircle,
      title: "WhatsApp",
      text: isEn
        ? "Customers write directly from the website, without switching apps and without creating an account."
        : "Kunden schreiben direkt aus der Website, ohne App-Wechsel und ohne Konto anzulegen.",
    },
    {
      icon: Share2,
      title: "Instagram",
      text: isEn
        ? "Your latest posts appear automatically on the matching page. Comments and direct messages are answered by keyword."
        : "Ihre neuesten Beiträge erscheinen automatisch auf der passenden Seite. Kommentare und Direktnachrichten werden nach Stichwort beantwortet.",
    },
    {
      icon: Mail,
      title: isEn ? "E-mail" : "E-Mail",
      text: isEn
        ? "Confirmations and notifications are sent through your own mailbox, not through a third-party service."
        : "Bestätigungen und Benachrichtigungen laufen über Ihr eigenes Postfach, nicht über einen fremden Dienst.",
    },
    {
      icon: Zap,
      title: "Make.com",
      text: isEn
        ? "For social media routines: posts are prepared on a schedule and published automatically."
        : "Für Social-Media-Routinen: Beiträge werden nach Plan vorbereitet und automatisch veröffentlicht.",
    },
  ];

  const faq = [
    {
      q: isEn ? "What does an interface cost?" : "Was kostet eine Schnittstelle?",
      a: isEn
        ? "It depends on whether the provider offers an official API. Tell us in the first call which tools you use – we name a fixed price before anything is built."
        : "Das hängt davon ab, ob der Anbieter eine offizielle API hat. Sagen Sie uns im Erstgespräch, welche Tools im Einsatz sind – wir nennen einen festen Preis, bevor gebaut wird.",
    },
    {
      q: isEn ? "What if a provider changes their API?" : "Was passiert, wenn ein Anbieter seine API ändert?",
      a: isEn
        ? "We monitor the connections and follow the change. If one interface fails, the others keep running."
        : "Wir beobachten die Anbindungen und ziehen nach. Fällt eine Schnittstelle aus, laufen die übrigen weiter.",
    },
    {
      q: isEn ? "Do my data have to go to the cloud?" : "Müssen meine Daten in die Cloud?",
      a: isEn
        ? "Only what the workflow needs. The website itself runs at Cloudflare, with the database in the EU."
        : "Nur die, die für den Ablauf gebraucht werden. Die Website selbst läuft bei Cloudflare, die Datenbank liegt in der EU.",
    },
    {
      q: isEn ? "Can an existing website be connected?" : "Kann eine bestehende Website angebunden werden?",
      a: isEn
        ? "Yes, as long as it can submit forms or offers an API."
        : "Ja, solange sie Formulare absenden kann oder eine API hat.",
    },
  ];

  return (
    <div className="w-full bg-white">
      <SEO
        title={
          isEn
            ? "Integrations & Interfaces | PS Professional Solutions"
            : "Integrationen & Schnittstellen | PS Professional Solutions"
        }
        description={
          isEn
            ? "We connect your favorite tools. Discover our integrations for Zapier, Make, WhatsApp, Google Calendar and more."
            : "Wir verbinden Ihre Lieblings-Tools. Entdecken Sie unsere Integrationen für Zapier, Make, WhatsApp, Google Kalender und mehr."
        }
        keywords="Integrationen, Schnittstellen, Zapier, Make, API, Automatisierung"
      />

      <section className="relative overflow-hidden bg-gradient-to-br from-secondary via-[#153a48] to-[#1e9fae] py-20 lg:py-32">
        <FadeIn
          className="container relative z-10 mx-auto px-4 text-center"
          direction="up"
        >
          <h1 className="mx-auto max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-7xl">
            {isEn ? "We connect your" : "Wir verbinden Ihre"} <br />
            <span className="text-primary-foreground/80">
              {isEn ? "Favorite Tools." : "Lieblings-Tools."}
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/90 sm:text-xl">
            {isEn
              ? "Seamless interfaces for a fully automated workflow without system breaks."
              : "Nahtlose Schnittstellen für einen vollautomatisierten Workflow ohne Systembrüche."}
          </p>
        </FadeIn>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {integrations.map((item, i) => (
              <FadeIn key={i} direction="up" delay={i * 100}>
                <Card className="p-8 border-none shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2 bg-muted/30">
                  <item.icon className="h-12 w-12 text-primary mb-6" />
                  <h3 className="text-xl font-bold mb-3">{item.name}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </Card>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted/30 py-20">
        <div className="container mx-auto max-w-5xl px-4">
          <FadeIn direction="up">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              {isEn ? "How a connection is set up" : "So läuft eine Anbindung"}
            </h2>
            <p className="mb-12 max-w-2xl text-lg text-muted-foreground">
              {isEn
                ? "Three steps, no surprises. You see the result before anything is switched over."
                : "Drei Schritte, keine Überraschungen. Sie sehen das Ergebnis, bevor etwas umgestellt wird."}
            </p>
          </FadeIn>
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map((step, i) => (
              <FadeIn key={step.title} direction="up" delay={i * 100}>
                <div className="h-full rounded-2xl bg-white p-8 shadow-sm">
                  <div className="mb-4 flex items-center gap-3">
                    <CheckCircle2 className="h-6 w-6 text-primary" />
                    <h3 className="text-lg font-bold">{step.title}</h3>
                  </div>
                  <p className="text-muted-foreground">{step.text}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto max-w-5xl px-4">
          <FadeIn direction="up">
            <h2 className="mb-4 text-3xl font-bold md:text-4xl">
              {isEn ? "What we connect every week" : "Was wir täglich anbinden"}
            </h2>
            <p className="mb-12 max-w-2xl text-lg text-muted-foreground">
              {isEn
                ? "Not theory: these are the connections that run in our own projects and for clients."
                : "Keine Theorie: Diese Anbindungen laufen in unseren eigenen Projekten und bei Kunden."}
            </p>
          </FadeIn>
          <div className="grid gap-6 md:grid-cols-2">
            {running.map((item, i) => (
              <FadeIn key={item.title} direction="up" delay={i * 80}>
                <div className="flex h-full gap-4 rounded-2xl border border-border/60 p-6">
                  <item.icon className="mt-1 h-6 w-6 shrink-0 text-primary" />
                  <div>
                    <h3 className="mb-2 font-bold">{item.title}</h3>
                    <p className="text-muted-foreground">{item.text}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-muted/30 py-20">
        <div className="container mx-auto max-w-4xl px-4">
          <FadeIn direction="up">
            <h2 className="mb-10 text-3xl font-bold md:text-4xl">
              {isEn ? "Frequent questions" : "Häufige Fragen"}
            </h2>
          </FadeIn>
          <div className="space-y-6">
            {faq.map((item, i) => (
              <FadeIn key={item.q} direction="up" delay={i * 80}>
                <div className="rounded-2xl bg-white p-6 shadow-sm">
                  <h3 className="mb-2 flex items-start gap-3 font-bold">
                    <Clock className="mt-1 h-5 w-5 shrink-0 text-primary" />
                    {item.q}
                  </h3>
                  <p className="pl-8 text-muted-foreground">{item.a}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      <section className="dark bg-secondary py-20 text-white text-center">
        <FadeIn className="container mx-auto px-4" direction="up">
          <h2 className="mb-6 text-3xl font-bold md:text-5xl">
            {isEn ? "Missing an integration?" : "Ihre Integration fehlt?"}
          </h2>
          <p className="mb-10 text-lg text-white/80 max-w-2xl mx-auto">
            {isEn
              ? "Thanks to custom API connections, we can integrate almost any modern software."
              : "Dank individueller API-Anbindungen können wir nahezu jede moderne Software integrieren."}
          </p>
          <Button
            size="lg"
            className="h-14 px-8 text-lg font-semibold shadow-xl hover:scale-105 transition-transform"
            onClick={() => openForm("contact", "Integrationen")}
          >
            {isEn ? "Request Check" : "Machbarkeit anfragen"}{" "}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </FadeIn>
      </section>
    </div>
  );
};

export default IntegrationenPage;
