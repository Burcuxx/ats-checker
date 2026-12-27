import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { CookieConsent } from "@/components/layout/CookieConsent";
import { PrivacyLink } from "@/components/layout/PrivacyLink";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { CONTENT_SECURITY_POLICY } from "@/lib/content-security-policy";
import { IS_INDEXED } from "@/lib/site";
import { themeScript } from "@/lib/theme";
import { messages } from "@/messages";
import "@/styles/global.css";

export const metadata: Metadata = {
  // Not blocked in robots.txt: a search engine has to open a page to see that it must not show it
  robots: IS_INDEXED ? undefined : { index: false, follow: false },
  // Proves to Google Search Console that the site is ours
  verification: { google: "uUaS4BZwlAY_aWEUckw8NcOovejV74Kpla5rJY9CVew" },
};

// The canvas colors of the two themes
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1020" },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // data-theme is set before React loads, so a server/client mismatch is expected here
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* The development server needs eval and a socket, which the policy forbids */}
        {process.env.NODE_ENV === "production" && (
          <meta httpEquiv="Content-Security-Policy" content={CONTENT_SECURITY_POLICY} />
        )}
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        {/* First in the page, so that the keyboard reaches it right away */}
        <CookieConsent messages={messages.cookies} privacyLink={<PrivacyLink />} />
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
