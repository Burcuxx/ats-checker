import { factories } from '@strapi/strapi';
import { isPreviewToken, PREVIEW_TOKEN_HEADER } from '../../../article-preview';

export default factories.createCoreController('api::article.article', ({ strapi }) => ({
  // The addresses are public, and without this anyone could read drafts with ?status=draft
  async find(ctx) {
    ctx.query.status = 'published';
    return super.find(ctx);
  },
  /** The preview in the admin panel may read the draft, with a token for this one article. */
  async findOne(ctx) {
    const secret = strapi.config.get<string>('admin.auth.secret');
    const mayReadDraft = isPreviewToken(ctx.get(PREVIEW_TOKEN_HEADER), ctx.params.id, secret);
    if (!mayReadDraft) ctx.query.status = 'published';
    return super.findOne(ctx);
  },
}));
