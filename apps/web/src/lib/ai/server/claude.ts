import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import type { AiErrorCode } from "../api";

const MODEL = process.env.AI_MODEL || "claude-haiku-5-5";
/** Includes the thinking of the model, not only its answer. */
const MAX_TOKENS = 8_000;
const TIMEOUT_MS = 60_000;

export class AiError extends Error {
  constructor(
    readonly code: AiErrorCode,
    /** For the log, so it never contains words of the visitor or of the model. */
    readonly detail = "",
  ) {
    super(code);
  }
}

type Question<T> = {
  system: string;
  prompt: string;
  /** The shape of the answer. */
  schema: z.ZodType<T>;
  effort: "low" | "medium" | "high";
};

/** Asks one question. The nodes of the graph depend on this type, so tests can answer without a network. */
export type Ask = <T>(question: Question<T>) => Promise<T>;

let client: Anthropic | null = null;

/** The messages of the API are about the request. Other errors, such as a failed JSON.parse, can quote the answer. */
const describe = (error: unknown) =>
  error instanceof Anthropic.APIError ? error.message : error instanceof Error ? error.name : "";

function toAiError(error: unknown): AiError {
  if (error instanceof AiError) return error;
  // Without any key the SDK throws a general error before it sends the request
  const hasNoKey = error instanceof Error && error.message.includes("authentication method");
  if (hasNoKey || error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) {
    return new AiError("notConfigured", describe(error));
  }
  if (error instanceof Anthropic.RateLimitError || error instanceof Anthropic.InternalServerError) {
    return new AiError("busy", describe(error));
  }
  return new AiError("failed", describe(error));
}

/** Starts a question counter, so that the cost of one request can be logged. The signal stops it when the visitor leaves. */
export function createAsk(signal?: AbortSignal): { ask: Ask; usage: { calls: number; input: number; output: number } } {
  const usage = { calls: 0, input: 0, output: 0 };

  const ask: Ask = async ({ system, prompt, schema, effort }) => {
    try {
      client ??= new Anthropic({ timeout: TIMEOUT_MS });
      const format = zodOutputFormat(schema);
      // Not messages.parse(), which reads the answer before the reason for stopping can be checked
      const response = await client.messages.create(
        {
          model: MODEL,
          max_tokens: MAX_TOKENS,
          system,
          messages: [{ role: "user", content: prompt }],
          output_config: { effort, format },
        },
        { signal },
      );
      usage.calls += 1;
      usage.input += response.usage.input_tokens;
      usage.output += response.usage.output_tokens;

      if (response.stop_reason === "refusal") throw new AiError("declined");
      if (response.stop_reason !== "end_turn") throw new AiError("failed", `stopped by ${response.stop_reason}`);
      return format.parse(response.content.map((block) => (block.type === "text" ? block.text : "")).join(""));
    } catch (error) {
      throw toAiError(error);
    }
  };

  return { ask, usage };
}
