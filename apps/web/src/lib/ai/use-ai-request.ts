import { useEffect, useRef, useState } from "react";
import { BASE_PATH } from "@/lib/site";
import { AI_ERROR_CODES, type AiErrorCode } from "./api";

type RequestState<Result> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error"; code: AiErrorCode | "offline" }
  | { status: "done"; result: Result };

async function readError(response: Response): Promise<AiErrorCode> {
  const body: { error?: AiErrorCode } | null = await response.json().catch(() => null);
  return AI_ERROR_CODES.find((code) => code === body?.error) ?? "failed";
}

/** Sends one request at a time to an AI tool. Leaving the page cancels it. */
export function useAiRequest<Body, Result>(tool: "tailor" | "cover-letter") {
  const [state, setState] = useState<RequestState<Result>>({ status: "idle" });
  const controller = useRef<AbortController | null>(null);

  useEffect(() => () => controller.current?.abort(), []);

  async function send(body: Body) {
    controller.current?.abort();
    const { signal } = (controller.current = new AbortController());
    setState({ status: "loading" });
    try {
      const response = await fetch(`${BASE_PATH}/api/${tool}/`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
        signal,
      });
      const next: RequestState<Result> = response.ok
        ? { status: "done", result: await response.json() }
        : { status: "error", code: await readError(response) };
      if (!signal.aborted) setState(next);
    } catch {
      if (!signal.aborted) setState({ status: "error", code: "offline" });
    }
  }

  return { state, send };
}
