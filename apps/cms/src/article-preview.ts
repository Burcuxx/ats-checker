import { createHmac, timingSafeEqual } from 'node:crypto';

export const PREVIEW_TOKEN_HEADER = 'x-preview-token';

/** Opens the draft of one article to whoever has the link. Made from a secret that Strapi already needs. */
export const previewToken = (documentId: string, secret: string) =>
  createHmac('sha256', secret).update(`article-preview:${documentId}`).digest('hex');

export function isPreviewToken(token: string, documentId: string, secret: string) {
  const expected = Buffer.from(previewToken(documentId, secret));
  const actual = Buffer.from(token);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
