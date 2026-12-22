import type { Metadata } from "next";
import { ComponentPreview } from "@/components/ComponentPreview";

export const metadata: Metadata = {
  title: "Components",
  robots: { index: false },
};

export default function ComponentsPage() {
  return (
    <main className="mx-auto max-w-page px-4 py-10">
      <h1 className="mb-6 text-3xl font-extrabold tracking-tight">Components</h1>
      <ComponentPreview />
    </main>
  );
}
