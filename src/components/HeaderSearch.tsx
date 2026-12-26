import type { SearchItem } from "@/lib/searchData";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command";

// Suchfenster der Kopfleiste (wird erst beim ersten Öffnen geladen)
const HeaderSearch = ({
  open,
  onOpenChange,
  onSelect,
  searchData,
  searchCategories,
  language,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onSelect: (to: string) => void;
  searchData: SearchItem[];
  searchCategories: string[];
  language: string;
}) => (
  <>
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        placeholder={
          language === "de"
            ? "Suchen Sie nach Seiten oder Inhalten..."
            : "Search for pages or content..."
        }
      />
      <CommandList>
        <CommandEmpty>
          {language === "de"
            ? "Keine Ergebnisse gefunden."
            : "No results found."}
        </CommandEmpty>
        {searchCategories.map((category) => (
          <CommandGroup key={category} heading={category}>
            {searchData
              .filter((item) => item.category === category)
              .map((item) => (
                <CommandItem
                  key={item.path}
                  value={`${item.label} ${item.keywords}`}
                  onSelect={() => onSelect(item.path)}
                  className="py-3 cursor-pointer"
                >
                  <span className="font-medium">{item.label}</span>
                </CommandItem>
              ))}
          </CommandGroup>
        ))}
      </CommandList>
    </CommandDialog>
  </>
);

export default HeaderSearch;
