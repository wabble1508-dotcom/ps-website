import { useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import { FadeIn } from "@/components/FadeIn";
import { SectionHead } from "@/components/SectionHead";
import { useLanguage } from "@/components/LanguageContext";
import { useContactForm } from "@/components/ContactFormDialog";

// Portfolio: von uns gebaute Websites im Browser-Rahmen. Neue Projekte hier ergänzen
// (Bildschirmfoto 1200×750 nach public/media/portfolio/).
type L = { de: string; en: string; tr: string };

const PROJECTS: { name: string; url: string; image: string; type: L; tags: string[] }[] = [
  {
    name: "Matou Kfz Schilder Express",
    url: "https://matou-kfz-express.de/",
    image: "/media/portfolio/matou.jpg",
    type: { de: "Online-Shop & Zulassungsplattform", en: "Online shop & registration platform", tr: "Online mağaza ve tescil platformu" },
    tags: ["E-Commerce", "Konfigurator", "SEO"],
  },
  {
    name: "WebsiteNova",
    url: "https://websitenova.de/",
    image: "/media/portfolio/websitenova.jpg",
    type: { de: "SaaS-Plattform & Web-App", en: "SaaS platform & web app", tr: "SaaS platformu ve web uygulaması" },
    tags: ["Web-App", "SaaS", "KI"],
  },
];

const UI = {
  kicker: { de: "Portfolio", en: "Portfolio", tr: "Portföy" },
  title: { de: "Websites, die wir gebaut haben", en: "Websites we have built", tr: "Yaptığımız web siteleri" },
  subtitle: {
    de: "Echte Projekte, programmiert statt aus dem Baukasten – klicken Sie rein und sehen Sie selbst.",
    en: "Real projects, hand-coded rather than built with a site builder – click through and see for yourself.",
    tr: "Site oluşturucuyla değil, kodlanarak yapılmış gerçek projeler – tıklayın ve kendiniz görün.",
  },
  open: { de: "Live öffnen", en: "Open live", tr: "Canlı aç" },
  visit: { de: "Website ansehen", en: "Visit website", tr: "Siteyi ziyaret et" },
  nextTitle: { de: "Ihre Website als Nächstes?", en: "Your website next?", tr: "Sıradaki siteniz mi?" },
  nextText: {
    de: "Ab 49 € im Monat, 0 € Einrichtung – wir zeigen Ihnen gern, wie Ihre neue Website aussehen kann.",
    en: "From €49 a month, €0 setup – we'd be happy to show you what your new website could look like.",
    tr: "Aylık 49 €'dan, 0 € kurulum – yeni sitenizin nasıl görünebileceğini memnuniyetle gösteririz.",
  },
  nextBtn: { de: "Projekt anfragen", en: "Request a project", tr: "Proje talep et" },
};

// 3D-Laptop: Der Deckel klappt beim Hereinscrollen auf, der Bildschirm zeigt das gewählte Projekt.
const Laptop = ({ image, alt, href, cursor }: { image: string; alt: string; href: string; cursor: string }) => {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const lid = useTransform(scrollYProgress, [0.1, 0.95], reduce ? [0, 0] : [-88, 0]);
  const glow = useTransform(scrollYProgress, [0.6, 1], [0, 1]);
  const lift = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [60, 0]);
  return (
    <motion.div ref={ref} style={{ y: lift }} className="mx-auto w-full max-w-4xl">
      <div style={{ perspective: 1600 }} className="px-[6%]">
        <motion.a
          href={href}
          target="_blank"
          rel="noopener"
          data-cursor={cursor}
          style={{ rotateX: lid, transformOrigin: "50% 100%", transformStyle: "preserve-3d" }}
          className="block rounded-t-[18px] bg-[#1b2328] p-[1.6%] pb-[2.2%] shadow-[0_40px_90px_-40px_rgba(11,31,42,0.7)]"
        >
          <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-[#0b1f2a]">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.img
                key={image}
                src={image}
                alt={alt}
                loading="lazy"
                decoding="async"
                initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.06, filter: "blur(6px)" }}
                animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 h-full w-full object-cover object-top"
              />
            </AnimatePresence>
            <motion.div
              aria-hidden
              style={{ opacity: glow }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-transparent"
            />
          </div>
        </motion.a>
      </div>
      {/* Unterteil mit Griffmulde */}
      <div className="relative h-4 rounded-b-[22px] bg-gradient-to-b from-[#dfe6ea] to-[#aeb9bf] shadow-[0_30px_50px_-20px_rgba(11,31,42,0.5)] md:h-5">
        <div className="absolute left-1/2 top-0 h-1.5 w-[14%] -translate-x-1/2 rounded-b-lg bg-[#9aa7ae]" />
      </div>
      <div aria-hidden className="mx-auto mt-6 h-6 w-[80%] rounded-[50%] bg-[#0f7c86]/20 blur-2xl" />
    </motion.div>
  );
};

export const PortfolioSection = () => {
  const { language } = useLanguage();
  const { openForm } = useContactForm();
  const pick = (t: L) => (language === "en" ? t.en : language === "tr" ? t.tr : t.de);
  const [active, setActive] = useState(0);
  const project = PROJECTS[active];

  return (
    <section id="portfolio" className="scroll-mt-24 bg-white pb-24 pt-20 text-[#0b1f2a] md:pb-32">
      <div className="container mx-auto max-w-6xl px-4">
        <SectionHead index="02" kicker={pick(UI.kicker)} title={pick(UI.title)} sub={pick(UI.subtitle)} />
        <div role="tablist" aria-label={pick(UI.title)} className="mb-10 flex flex-wrap justify-center gap-2">
          {PROJECTS.map((p, i) => (
            <button
              key={p.name}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
                i === active ? "bg-[#0b1f2a] text-white" : "border border-[#0b1f2a]/15 bg-white text-[#3d5560] hover:border-[#0f7c86]/50 hover:text-[#0b1f2a]"
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
        <Laptop image={project.image} alt={`${project.name} – ${pick(project.type)}`} href={project.url} cursor={pick(UI.open)} />
        <div className="mx-auto mt-6 flex max-w-4xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-2xl font-semibold text-[#0b1f2a]">{project.name}</h3>
            <p className="text-[#3d5560]">{pick(project.type)}</p>
            <div className="mt-2 flex flex-wrap gap-1.5" data-no-translate>
              {project.tags.map((tag) => (
                <span key={tag} className="rounded-full border border-[#0b1f2a]/15 px-2.5 py-0.5 text-xs font-medium text-[#3d5560]">
                  {tag}
                </span>
              ))}
            </div>
          </div>
          <a href={project.url} target="_blank" rel="noopener" className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#0f7c86] hover:underline">
            {pick(UI.visit)} <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
        <FadeIn className="mt-12">
          <button
            type="button"
            onClick={() => openForm("contact", "Portfolio")}
            className="glass group flex w-full flex-col items-center gap-3 rounded-2xl p-8 text-center transition-colors hover:border-[#0f7c86]/40 sm:flex-row sm:text-left"
          >
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#0f7c86]/10 text-[#0f7c86] transition-transform group-hover:scale-110">
              <Plus className="h-7 w-7" />
            </span>
            <span className="flex-1">
              <span className="block text-lg font-semibold text-[#0b1f2a]">{pick(UI.nextTitle)}</span>
              <span className="block text-sm text-[#3d5560]">{pick(UI.nextText)}</span>
            </span>
            <span className="rounded-lg bg-[#0b1f2a] px-5 py-2.5 text-sm font-semibold text-white">{pick(UI.nextBtn)}</span>
          </button>
        </FadeIn>
      </div>
    </section>
  );
};
