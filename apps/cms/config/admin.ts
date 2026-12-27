import type { Core } from '@strapi/strapi';
import { previewToken } from '../src/article-preview';

/** The blog of the development server, see apps/web. */
const DEFAULT_BLOG_URL = 'http://localhost:3001/ats-checker/blog';

const config = ({ env }: Core.Config.Shared.ConfigParams): Core.Config.Admin => ({
  auth: {
    secret: env('ADMIN_JWT_SECRET')!,
  },
  apiToken: {
    salt: env('API_TOKEN_SALT')!,
  },
  transfer: {
    token: {
      salt: env('TRANSFER_TOKEN_SALT')!,
    },
  },
  preview: {
    enabled: true,
    config: {
      allowedOrigins: [new URL(env('BLOG_URL', DEFAULT_BLOG_URL)).origin],
      async handler(uid, { documentId, status }) {
        if (uid !== 'api::article.article' || !documentId) return undefined;
        const query = new URLSearchParams({
          status: status ?? 'draft',
          token: previewToken(documentId, env('ADMIN_JWT_SECRET')!),
        });
        return `${env('BLOG_URL', DEFAULT_BLOG_URL)}/preview/${documentId}/?${query}`;
      },
    },
  },
  secrets: {
    encryptionKey: env('ENCRYPTION_KEY')!,
  },
  flags: {
    nps: env.bool('FLAG_NPS', false),
    promoteEE: env.bool('FLAG_PROMOTE_EE', false),
    docLinks: env.bool('FLAG_DOC_LINKS', true),
  },
});

export default config;
