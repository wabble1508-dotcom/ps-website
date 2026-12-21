import { SeoLandingPage } from "@/components/SeoLandingPage";
import { LANDING_PAGES } from "@/lib/landingPages";

// SEO-Landingpages (eigene Datei, damit Inhalte nur bei Aufruf geladen werden)
const LandingRoute = ({ path }: { path: string }) => <SeoLandingPage data={LANDING_PAGES[path]} />;
export default LandingRoute;
