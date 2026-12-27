import { tailorRequestSchema } from "@/lib/ai/api";
import { handleAiRequest } from "@/lib/ai/server/handle-request";
import { tailorCv } from "@/lib/ai/server/tailor";

export const POST = (request: Request) => handleAiRequest("tailor", request, tailorRequestSchema, tailorCv);
