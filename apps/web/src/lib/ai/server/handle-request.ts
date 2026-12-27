import type { z } from "zod";
import type { AiErrorCode } from "../api";
import { AiError, createAsk } from "./claude";
import type { Tools } from "./draft-graph";
import { embedLocally } from "./embedder";
import { createSearch, type Search } from "./search";
import { createUsageLimit, visitorOf } from "./usage-limit";
import { readWritingGuide } from "./writing-guide";

const STATUS: Record<AiErrorCode, number> = {
  tooLong: 400,
  notConfigured: 503,
  busy: 503,
  declined: 422,
  failed: 500,
  visitorLimit: 429,
  dailyLimit: 429,
};

/** Enough for suggestions and a letter for three jobs. */
const REQUESTS_PER_VISITOR = 6;
/** An estimate: at about half a cent for a request, this stays near 5 dollars a month. */
const REQUESTS_PER_DAY = 30;

const countRequest = createUsageLimit({
  perVisitor: REQUESTS_PER_VISITOR,
  total: Number(process.env.AI_DAILY_LIMIT || REQUESTS_PER_DAY),
});

const errorResponse = (code: AiErrorCode, status = STATUS[code]) => Response.json({ error: code }, { status });

let searchGuide: Search | null = null;

/** The guide is the same for everyone, so its vectors are made once. */
const getGuideSearch = async () => (searchGuide ??= await createSearch(embedLocally, await readWritingGuide()));

/** Reads the request, runs one of the AI tools and answers. Neither the texts nor the answer are stored or logged. */
export async function handleAiRequest<Input, Output>(
  name: string,
  request: Request,
  schema: z.ZodType<Input>,
  run: (tools: Tools, input: Input) => Promise<Output>,
): Promise<Response> {
  const input = schema.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    const isTooLong = input.error.issues.some(({ code }) => code === "too_big");
    return errorResponse(isTooLong ? "tooLong" : "failed", 400);
  }

  const limit = countRequest(visitorOf(request));
  if (limit) {
    console.info(`[ai] ${name}: ${limit}`);
    return errorResponse(limit);
  }

  const { ask, usage } = createAsk(request.signal);
  try {
    return Response.json(await run({ ask, embed: embedLocally, searchGuide: await getGuideSearch() }, input.data));
  } catch (error) {
    // The visitor left, so nobody reads this answer
    if (request.signal.aborted) return new Response(null, { status: 499 });
    const { code, detail } =
      error instanceof AiError ? error : { code: "failed" as const, detail: error instanceof Error ? error.name : "" };
    console.error(`[ai] ${name}: ${code}`, detail);
    return errorResponse(code);
  } finally {
    console.info(`[ai] ${name}: ${usage.calls} calls, ${usage.input} tokens in, ${usage.output} out`);
  }
}
