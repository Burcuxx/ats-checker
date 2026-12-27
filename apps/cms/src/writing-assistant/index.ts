import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import type { Core } from '@strapi/strapi';
import type { Context } from 'koa';
import { requestSchema, TASKS, type Task } from './tasks';

/** Includes the thinking of the model and a long article. */
const MAX_TOKENS = 32_000;
const TIMEOUT_MS = 180_000;

let client: Anthropic | null = null;

async function runTask(task: Task, text: string) {
  client ??= new Anthropic({ timeout: TIMEOUT_MS });
  const { system, schema } = TASKS[task];
  const stream = client.messages.stream({
    model: process.env.AI_MODEL || 'claude-haiku-5-5',
    max_tokens: MAX_TOKENS,
    system,
    messages: [{ role: 'user', content: text }],
    output_config: { effort: 'medium', format: zodOutputFormat(schema) },
  });
  const message = await stream.finalMessage();
  if (message.stop_reason !== 'end_turn' || !message.parsed_output) {
    throw new Error(`No usable answer: ${message.stop_reason}`);
  }
  return message.parsed_output;
}

/** Adds the address that the panel in the editor calls. Only people who are logged in to the admin panel can use it. */
export function registerWritingAssistant(strapi: Core.Strapi) {
  strapi.server.routes({
    type: 'admin',
    routes: [
      {
        method: 'POST',
        path: '/writing-assistant',
        info: { type: 'admin' },
        config: { policies: ['admin::isAuthenticatedAdmin'] },
        async handler(ctx: Context) {
          const request = requestSchema.safeParse(ctx.request.body);
          if (!request.success) return ctx.badRequest('The text is empty or too long.');
          try {
            ctx.body = await runTask(request.data.task, request.data.text);
          } catch (error) {
            strapi.log.error(`Writing assistant: ${error instanceof Error ? error.message : error}`);
            ctx.status = 502;
            ctx.body = { error: { message: 'The AI service did not answer. Check the API key and the log of Strapi.' } };
          }
        },
      },
    ],
  });
}
