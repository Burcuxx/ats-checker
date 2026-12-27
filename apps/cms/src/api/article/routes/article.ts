import { factories } from '@strapi/strapi';

/** The blog reads published articles without a login. Writing is possible only in the admin panel. */
export default factories.createCoreRouter('api::article.article', {
  only: ['find', 'findOne'],
  config: { find: { auth: false }, findOne: { auth: false } },
});
