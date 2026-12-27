"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

type SiteNavProps = { label: string; links: { href: string; label: string }[] };

export function SiteNav({ label, links }: SiteNavProps) {
  const pathname = usePathname();

  return (
    <nav aria-label={label} className="ml-auto">
      <ul role="list" className="flex items-center">
        {links.map(({ href, label }) => {
          const isCurrent = pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "touch-target px-1.5 py-2 text-[13px] font-semibold whitespace-nowrap text-muted hover:text-ink sm:px-3 sm:text-sm",
                  isCurrent && "text-primary",
                )}
              >
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
