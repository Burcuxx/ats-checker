import type { ReactNode } from "react";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { themeScript } from "@/lib/theme";
import "@/styles/global.css";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-theme is set before React loads, so a server/client mismatch is expected here
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
