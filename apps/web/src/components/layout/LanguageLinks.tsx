import Link from "next/link";
import { segmentedItem, segmentedSelected, segmentedTrack } from "@/components/ui/segmented-styles";
import { LOCALE_NAMES, LOCALE_PATHS, LOCALES, type Locale } from "@/i18n";
import { cn } from "@/lib/cn";

type LanguageLinksProps = {
  label: string;
  locale: Locale;
  /** Id of a note about switching to another language. */
  describedBy?: string;
};

/** Links rather than buttons: each language is a page of its own. */
export function LanguageLinks({ label, locale, describedBy }: LanguageLinksProps) {
  return (
    <nav aria-label={label} className={cn(segmentedTrack, "pointer-coarse:h-12.5")}>
      {LOCALES.map((option) => (
        <Link
          key={option}
          href={LOCALE_PATHS[option]}
          lang={option}
          hrefLang={option}
          aria-current={option === locale || undefined}
          aria-describedby={option === locale ? undefined : describedBy}
          className={cn(segmentedItem, option === locale && [segmentedSelected, "text-ink"])}
        >
          {LOCALE_NAMES[option]}
        </Link>
      ))}
    </nav>
  );
}
