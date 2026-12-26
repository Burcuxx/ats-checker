import Link from "next/link";
import { CheckIcon, LockIcon } from "@/components/ui/icons";
import { messages } from "@/messages";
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
          <span className="text-[17px] font-extrabold tracking-[-0.02em]">{brand}</span>
        </Link>
        <p className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] text-muted max-sm:hidden">
          <LockIcon width="14" height="14" />
          {header.privacy}
        </p>
        <div className="max-sm:ml-auto">
          <ThemeMenu messages={header} />
        </div>
      </div>
    </StickyBar>
  );
}
