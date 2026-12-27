import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export function PageTitle({ className, ...props }: ComponentProps<"h1">) {
  return (
    <h1
      className={cn("text-[clamp(28px,5vw,38px)] leading-[1.15] font-extrabold tracking-[-0.02em] text-balance", className)}
      {...props}
    />
  );
}
