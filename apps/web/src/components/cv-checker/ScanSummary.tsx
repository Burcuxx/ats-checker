import { TextButton } from "@/components/ui/TextLink";
import { saveScan, type Scan } from "@/lib/scan-session";
import type { Messages } from "@/messages";

/** Says which CV and job ad the page is using, instead of an empty form. */
export function ScanSummary({ scan: { result, jobAd }, messages }: { scan: Scan; messages: Messages["scanSummary"] }) {
  const jobTitle = jobAd.trim().split("\n")[0];

  return (
    <div className="flex items-start gap-3 rounded-xl bg-sunken p-3.5 text-sm">
      <dl className="grid min-w-0 flex-1 grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1">
        <dt className="font-bold">{messages.cv}</dt>
        <dd className="truncate text-muted">{result.document.file?.name ?? messages.pastedCv}</dd>
        {jobTitle && (
          <>
            <dt className="font-bold">{messages.jobAd}</dt>
            <dd className="truncate text-muted">{jobTitle}</dd>
          </>
        )}
      </dl>
      <TextButton onClick={() => saveScan(null)}>{messages.change}</TextButton>
    </div>
  );
}
