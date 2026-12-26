import type { Metadata } from "next";
import Link from "next/link";
import { messages } from "@/messages";

const { title, description, openChecker } = messages.notFound;

export const metadata: Metadata = { title: `${title} | ATS Checker` };

export default function NotFoundPage() {
  return (
    <main className="mx-auto max-w-[760px] px-4 py-24 text-center">
      <h1 className="mb-2 text-3xl font-extrabold tracking-tight">{title}</h1>
      <p className="mb-6 text-muted">{description}</p>
      <Link href="/" className="touch-target font-semibold text-primary hover:underline">
        {openChecker}
      </Link>
    </main>
  );
}
