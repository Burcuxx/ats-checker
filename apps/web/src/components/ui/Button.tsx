import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const variants = {
  primary:
    "rounded-xl bg-linear-135 from-primary to-primary-2 px-6.5 py-3 text-[15px] text-on-primary shadow-lg shadow-primary/35 hover:enabled:-translate-y-px disabled:bg-sunken disabled:bg-none disabled:text-muted disabled:opacity-100 disabled:shadow-none disabled:ring-1 disabled:ring-line disabled:ring-inset",
  soft: "rounded-[10px] bg-primary-soft px-4 py-2.5 text-sm text-primary hover:enabled:bg-primary/20",
  outline: "rounded-[10px] border border-line bg-sunken px-4 py-2 text-sm text-ink hover:enabled:border-primary/45",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  /** Ignores clicks but keeps keyboard focus, which a disabled button would lose. */
  loading?: boolean;
};

export function Button({
  variant = "primary",
  loading = false,
  type = "button",
  onClick,
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={loading ? (event) => event.preventDefault() : onClick}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center gap-2 font-semibold transition duration-150 ease-out-soft",
        "active:enabled:scale-97 disabled:cursor-not-allowed disabled:opacity-45 aria-disabled:cursor-progress aria-disabled:opacity-70",
        variants[variant],
        className,
      )}
      {...props}
    >
      {loading && (
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current/40 border-t-current" />
      )}
      {children}
    </button>
  );
}
