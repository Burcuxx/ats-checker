import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Badge } from "./Badge";
import { segmentedItem, segmentedSelected, segmentedTrack } from "./segmented-styles";

type Tab<T extends string> = {
  value: T;
  /** The short label is used on phones. */
  label: { long: string; short: string };
  /** Number of items inside and what it means for screen readers ("9 missing"); hidden when 0. */
  count?: { value: number; label: string };
  content: ReactNode;
};

type TabsProps<T extends string> = {
  /** Group name for screen readers. */
  label: string;
  tabs: readonly Tab<T>[];
  value: T;
  onChange: (value: T) => void;
};

/** The index of the tab that a key moves to, or null for other keys. */
function targetOfKey(key: string, current: number, count: number): number | null {
  switch (key) {
    case "ArrowLeft":
      return (current - 1 + count) % count;
    case "ArrowRight":
      return (current + 1) % count;
    case "Home":
      return 0;
    case "End":
      return count - 1;
    default:
      return null;
  }
}

/**
 * Only the selected tab is in the tab order; arrow keys, Home and End move between them.
 * On paper all panels are shown below each other (see global.css).
 */
export function Tabs<T extends string>({ label, tabs, value, onChange }: TabsProps<T>) {
  const id = useId();
  const listRef = useRef<HTMLDivElement>(null);

  function handleKeyDown(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return; // Browser shortcuts such as Alt + ←
    const current = tabs.findIndex((tab) => tab.value === value);
    const target = targetOfKey(event.key, current, tabs.length);
    if (target === null) return;

    event.preventDefault();
    onChange(tabs[target].value);
    listRef.current?.querySelectorAll<HTMLElement>("[role=tab]")[target].focus();
  }

  return (
    <>
      {/* The padding keeps the focus outline visible while the list can scroll sideways */}
      <div className="-m-1 overflow-x-auto p-1 [scrollbar-width:none] print:hidden">
        <div
          ref={listRef}
          role="tablist"
          aria-label={label}
          onKeyDown={handleKeyDown}
          className={cn(segmentedTrack, "inline-grid auto-cols-max pointer-coarse:h-12.5")}
        >
          {tabs.map((tab) => {
            const isSelected = tab.value === value;
            return (
              <button
                key={tab.value}
                type="button"
                role="tab"
                id={`${id}-tab-${tab.value}`}
                aria-controls={`${id}-panel-${tab.value}`}
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => onChange(tab.value)}
                // Also runs when an arrow key selects a tab that is partly outside a narrow screen
                onFocus={(event) => event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })}
                className={cn(
                  segmentedItem,
                  "font-semibold sm:px-3.5 sm:text-sm",
                  isSelected && [segmentedSelected, "text-ink"],
                )}
              >
                <span className="sm:hidden">{tab.label.short}</span>
                <span className="max-sm:hidden">{tab.label.long}</span>
                {tab.count && tab.count.value > 0 && (
                  <>
                    <Badge
                      aria-hidden="true"
                      tone="primary"
                      className="px-1.5 py-0.5 text-[11px] leading-none font-bold tabular-nums"
                    >
                      {tab.count.value}
                    </Badge>
                    <span className="sr-only">{tab.count.label}</span>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.value}
          role="tabpanel"
          id={`${id}-panel-${tab.value}`}
          aria-labelledby={`${id}-tab-${tab.value}`}
          tabIndex={0}
          hidden={tab.value !== value}
          className="mt-5 rounded-card transition-opacity duration-250 ease-out-soft starting:opacity-0 print:mt-8"
        >
          {tab.content}
        </div>
      ))}
    </>
  );
}
