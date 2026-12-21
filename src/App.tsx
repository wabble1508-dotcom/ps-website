import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import ProzessPage from "./pages/ProzessPage";
import PreisePage from "./pages/PreisePage";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, MemoryRouter, Routes, Route } from "react-router-dom";
// Nur für Vorschau-Builds (z. B. Split-Screen-Ansicht): Router ohne echte Adressen
const Router = import.meta.env.VITE_MEMORY_ROUTER ? MemoryRouter : BrowserRouter;
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { AdminPage } from "./pages/AdminPage";
import { HandyMeldungenPage } from "./pages/HandyMeldungenPage";
import { Layout } from "./components/Layout";
import HandwerkerPage from "./pages/HandwerkerPage";
import BeautysalonPage from "./pages/BeautysalonPage";
import GesundheitswesenPage from "./pages/GesundheitswesenPage";
import KiTelefonAssistentPage from "./pages/KiTelefonAssistentPage";
import TerminAutomationPage from "./pages/TerminAutomationPage";
import GoogleBusinessPage from "./pages/GoogleBusinessPage";
import WebseitenPage from "./pages/WebseitenPage";
import { ContactFormProvider } from "./components/ContactFormDialog";
import { VielenDankPage } from "./pages/VielenDankPage";
import ImpressumPage from "./pages/ImpressumPage";
import DatenschutzPage from "./pages/DatenschutzPage";
import AgbPage from "./pages/AgbPage";
import AppEntwicklungPage from "./pages/AppEntwicklungPage";
import BlogPage from "./pages/BlogPage";
import ArticlePage from "./pages/ArticlePage";
import { LanguageProvider } from "./components/LanguageContext";
import { LoadingScreen } from "./components/LoadingScreen";
import UeberUnsPage from "./pages/UeberUnsPage";
import { AnimatedLogo } from "./components/AnimatedLogo";
import KiLiveChatPage from "./pages/KiLiveChatPage";
import FallstudienPage from "./pages/FallstudienPage";
import GlossarPage from "./pages/GlossarPage";
import IntegrationenPage from "./pages/IntegrationenPage";
import DashboardPage from "./pages/DashboardPage";
import KarrierePage from "./pages/KarrierePage";
import NfcShopPage from "./pages/NfcShopPage";
import DesignPrintPage from "./pages/DesignPrintPage";
import KfzZulassungPage from "./pages/KfzZulassungPage";
import FestivalsPage from "./pages/FestivalsPage";
import VereinePage from "./pages/VereinePage";
import TextilPage from "./pages/TextilPage";
import GastronomiePage from "./pages/GastronomiePage";
import BildungPage from "./pages/BildungPage";
import SchneidereiPage from "./pages/SchneidereiPage";
import { SeoLandingPage } from "./components/SeoLandingPage";
import { LANDING_PAGES } from "./lib/landingPages";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <TooltipProvider>
        <Router>
          <ContactFormProvider>
            <LoadingScreen />
            <Toaster />
            <Sonner />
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
                <Route path="/guenstige-website" element={<SeoLandingPage data={LANDING_PAGES["/guenstige-website"]} />} />
                <Route path="/kostenlose-website" element={<SeoLandingPage data={LANDING_PAGES["/kostenlose-website"]} />} />
                <Route path="/webdesign-dortmund" element={<SeoLandingPage data={LANDING_PAGES["/webdesign-dortmund"]} />} />
                <Route path="/webdesign-ruhrgebiet" element={<SeoLandingPage data={LANDING_PAGES["/webdesign-ruhrgebiet"]} />} />
                <Route path="/software-entwicklung" element={<SeoLandingPage data={LANDING_PAGES["/software-entwicklung"]} />} />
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
          </ContactFormProvider>
        </Router>
      </TooltipProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
// Trigger HMR
