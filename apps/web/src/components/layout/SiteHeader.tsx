import Link from "next/link";
import { CheckIcon, LockIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { WITH_SERVER } from "@/lib/features";
import { messages } from "@/messages";
import { SiteNav } from "./SiteNav";
import { StickyBar } from "./StickyBar";
import { ThemeMenu } from "./ThemeMenu";

export function SiteHeader() {
  const { brand, header } = messages;

  return (
    <StickyBar>
      <div className="mx-auto flex max-w-page items-center gap-2 px-4 py-3.5">
        <Link href="/" className="touch-target flex items-center gap-2.5 rounded-[10px] pr-1.5">
          <span className="grid size-8.5 place-items-center rounded-[10px] bg-linear-135 from-primary to-primary-2 text-on-primary">
            <CheckIcon width="18" height="18" strokeWidth="2.4" />
          </span>
          <span className="text-[17px] font-extrabold tracking-[-0.02em] whitespace-nowrap max-[359px]:sr-only">{brand}</span>
        </Link>
        {WITH_SERVER ? (
          <SiteNav
            label={header.nav}
            links={[
              { href: "/cover-letter/", label: header.coverLetter },
              { href: "/blog/", label: header.blog },
            ]}
          />
        ) : (
          <p className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] text-muted max-sm:hidden">
            <LockIcon width="14" height="14" />
            {header.privacy}
          </p>
        )}
        <div className={cn(!WITH_SERVER && "max-sm:ml-auto")}>
          <ThemeMenu messages={header} />
        </div>
      </div>
    </StickyBar>
  );
}
