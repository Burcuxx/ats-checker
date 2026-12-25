import type { ReactNode } from "react";

/** Names a section on paper, where the tab that names it on the screen is missing. */
export function PrintTitle({ children }: { children: ReactNode }) {
  return <h2 className="mb-3.5 hidden text-[22px] font-extrabold tracking-tight print:block">{children}</h2>;
}
