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
    <div className={`relative ${className}`}>
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-6 -z-10 bg-[radial-gradient(closest-side,rgb(111_76_255/0.45),rgb(233_30_99/0.14)_60%,transparent)] opacity-70 blur-2xl transition-opacity duration-700 group-hover:opacity-100"
      />
      <div className="card absolute inset-0 p-2">
        <div className="relative size-full overflow-hidden rounded-[14px] bg-ink">
          {post.coverImage ? (
            <Image
              src={post.coverImage}
              alt=""
              fill
              sizes={sizes}
              priority={priority}
              className="object-cover transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-[1.04] group-focus-visible:scale-[1.04]"
            />
          ) : (
            <div className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgb(111_76_255/0.5),rgb(18_3_57)_70%)] text-violet">
              <CategoryIcon category={post.category} className="size-14 drop-shadow-[0_0_18px_rgb(164_143_245/0.8)]" />
            </div>
          )}
          <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(110deg,transparent_35%,rgb(255_255_255/0.14)_50%,transparent_65%)] -translate-x-full transition-transform duration-1000 ease-(--ease-out-expo) group-hover:translate-x-full" />
        </div>
      </div>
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
