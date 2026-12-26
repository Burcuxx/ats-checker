/**
 * The page may only send requests to its own site and to Google Analytics, which loads only after consent: a second
 * guard, besides the code, against a CV leaving the browser.
 * It does not cover the PDF worker, which follows the HTTP headers of its own file.
 * 'unsafe-inline' is needed because a static export cannot give its inline scripts a nonce.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://*.google-analytics.com https://www.googletagmanager.com",
  "font-src 'self' data:",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
  "worker-src 'self' blob:",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");
