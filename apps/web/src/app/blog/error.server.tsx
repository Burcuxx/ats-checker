"use client";

import { BlogLayout } from "@/components/blog/BlogLayout";
import { Notice } from "@/components/ui/Notice";
import { blogMessages } from "@/messages/blog";

/** Shown when the CMS does not answer. */
export default function BlogError() {
  return (
    <BlogLayout>
      <Notice tone="warn">{blogMessages.error}</Notice>
    </BlogLayout>
  );
}
