import type { AiErrorCode } from "@/lib/ai/api";
import { aiMessages } from "@/messages/ai";

export function AiError({ code }: { code: AiErrorCode | "offline" }) {
  return (
    <p role="alert" className="mt-4 rounded-[10px] bg-bad-soft px-3 py-2.5 text-[13px] text-bad">
      {aiMessages.errors[code]}
    </p>
  );
}
