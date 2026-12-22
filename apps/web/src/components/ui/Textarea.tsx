import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        // iOS zooms the page when a field smaller than 16px gets focus
        "block w-full resize-none rounded-xl border-[1.5px] border-line bg-sunken p-3 text-base transition-colors sm:text-sm placeholder:text-faint",
        "focus:border-primary focus:ring-3 focus:ring-primary-soft focus:outline-none",
        className,
      )}
      {...props}
    />
  );
}
