"use client";

import { useState } from "react";
import { Report } from "@/components/report/Report";
import { Card } from "@/components/ui/Card";
import { trackScan } from "@/lib/analytics/google-analytics";
import { cn } from "@/lib/cn";
import { saveScan, useSession } from "@/lib/scan-session";
import { messages, type Messages } from "@/messages";
import { reportMessages } from "@/messages/report";
import { CvScanner } from "./CvScanner";
import { ScanSummary } from "./ScanSummary";

export function CvChecker({ formMessages }: { formMessages: Messages["form"] }) {
  const { scan } = useSession();
  // After coming back from another page the report is still there, but a new form would be empty
  const [returnedTo] = useState(scan);

  return (
    <>
      <div className={cn(scan && "print:hidden")}>
        {scan && scan === returnedTo ? (
          <Card>
            <ScanSummary scan={scan} messages={messages.scanSummary} />
          </Card>
        ) : (
          <CvScanner
            messages={formMessages}
            onScan={(next) => {
              saveScan(next);
              if (next) trackScan(next.result);
            }}
          />
        )}
      </div>
      {scan && <Report scan={scan} messages={reportMessages} />}
    </>
  );
}
