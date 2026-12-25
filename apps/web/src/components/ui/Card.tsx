import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        // A card that continues on another printed page keeps its border and padding on both
        "rounded-card border border-line bg-surface p-5.5 shadow-card print:box-decoration-clone",
        className,
      )}
      {...props}
    />
  );
}
