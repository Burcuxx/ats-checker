import Image from "next/image";
import Link from "next/link";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { uploadUrl } from "@/lib/blog/articles";

/** Shows the Markdown of an article. HTML inside the text is not run. */
export function ArticleBody({ body }: { body: string }) {
  return (
    <div className="article">
      <Markdown
        remarkPlugins={[remarkGfm]}
        urlTransform={(url, key) => (key === "src" && url.includes("/uploads/") ? uploadUrl(url) : safeUrl(url))}
        components={{
          // Links inside the site need the base path, which next/link adds
          a: ({ href = "", children }) =>
            /^\/(?!\/)/.test(href) ? <Link href={href}>{children}</Link> : <a href={href}>{children}</a>,
          // Markdown does not know the size of a picture, so CSS corrects the shape as soon as it has loaded
          img: ({ src, alt = "" }) =>
            typeof src === "string" && src.startsWith(uploadUrl("/uploads/")) ? (
              <Image src={src} alt={alt} width={1456} height={819} sizes="(min-width: 760px) 728px, 100vw" />
            ) : (
              // A picture from another site cannot be resized by this one
              // eslint-disable-next-line @next/next/no-img-element
              <img src={src} alt={alt} loading="lazy" />
            ),
          // Wide tables scroll by themselves instead of widening the page
          table: ({ children }) => (
            <div className="table-scroll" tabIndex={0}>
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {body}
      </Markdown>
    </div>
  );
}

/** Only web addresses, mail links and links inside the site. */
const safeUrl = (url: string) => (/^(https?:|mailto:|[/#])/i.test(url) ? url : "");
