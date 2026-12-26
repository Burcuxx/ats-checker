import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { ReportMessages } from "@/messages/report";

/** Opens the print dialog. Browsers suggest the page title as the name of the PDF, so it changes for that moment. */
function printAs(name: string) {
  const pageTitle = document.title;
  addEventListener("afterprint", () => (document.title = pageTitle), { once: true });
  document.title = name;
  window.print();
}

type SaveReportProps = {
  /** Suggested name of the PDF. */
  fileName: string;
  messages: ReportMessages["save"];
};

/** The browser itself makes the PDF, so the report never leaves the device. */
export function SaveReport({ fileName, messages }: SaveReportProps) {
  return (
    <Card className="mt-4 flex flex-wrap items-center justify-between gap-4 print:hidden">
      <div className="max-w-[34rem]">
        <h2 className="mb-0.5 text-[17px] font-bold tracking-tight">{messages.title}</h2>
        <p className="text-sm text-muted">{messages.hint}</p>
      </div>
      <Button variant="soft" onClick={() => printAs(fileName)} className="max-sm:w-full pointer-coarse:min-h-11">
        {messages.button}
      </Button>
    </Card>
  );
}
