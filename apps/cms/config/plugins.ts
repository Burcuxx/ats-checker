import type { Core } from '@strapi/strapi';

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

const config = (): Core.Config.Plugin => ({
  upload: {
    config: {
      sizeLimit: MAX_UPLOAD_BYTES,
      security: {
        // The blog shows only pictures. An SVG can contain scripts
        allowedTypes: ['image/*'],
        deniedTypes: ['image/svg+xml'],
      },
    },
  },
});

export default config;
