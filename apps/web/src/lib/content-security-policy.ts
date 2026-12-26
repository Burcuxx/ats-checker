/**
 * The page may only send requests to its own site: a second guard, besides the code, against a CV leaving the browser.
 * It does not cover the PDF worker, which follows the HTTP headers of its own file.
 * 'unsafe-inline' is needed because a static export cannot give its inline scripts a nonce.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");
