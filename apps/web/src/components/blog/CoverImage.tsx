import Image from "next/image";
import { uploadUrl, type Cover } from "@/lib/blog/articles";
import { cn } from "@/lib/cn";

type CoverImageProps = {
  cover: Cover;
  alt: string;
  /** How wide the image is shown, so that the browser loads no more than it needs. */
  sizes: string;
  /** For an image at the top of the page. The others load when the visitor scrolls to them. */
  isFirst?: boolean;
  className?: string;
};

export function CoverImage({ cover, alt, sizes, isFirst = false, className }: CoverImageProps) {
  return (
    <Image
      src={uploadUrl(cover.url)}
      alt={alt}
      width={cover.width}
      height={cover.height}
      sizes={sizes}
      loading={isFirst ? "eager" : "lazy"}
      fetchPriority={isFirst ? "high" : "auto"}
      className={cn("aspect-video w-full bg-sunken object-cover", className)}
    />
  );
}
