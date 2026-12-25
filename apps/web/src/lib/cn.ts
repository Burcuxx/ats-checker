import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// Custom tokens from variables.css that tailwind-merge cannot recognise by itself.
const twMerge = extendTailwindMerge({
  extend: { theme: { radius: ["card"], shadow: ["bar", "card", "popover"], ease: ["out-soft"] } },
});

/** Joins class names. When Tailwind classes conflict, the last one wins. */
export function cn(...classes: ClassValue[]) {
  return twMerge(clsx(classes));
}
