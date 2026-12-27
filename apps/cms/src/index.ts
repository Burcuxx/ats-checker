import { defineApp } from '@strapi/strapi';
import { registerWritingAssistant } from './writing-assistant';

export default defineApp({
  register({ strapi }) {
    registerWritingAssistant(strapi);
  },
});
