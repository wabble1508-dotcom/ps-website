import { lazy, Suspense } from "react";
// Benachrichtigungs-Fenster erst nach dem Start laden (werden nur nach Formularen gebraucht)
const Toaster = lazy(() => import("@/components/ui/toaster").then((m) => ({ default: m.Toaster })));
const Sonner = lazy(() => import("@/components/ui/sonner").then((m) => ({ default: m.Toaster })));
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, MemoryRouter, Routes, Route } from "react-router-dom";
// Nur für Vorschau-Builds (z. B. Split-Screen-Ansicht): Router ohne echte Adressen
const Router = import.meta.env.VITE_MEMORY_ROUTER ? MemoryRouter : BrowserRouter;
import Index from "./pages/Index";
import { Layout } from "./components/Layout";
import { ContactFormProvider } from "./components/ContactFormDialog";
import { LanguageProvider } from "./components/LanguageContext";
import { LoadingScreen } from "./components/LoadingScreen";

// Nur die Startseite steckt im Haupt-Paket; alle anderen Seiten (und der Admin) laden erst, wenn sie aufgerufen werden
const ProzessPage = lazy(() => import("./pages/ProzessPage"));
const PreisePage = lazy(() => import("./pages/PreisePage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminPage = lazy(() => import("./pages/AdminPage").then((m) => ({ default: m.AdminPage })));
const HandyMeldungenPage = lazy(() => import("./pages/HandyMeldungenPage").then((m) => ({ default: m.HandyMeldungenPage })));
const HandwerkerPage = lazy(() => import("./pages/HandwerkerPage"));
const BeautysalonPage = lazy(() => import("./pages/BeautysalonPage"));
const GesundheitswesenPage = lazy(() => import("./pages/GesundheitswesenPage"));
const KiTelefonAssistentPage = lazy(() => import("./pages/KiTelefonAssistentPage"));
const TerminAutomationPage = lazy(() => import("./pages/TerminAutomationPage"));
const GoogleBusinessPage = lazy(() => import("./pages/GoogleBusinessPage"));
const WebseitenPage = lazy(() => import("./pages/WebseitenPage"));
const VielenDankPage = lazy(() => import("./pages/VielenDankPage").then((m) => ({ default: m.VielenDankPage })));
const ImpressumPage = lazy(() => import("./pages/ImpressumPage"));
const DatenschutzPage = lazy(() => import("./pages/DatenschutzPage"));
const AgbPage = lazy(() => import("./pages/AgbPage"));
const AppEntwicklungPage = lazy(() => import("./pages/AppEntwicklungPage"));
const BlogPage = lazy(() => import("./pages/BlogPage"));
const ArticlePage = lazy(() => import("./pages/ArticlePage"));
const UeberUnsPage = lazy(() => import("./pages/UeberUnsPage"));
const KiLiveChatPage = lazy(() => import("./pages/KiLiveChatPage"));
const FallstudienPage = lazy(() => import("./pages/FallstudienPage"));
const GlossarPage = lazy(() => import("./pages/GlossarPage"));
const IntegrationenPage = lazy(() => import("./pages/IntegrationenPage"));
const DashboardPage = lazy(() => import("./pages/DashboardPage"));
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
const LandingRoute = lazy(() => import("./pages/LandingRoute"));

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Router>
          <ContactFormProvider>
            <LoadingScreen />
            <Suspense fallback={null}>
              <Toaster />
              <Sonner />
            </Suspense>
            <Suspense fallback={<div className="min-h-screen" />}>
            <Routes>
              <Route path="/admin" element={<AdminPage />} />
              <Route path="/handy" element={<HandyMeldungenPage />} />
              <Route element={<Layout />}>
                <Route path="/" element={<Index />} />
                <Route path="/handwerker" element={<HandwerkerPage />} />
                <Route path="/beautysalon" element={<BeautysalonPage />} />
                <Route
                  path="/gesundheitswesen"
                  element={<GesundheitswesenPage />}
                />
                <Route
                  path="/ki-telefon-assistent"
                  element={<KiTelefonAssistentPage />}
                />
                <Route
                  path="/intelligente-termin-automation"
                  element={<TerminAutomationPage />}
                />
                <Route
                  path="/google-business-optimierung"
                  element={<GoogleBusinessPage />}
                />
                <Route path="/webseiten" element={<WebseitenPage />} />
                <Route path="/app-entwicklung" element={<AppEntwicklungPage />} />
                <Route path="/guenstige-website" element={<LandingRoute path="/guenstige-website" />} />
                <Route path="/kostenlose-website" element={<LandingRoute path="/kostenlose-website" />} />
                <Route path="/webdesign-dortmund" element={<LandingRoute path="/webdesign-dortmund" />} />
                <Route path="/webdesign-ruhrgebiet" element={<LandingRoute path="/webdesign-ruhrgebiet" />} />
                <Route path="/software-entwicklung" element={<LandingRoute path="/software-entwicklung" />} />
                <Route path="/ki-live-chat" element={<KiLiveChatPage />} />
                <Route path="/magazin" element={<BlogPage />} />
                <Route path="/magazin/:slug" element={<ArticlePage />} />
                <Route path="/ueber-uns" element={<UeberUnsPage />} />
                <Route
                  path="/erfolgsgeschichten"
                  element={<FallstudienPage />}
                />
                <Route path="/ki-lexikon" element={<GlossarPage />} />
                <Route path="/integrationen" element={<IntegrationenPage />} />
                <Route
                  path="/all-in-one-dashboard"
                  element={<DashboardPage />}
                />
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
                <Route
                  path="/analyse-bestaetigungen"
                  element={<VielenDankPage />}
                />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
            </Suspense>
          </ContactFormProvider>
        </Router>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
