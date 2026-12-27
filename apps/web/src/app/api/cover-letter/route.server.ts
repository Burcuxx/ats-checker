import { letterRequestSchema } from "@/lib/ai/api";
import { writeCoverLetter } from "@/lib/ai/server/cover-letter";
import { handleAiRequest } from "@/lib/ai/server/handle-request";

export const POST = (request: Request) => handleAiRequest("cover letter", request, letterRequestSchema, writeCoverLetter);
