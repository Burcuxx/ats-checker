import { useId } from "react";
import { Popover } from "@/components/ui/Popover";
import { SettingsIcon } from "@/components/ui/icons";
import type { Locale, Messages } from "@/i18n";
import { LanguageLinks } from "./LanguageLinks";
import { ThemePicker } from "./ThemePicker";

type PreferencesProps = { locale: Locale; messages: Messages["header"] };

const GROUP_LABEL = "mb-1.5 text-xs font-semibold text-muted";

export function Preferences({ locale, messages }: PreferencesProps) {
  const warningId = useId();

  return (
    <Popover
      label={messages.preferences}
      triggerClassName="group touch-target inline-flex min-h-8.5 items-center gap-1.5 rounded-full border border-line bg-surface px-3 text-xs font-bold text-muted transition-colors hover:border-primary/40 hover:text-ink aria-expanded:border-primary/40 aria-expanded:text-ink"
      trigger={
        <>
          <SettingsIcon
            width="16"
            height="16"
            className="transition-transform duration-400 ease-out-soft group-aria-expanded:rotate-60"
          />
          <span className="sr-only">{messages.preferences}</span>
          <span className="uppercase">{locale}</span>
        </>
      }
    >
      <p className="mb-3 text-sm font-bold">{messages.preferences}</p>
      <p className={GROUP_LABEL}>{messages.theme}</p>
      <ThemePicker label={messages.theme} optionLabels={messages.themes} />
      <p className={`${GROUP_LABEL} mt-3.5`}>{messages.language}</p>
      {/* The id is on the wrapper: a hidden element that is referenced directly would still be read out */}
      <div id={warningId}>
        <p className="mb-2 hidden rounded-[10px] bg-warn-soft px-3 py-2 text-xs text-warn in-data-[cv-draft]:block">
          {messages.languageWarning}
        </p>
      </div>
      <LanguageLinks label={messages.language} locale={locale} describedBy={warningId} />
    </Popover>
  );
}
