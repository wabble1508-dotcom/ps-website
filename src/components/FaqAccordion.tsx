import { useId, useState } from "react";
import { Plus } from "lucide-react";

// Fragen zum Aufklappen. Die Antworten bleiben im HTML (für Google und KI-Suchen),
// sie werden nur weich ein- und ausgeklappt.
export const FaqAccordion = ({ items }: { items: { question: string; answer: string }[] }) => {
  const [open, setOpen] = useState<number | null>(0);
  const base = useId();
  return (
    <div className="border-t border-border">
      {items.map((f, i) => {
        const isOpen = open === i;
        const id = `${base}-${i}`;
        return (
          <div key={f.question} className="border-b border-border">
            <h3>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:text-[#7ee3ee]"
              >
                {f.question}
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border transition-transform duration-300 ${isOpen ? "rotate-45 bg-primary text-white" : ""}`}
                  aria-hidden="true"
                >
                  <Plus className="h-4 w-4" />
                </span>
              </button>
            </h3>
            <div
              id={id}
              role="region"
              className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <div className="overflow-hidden">
                <p className="max-w-3xl pb-6 text-base leading-relaxed text-muted-foreground">{f.answer}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
