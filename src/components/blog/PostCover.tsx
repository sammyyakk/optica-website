import Image from "next/image";
import type { BlogPost } from "@/lib/blog/types";
import { CategoryIcon } from "./Icons";

/** Cover with hover zoom (parent needs `group`). Falls back to a glyph panel. */
export default function PostCover({
  post,
  sizes,
  priority = false,
  className = "",
}: {
  post: BlogPost;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <div className={`relative overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-ink ${className}`}>
      {post.coverImage ? (
        <Image
          src={post.coverImage}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
        />
      ) : (
        <div className="flex size-full items-center justify-center bg-ink-raised text-violet/70">
          <CategoryIcon category={post.category} className="size-14" />
        </div>
      )}
    </div>
  );
}

export function formatDate(iso: string, long = false) {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: long ? "long" : "short",
    year: "numeric",
  });
}
