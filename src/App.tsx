import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ContactFormProvider } from "./components/ContactFormDialog";
import { LanguageProvider } from "./components/LanguageContext";
import { LoadingScreen } from "./components/LoadingScreen";

// Jede Seite wird erst geladen, wenn sie aufgerufen wird. Vorher steckten alle ~45 Seiten
// in einer einzigen JavaScript-Datei (2,2 MB) – auch Besucher der Startseite luden alles mit.
const Index = lazy(() => import("./pages/Index"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminPage = lazy(() =>
  import("./pages/AdminPage").then((m) => ({ default: m.AdminPage })),
);
const HandyMeldungenPage = lazy(() =>
  import("./pages/HandyMeldungenPage").then((m) => ({ default: m.HandyMeldungenPage })),
);
const HandwerkerPage = lazy(() => import("./pages/HandwerkerPage"));
const BeautysalonPage = lazy(() => import("./pages/BeautysalonPage"));
const GesundheitswesenPage = lazy(() => import("./pages/GesundheitswesenPage"));
const KiTelefonAssistentPage = lazy(() => import("./pages/KiTelefonAssistentPage"));
const TerminAutomationPage = lazy(() => import("./pages/TerminAutomationPage"));
const GoogleBusinessPage = lazy(() => import("./pages/GoogleBusinessPage"));
const WebseitenPage = lazy(() => import("./pages/WebseitenPage"));
const AppEntwicklungPage = lazy(() => import("./pages/AppEntwicklungPage"));
const SeoLandingRoute = lazy(() => import("./pages/SeoLandingRoute"));
const KiLiveChatPage = lazy(() => import("./pages/KiLiveChatPage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const ArticlePage = lazy(() => import("./pages/ArticlePage"));
const UeberUnsPage = lazy(() => import("./pages/UeberUnsPage"));
const FallstudienPage = lazy(() => import("./pages/FallstudienPage"));
const GlossarPage = lazy(() => import("./pages/GlossarPage"));
const IntegrationenPage = lazy(() => import("./pages/IntegrationenPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const ProzessPage = lazy(() => import("./pages/ProzessPage"));
const PreisePage = lazy(() => import("./pages/PreisePage"));
const KarrierePage = lazy(() => import("./pages/KarrierePage"));
const NfcShopPage = lazy(() => import("./pages/NfcShopPage"));
const DesignPrintPage = lazy(() => import("./pages/DesignPrintPage"));
const KfzZulassungPage = lazy(() => import("./pages/KfzZulassungPage"));
const FestivalsPage = lazy(() => import("./pages/FestivalsPage"));
const VereinePage = lazy(() => import("./pages/VereinePage"));
const TextilPage = lazy(() => import("./pages/TextilPage"));
const GastronomiePage = lazy(() => import("./pages/GastronomiePage"));
const BildungPage = lazy(() => import("./pages/BildungPage"));
const SchneidereiPage = lazy(() => import("./pages/SchneidereiPage"));
const ImpressumPage = lazy(() => import("./pages/ImpressumPage"));
const DatenschutzPage = lazy(() => import("./pages/DatenschutzPage"));
const AgbPage = lazy(() => import("./pages/AgbPage"));
const VielenDankPage = lazy(() =>
  import("./pages/VielenDankPage").then((m) => ({ default: m.VielenDankPage })),
);

const queryClient = new QueryClient();

// Der Admin-Bereich liegt außerhalb des Layouts und hat deshalb einen eigenen Warteplatz.
const adminFallback = <div className="min-h-screen bg-background" aria-busy="true" />;

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <BrowserRouter>
          <ContactFormProvider>
            <LoadingScreen />
            <Toaster />
            <Sonner />
            <Suspense fallback={adminFallback}>
              <Routes>
                <Route path="/admin" element={<AdminPage />} />
                <Route path="/handy" element={<HandyMeldungenPage />} />
                {/* Startseite im Showcase-Design – bringt Kopf- und Fußzeile selbst mit */}
                <Route path="/" element={<Index />} />
                <Route path="/neu" element={<Navigate to="/" replace />} />
                <Route element={<Layout />}>
                  <Route path="/handwerker" element={<HandwerkerPage />} />
                  <Route path="/beautysalon" element={<BeautysalonPage />} />
                  <Route path="/gesundheitswesen" element={<GesundheitswesenPage />} />
                  <Route path="/ki-telefon-assistent" element={<KiTelefonAssistentPage />} />
                  <Route path="/intelligente-termin-automation" element={<TerminAutomationPage />} />
                  <Route path="/google-business-optimierung" element={<GoogleBusinessPage />} />
                  <Route path="/webseiten" element={<WebseitenPage />} />
                  <Route path="/app-entwicklung" element={<AppEntwicklungPage />} />
                  <Route path="/guenstige-website" element={<SeoLandingRoute slug="/guenstige-website" />} />
                  <Route path="/kostenlose-website" element={<SeoLandingRoute slug="/kostenlose-website" />} />
                  <Route path="/webdesign-dortmund" element={<SeoLandingRoute slug="/webdesign-dortmund" />} />
                  <Route path="/webdesign-ruhrgebiet" element={<SeoLandingRoute slug="/webdesign-ruhrgebiet" />} />
                  <Route path="/software-entwicklung" element={<SeoLandingRoute slug="/software-entwicklung" />} />
                  <Route path="/ki-live-chat" element={<KiLiveChatPage />} />
                  <Route path="/magazin" element={<BlogPage />} />
                  <Route path="/magazin/:slug" element={<ArticlePage />} />
                  <Route path="/ueber-uns" element={<UeberUnsPage />} />
                  <Route path="/erfolgsgeschichten" element={<FallstudienPage />} />
                  <Route path="/ki-lexikon" element={<GlossarPage />} />
                  <Route path="/integrationen" element={<IntegrationenPage />} />
                  <Route path="/all-in-one-dashboard" element={<DashboardPage />} />
                  <Route path="/ablauf" element={<ProzessPage />} />
                  <Route path="/preise" element={<PreisePage />} />
                  <Route path="/karriere" element={<KarrierePage />} />
                  <Route path="/nfc-karten" element={<NfcShopPage />} />
                  <Route path="/design-druck" element={<DesignPrintPage />} />
                  <Route path="/kfz-zulassung" element={<KfzZulassungPage />} />
                  <Route path="/festivals" element={<FestivalsPage />} />
                  <Route path="/vereine" element={<VereinePage />} />
                  <Route path="/textil" element={<TextilPage />} />
                  <Route path="/gastronomie" element={<GastronomiePage />} />
                  <Route path="/bildung" element={<BildungPage />} />
                  <Route path="/schneiderei" element={<SchneidereiPage />} />
                  <Route path="/info" element={<ImpressumPage />} />
                  <Route path="/datenschutz" element={<DatenschutzPage />} />
                  <Route path="/agb" element={<AgbPage />} />
                  <Route path="/termin" element={<VielenDankPage neutral />} />
                  <Route path="/analyse-bestaetigungen" element={<VielenDankPage />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </Suspense>
          </ContactFormProvider>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
// Trigger HMR
