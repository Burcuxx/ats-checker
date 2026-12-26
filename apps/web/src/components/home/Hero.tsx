import type { Messages } from "@/messages";

export function Hero({ messages }: { messages: Messages["hero"] }) {
  return (
    <header className="mx-auto max-w-[760px] pt-9 pb-7 text-center print:hidden">
      <p className="mb-2.5 text-xs font-bold tracking-[0.08em] text-balance text-primary uppercase">{messages.eyebrow}</p>
      <h1 className="mb-3 text-[clamp(34px,6vw,58px)] leading-[1.04] font-extrabold tracking-[-0.03em] text-balance">
        {messages.titleStart}{" "}
        {/* The padding keeps descenders such as g inside the clipped background */}
        <span className="bg-linear-90 from-primary to-primary-2 bg-clip-text pb-[0.15em] text-transparent">
          {messages.titleHighlight}
        </span>
      </h1>
      <p className="mx-auto max-w-[620px] text-[17px] text-pretty text-muted">{messages.description}</p>
    </header>
  );
}
