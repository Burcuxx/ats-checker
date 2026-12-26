import { messages } from "@/messages";
import { CookieSettingsButton } from "./CookieSettingsButton";
import { PrivacyLink } from "./PrivacyLink";

export function SiteFooter() {
  return (
    <footer className="mx-auto flex max-w-page flex-wrap justify-center gap-x-4 gap-y-3 px-4 pt-6 pb-8 text-center text-[13px] text-faint print:hidden">
      <p>{messages.footer.disclaimer}</p>
      <PrivacyLink />
      <CookieSettingsButton label={messages.footer.cookieSettings} />
    </footer>
  );
}
