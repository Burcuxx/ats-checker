import { Popover } from "@/components/ui/Popover";
import { SettingsIcon } from "@/components/ui/icons";
import type { Messages } from "@/messages";
import { ThemePicker } from "./ThemePicker";

export function ThemeMenu({ messages }: { messages: Messages["header"] }) {
  return (
    <Popover
      label={messages.theme}
      triggerClassName="group touch-target grid size-8.5 place-items-center rounded-full border border-line bg-surface text-muted transition-colors hover:border-primary/40 hover:text-ink aria-expanded:border-primary/40 aria-expanded:text-ink"
      trigger={
        <>
          <SettingsIcon
            width="16"
            height="16"
            className="transition-transform duration-400 ease-out-soft group-aria-expanded:rotate-60"
          />
          <span className="sr-only">{messages.theme}</span>
        </>
      }
    >
      <p className="mb-2 text-sm font-bold">{messages.theme}</p>
      <ThemePicker label={messages.theme} optionLabels={messages.themes} />
    </Popover>
  );
}
