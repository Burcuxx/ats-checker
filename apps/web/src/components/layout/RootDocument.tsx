import type { ReactNode } from "react";
import type { Locale } from "@/i18n";
import { themeScript } from "@/lib/theme";
import { SiteHeader } from "./SiteHeader";
import "@/styles/global.css";

/** The <html> shell shared by the root layout of each language. */
export function RootDocument({ locale, children }: { locale: Locale; children: ReactNode }) {
  return (
    // data-theme is set before React loads, so a server/client mismatch is expected here
    <html lang={locale} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <SiteHeader locale={locale} />
        {children}
      </body>
    </html>
  );
}
