"use client";

import { useEffect, useId, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type PopoverProps = {
  /** Content of the button that opens the panel. */
  trigger: ReactNode;
  triggerClassName?: string;
  /** Name of the panel for screen readers. */
  label: string;
  /** Rendered only while the panel is open. */
  children: ReactNode;
};

/** A button with a small panel below it. Escape, a click outside or moving focus away closes it. */
export function Popover({ trigger, triggerClassName, label, children }: PopoverProps) {
  const panelId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setIsOpen(false);
      triggerRef.current?.focus();
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    // relatedTarget is null when a non-focusable part of the panel is clicked
    if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
  }

  return (
    <div ref={rootRef} className="relative" onBlur={handleBlur}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? panelId : undefined}
        onClick={() => setIsOpen(!isOpen)}
        className={cn("cursor-pointer", triggerClassName)}
      >
        {trigger}
      </button>
      {isOpen && (
        <div
          id={panelId}
          role="group"
          aria-label={label}
          className="absolute top-[calc(100%+8px)] right-0 z-20 w-[min(300px,calc(100vw-32px))] origin-top-right animate-pop-in rounded-[14px] border border-line bg-surface p-4 shadow-popover"
        >
          {children}
        </div>
      )}
    </div>
  );
}
