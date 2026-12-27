import type { AiErrorCode } from "../api";

type Limits = { perVisitor: number; total: number };

/**
 * Counts the requests of one day (UTC), for each visitor and for all together. The numbers live in the memory of one
 * server: a restart clears them, so the spend limit in the Anthropic Console stays the last safety net.
 */
export function createUsageLimit({ perVisitor, total }: Limits) {
  let today = "";
  let all = 0;
  const byVisitor = new Map<string, number>();

  /** Counts a request, or says which limit it is over. */
  return (visitor: string, now = new Date()): Extract<AiErrorCode, "visitorLimit" | "dailyLimit"> | null => {
    const day = now.toISOString().slice(0, 10);
    if (day !== today) {
      today = day;
      all = 0;
      byVisitor.clear();
    }
    const used = byVisitor.get(visitor) ?? 0;
    if (used >= perVisitor) return "visitorLimit";
    // Written this way around so that a setting that is not a number closes the tools instead of opening them
    if (!(all < total)) return "dailyLimit";
    all += 1;
    byVisitor.set(visitor, used + 1);
    return null;
  };
}

/** The last address is the one that our own server or proxy added. A visitor can make up the ones before it. */
export const visitorOf = (request: Request) =>
  request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
