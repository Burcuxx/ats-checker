import type { AnalysisResult } from "@/lib/analyzer";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const MEASUREMENT_ID = "G-9NHKMPF2E1";
/** Other projects on the same domain have their own _ga_ cookies, so only these are deleted. */
const COOKIE_NAMES = ["_ga", `_ga_${MEASUREMENT_ID.slice(2)}`];
/** Google Analytics sends nothing and sets no cookies while this property of the window is true. */
const DISABLE_KEY = `ga-disable-${MEASUREMENT_ID}`;

declare global {
  interface Window {
    [DISABLE_KEY]?: boolean;
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

function loadScript() {
  // Local and preview copies of the site are not counted
  if (window.gtag || !location.href.startsWith(SITE_URL)) return;

  // The address of a preview contains the token that opens the draft
  if (location.pathname.includes("/blog/preview/")) return;

  const dataLayer: unknown[] = (window.dataLayer ??= []);
  window.gtag = function () {
    dataLayer.push(arguments); // eslint-disable-line prefer-rest-params -- gtag.js ignores arrays
  };
  window.gtag("js", new Date());
  // Fixed, because saving the report puts the name of the CV into the page title.
  // Google Analytics ignores the title when it is given in "config" below.
  window.gtag("set", { page_title: SITE_NAME });
  window.gtag("config", MEASUREMENT_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.append(script);
}

function deleteCookies() {
  for (const name of COOKIE_NAMES) {
    // Google Analytics sets them for the domain, and browsers only delete a cookie when the domain matches
    for (const domain of ["", `; domain=${location.hostname}`]) {
      document.cookie = `${name}=; max-age=0; path=/${domain}`;
    }
  }
}

/** Nothing is loaded from Google before the first time this is called with true. */
export function setAnalyticsEnabled(isEnabled: boolean) {
  window[DISABLE_KEY] = !isEnabled;
  if (isEnabled) loadScript();
  else deleteCookies();
}

/** Counts a scan. Nothing from the CV or the job ad is included, and the score only as a range. */
export function trackScan({ document, keywords, score }: AnalysisResult) {
  window.gtag?.("event", "cv_analyzed", {
    file_type: document.file?.extension ?? "pasted",
    has_job_ad: keywords !== null,
    score_band: Math.floor(score / 10) * 10,
  });
}
