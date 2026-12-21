import { Suspense } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { QuickContactWidget } from "./QuickContactWidget";
import { MobileStickyCTA } from "./MobileStickyCTA";
import { ScrollToTopButton } from "./ScrollToTopButton";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { CookieBanner } from "./CookieBanner";
import { AiChatWidget } from "./AiChatWidget";
import { SocialFeedSection } from "./SocialFeedSection";

export const Layout = () => {
  const location = useLocation();
  const outlet = useOutlet();

  return (
    <div className="min-h-screen flex flex-col w-full relative">
      <Header />
      <main className="flex-1 pb-20 lg:pb-0 overflow-x-clip">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="flex-1 flex flex-col h-full"
          >
            <Suspense fallback={<div className="min-h-[70vh]" />}>{outlet}</Suspense>
          </motion.div>
        </AnimatePresence>
      </main>
      <SocialFeedSection />
      <Footer />
      <QuickContactWidget />
      <MobileStickyCTA />
      <CookieBanner />
      <ScrollToTopButton />
      <AiChatWidget />
    </div>
  );
};
