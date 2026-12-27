import { Demo } from "./Demo";

/** Temporary, only to look at the search on this computer. */
export default function RagDemoPage() {
  return (
    <main className="mx-auto max-w-[900px] px-4 pt-8 pb-16">
      <h1 className="text-3xl font-extrabold tracking-tight">What RAG finds in a CV</h1>
      <p className="mt-2 mb-6 text-muted">For each requirement, the search picks the 3 closest lines of the CV. It runs on this computer, and nothing is sent to Claude.</p>
      <Demo />
    </main>
  );
}
