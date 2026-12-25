"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { cn } from "@/lib/cn";

function subscribeToScroll(onChange: () => void) {
  addEventListener("scroll", onChange, { passive: true });
  return () => removeEventListener("scroll", onChange);
}

const isPageScrolled = () => scrollY > 4;

/** Blends into the page at the top and turns into frosted glass once the page is scrolled. */
export function StickyBar({ children }: { children: ReactNode }) {
  const isScrolled = useSyncExternalStore(subscribeToScroll, isPageScrolled, () => false);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b print:hidden transition-[background-color,border-color,box-shadow] duration-300 ease-out-soft",
        isScrolled
          ? "border-line bg-canvas/85 shadow-bar backdrop-blur-md backdrop-saturate-115"
          : "border-transparent",
      )}
    >
      {children}
    </header>
  );
}
