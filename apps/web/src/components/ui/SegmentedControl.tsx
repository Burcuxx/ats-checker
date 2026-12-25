"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { segmentedItem, segmentedSelected, segmentedTrack } from "./segmented-styles";

type SegmentedControlProps<T extends string> = {
  /** Group name for screen readers. */
  label: string;
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

/** Single-choice button group. Built on radio inputs, so arrow keys work too. */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedControlProps<T>) {
  const name = useId();
  const selected = options.findIndex((option) => option.value === value);

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn(segmentedTrack, "relative inline-grid", className)}
    >
      {selected >= 0 && (
        <span
          aria-hidden="true"
          className={cn(
            segmentedSelected,
            "absolute inset-y-[3px] left-[3px] rounded-lg transition-transform duration-300 ease-out-soft",
          )}
          style={{
            width: `calc((100% - 6px) / ${options.length})`,
            transform: `translateX(${selected * 100}%)`,
          }}
        />
      )}
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            segmentedItem,
            "has-checked:text-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-1 has-focus-visible:outline-primary",
          )}
        >
          <input
            type="radio"
            className="sr-only"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
