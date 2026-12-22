import Image from "next/image";
import clsx from "clsx";
import type { BlogPost } from "@/lib/blog/types";
import { CategoryIcon } from "./Icons";

/**
 * Cover set into a polished frame. Parent needs `group` for the hover light.
 * With `parallax` the picture is taller than its frame so a scrub can slide it
 * (the parent animates `[data-par]`). Without a picture a faceted panel stands in.
 */
export default function PostCover({
  post,
  sizes,
  priority = false,
  parallax = false,
  className = "",
}: {
  post: BlogPost;
  sizes: string;
  priority?: boolean;
  parallax?: boolean;
  className?: string;
}) {
  return (
    <div className={clsx("relative isolate overflow-hidden rounded-2xl bg-ink", className)}>
      <div data-par={parallax ? "" : undefined} className={clsx("absolute inset-x-0", parallax ? "-top-[10%] h-[120%]" : "inset-y-0")}>
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover transition-[scale,filter] duration-[900ms] ease-(--ease-out-expo) group-hover:scale-[1.06] group-hover:brightness-110 group-focus-visible:scale-[1.06]"
          />
        ) : (
          <div className="relative flex size-full items-center justify-center bg-[conic-gradient(from_210deg_at_32%_30%,#1d0d4b,#6f56d6_11%,#120339_27%,#a48ff5_41%,#1d0d4b_55%,#ff8fb8_66%,#120339_82%,#1d0d4b)]">
            <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgb(255_255_255/0.28),transparent_45%),linear-gradient(200deg,transparent_40%,rgb(8_2_26/0.7))]" />
            <CategoryIcon category={post.category} className="relative size-14 text-white drop-shadow-[0_0_22px_rgb(201_188_250/0.9)]" />
          </div>
        )}
      </div>
      {/* a little dark at the foot so words laid near it always read */}
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_top,rgb(8_2_26/0.55),transparent_45%)]" />
      {/* the hover glint */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-[18deg] bg-[linear-gradient(100deg,transparent,rgb(255_255_255/0.4)_45%,rgb(255_143_184/0.3)_60%,transparent)] opacity-0 transition-[translate,opacity] duration-0 group-hover:translate-x-[420%] group-hover:opacity-100 group-hover:duration-[900ms] group-hover:ease-(--ease-out-expo)"
      />
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_0_0_1px_rgb(201_188_250/0.2),inset_0_1px_0_rgb(255_255_255/0.28)]" />
    </div>
  );
}

export function PostMeta({ post, long = false, className }: { post: BlogPost; long?: boolean; className?: string }) {
  return (
    <p className={clsx("tnum flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[0.95rem] text-mist", className)}>
      <span className="font-medium text-violet-soft">{post.category}</span>
      <span aria-hidden className="size-[3px] rotate-45 bg-fog" />
      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, long)}</time>
      <span aria-hidden className="size-[3px] rotate-45 bg-fog" />
      <span>{post.readingTime} min read</span>
    </p>
  );
}

export function formatDate(iso: string, long = false) {
  return new Date(iso).toLocaleDateString("en-IN", {
    timeZone: "Asia/Kolkata", // the server runs in UTC, which put late-night posts on the wrong day
    day: "numeric",
    month: long ? "long" : "short",
    year: "numeric",
  });
}
