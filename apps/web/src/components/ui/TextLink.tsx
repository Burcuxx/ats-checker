import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const styles = "touch-target cursor-pointer font-semibold text-primary hover:underline";

/** Goes to another page. */
export function TextLink({ className, ...props }: ComponentProps<typeof Link>) {
  return <Link className={cn(styles, className)} {...props} />;
}

/** Looks like a link, but does something on this page. */
export function TextButton({ className, ...props }: ComponentProps<"button">) {
  return <button type="button" className={cn(styles, className)} {...props} />;
}
