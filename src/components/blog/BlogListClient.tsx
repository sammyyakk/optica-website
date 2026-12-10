"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import type { BlogPost } from "@/lib/blog/types";
import { BLOG_CATEGORIES } from "@/lib/blog/types";
import { gsap, useGSAP } from "@/lib/motion/gsap";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";
import PostCover, { formatDate } from "./PostCover";
import { SearchIcon, ArrowUpRight, PinIcon } from "./Icons";

const chip =
  "inline-flex min-h-11 items-center rounded-full border px-4 font-mono text-xs uppercase tracking-wider transition-[background-color,color,border-color,transform] duration-300 ease-(--ease-out-expo) active:scale-[0.97]";

function Meta({ post }: { post: BlogPost }) {
  return (
    <p className="tnum flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-wider text-fog">
      <span className="text-violet">{post.category}</span>
      <span aria-hidden>/</span>
      <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
      <span aria-hidden>/</span>
      <span>{post.readingTime} min read</span>
    </p>
  );
}

function Featured({ post }: { post: BlogPost }) {
  return (
    <Reveal>
      <Link href={`/blog/${post.slug}`} className="group grid items-end gap-8 md:grid-cols-12 md:gap-12">
        <PostCover post={post} priority sizes="(min-width:768px) 58vw, 100vw" className="aspect-[4/3] md:col-span-7 md:aspect-[16/11]" />
        <div className="md:col-span-5 md:pb-4">
          <p className="mb-5 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-violet">
            <PinIcon /> {post.pinned ? "Pinned" : "Featured"}
          </p>
          <h2 className="mb-6 font-display text-[clamp(2rem,1.2rem+3.2vw,4.25rem)] leading-[0.98] font-bold tracking-[-0.03em] text-balance break-words">
            <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_2px] bg-[position:0_100%] bg-no-repeat transition-[background-size] duration-500 ease-(--ease-out-expo) group-hover:bg-[length:100%_2px] group-focus-visible:bg-[length:100%_2px]">
              {post.title}
            </span>
          </h2>
          <p className="lede mb-6 line-clamp-4">{post.excerpt}</p>
          <Meta post={post} />
        </div>
      </Link>
    </Reveal>
  );
}

function Row({ post, i }: { post: BlogPost; i: number }) {
  const flip = i % 2 === 1;
  return (
    <Reveal as="li" className="border-t border-white/10 py-10 first:border-t-0 md:py-14">
      <Link href={`/blog/${post.slug}`} className="group grid items-center gap-6 md:grid-cols-12 md:gap-10">
        <PostCover
          post={post}
          sizes="(min-width:768px) 38vw, 100vw"
          className={clsx("aspect-[16/10] md:col-span-5", flip ? "md:order-2 md:col-start-8" : "md:col-start-1")}
        />
        <div className={clsx("md:col-span-6", flip ? "md:order-1 md:col-start-1" : "md:col-start-7")}>
          <div className="mb-4"><Meta post={post} /></div>
          <h3 className="mb-4 font-display text-[clamp(1.6rem,1.1rem+2vw,3rem)] leading-[1.02] font-semibold tracking-[-0.025em] break-words transition-colors duration-300 group-hover:text-violet">
            {post.title}
          </h3>
          <p className="mb-5 line-clamp-3 max-w-[52ch] text-mist">{post.excerpt}</p>
          <span className="inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-wider text-violet">
            Read article <ArrowUpRight className="size-4 transition-transform duration-300 ease-(--ease-out-expo) group-hover:translate-x-1 group-hover:-translate-y-1" />
          </span>
        </div>
      </Link>
    </Reveal>
  );
}

export default function BlogListClient({
  allPosts,
  featuredPosts,
  allTags,
}: {
  allPosts: BlogPost[];
  featuredPosts: BlogPost[];
  allTags: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [tag, setTag] = useState<string | null>(null);
  const [showAllTags, setShowAllTags] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const filtering = query.trim() !== "" || category !== null || tag !== null;

  const lead = useMemo(
    () => allPosts.find((p) => p.pinned) ?? featuredPosts[0] ?? allPosts[0],
    [allPosts, featuredPosts],
  );

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allPosts.filter((p) => {
      if (category && p.category !== category) return false;
      if (tag && !p.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.author.name.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allPosts, query, category, tag]);

  const rows = filtering || !lead ? results : results.filter((p) => p.slug !== lead.slug);
  const categories = BLOG_CATEGORIES.filter((c) => allPosts.some((p) => p.category === c));
  const tags = showAllTags ? allTags : allTags.slice(0, 10);

  // soft cross-fade of the list when filters change
  useGSAP(
    () => {
      const el = listRef.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(el, { opacity: 0.2, y: 12 }, { opacity: 1, y: 0, duration: 0.6, clearProps: "opacity,transform" });
      });
      return () => mm.revert();
    },
    { scope: listRef, dependencies: [query, category, tag], revertOnUpdate: false },
  );

  const reset = () => {
    setQuery("");
    setCategory(null);
    setTag(null);
  };

  return (
    <div className="bg-void">
      <section className="surface-ink relative overflow-hidden pt-[calc(var(--nav-h)+4rem)] pb-14 md:pt-[calc(var(--nav-h)+7rem)] md:pb-20">
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0 opacity-70" />
        <div className="wrap relative">
          <p className="eyebrow mb-6">The journal</p>
          <SplitHeading as="h1" trigger={false} className="h-display mb-8 max-w-[14ch]">
            Notes from the <span className="text-spectrum">light</span>
          </SplitHeading>
          <p className="lede">Stories, tutorials and event recaps from the people who build BVP Optica.</p>
        </div>
      </section>

      <section aria-label="Find articles" className="sticky top-[var(--nav-h)] z-30 border-y border-white/10 bg-void/90 backdrop-blur-md">
        <div className="wrap flex flex-col gap-3 py-3 lg:flex-row lg:items-center lg:gap-6">
          <label className="relative block lg:w-80 lg:shrink-0">
            <span className="sr-only">Search articles</span>
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fog" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search articles"
              className="h-11 w-full rounded-full border border-white/12 bg-white/[0.04] pr-4 pl-11 text-base text-paper placeholder:text-fog focus:border-violet focus:outline-none"
            />
          </label>
          <div role="group" aria-label="Filter by category" data-lenis-prevent-wheel className="hide-scrollbar -mx-[var(--gutter)] flex gap-2 overflow-x-auto px-[var(--gutter)] lg:mx-0 lg:px-0">
            <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)} className={clsx(chip, "shrink-0", category === null ? "border-violet bg-violet text-void" : "border-white/12 text-mist hover:border-violet/60")}>
              All
            </button>
            {categories.map((c) => (
              <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(category === c ? null : c)} className={clsx(chip, "shrink-0", category === c ? "border-violet bg-violet text-void" : "border-white/12 text-mist hover:border-violet/60")}>
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      {!filtering && lead && (
        <section aria-label="Featured article" className="bg-void py-14 md:py-24">
          <div className="wrap">
            <Featured post={lead} />
          </div>
        </section>
      )}

      <section aria-label="All articles" className="bg-ink-deep py-14 md:py-24">
        <div className="wrap">
          <div className="mb-10 grid gap-8 md:grid-cols-12">
            <div className="md:col-span-5">
              <h2 className="h-title mb-3">{filtering ? "Results" : "All articles"}</h2>
              <p role="status" className="tnum font-mono text-xs uppercase tracking-wider text-fog">
                {results.length} {results.length === 1 ? "article" : "articles"}
                {filtering && (
                  <button type="button" onClick={reset} className="link-draw ml-4 min-h-11 text-violet">
                    Clear filters
                  </button>
                )}
              </p>
            </div>
            {allTags.length > 0 && (
              <div className="md:col-span-7">
                <p className="mb-3 font-mono text-xs uppercase tracking-wider text-fog">Topics</p>
                <div className="flex flex-wrap gap-2">
                  {tags.map((t) => (
                    <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)} className={clsx(chip, "normal-case tracking-normal", tag === t ? "border-violet bg-violet text-void" : "border-white/12 text-mist hover:border-violet/60")}>
                      {t}
                    </button>
                  ))}
                  {allTags.length > 10 && (
                    <button type="button" onClick={() => setShowAllTags((v) => !v)} className={clsx(chip, "border-transparent text-violet")}>
                      {showAllTags ? "Show fewer" : `+${allTags.length - 10} more`}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          <div ref={listRef}>
            {rows.length > 0 ? (
              <ul className="border-t border-white/10">
                {rows.map((p, i) => (
                  <Row key={p.slug} post={p} i={i} />
                ))}
              </ul>
            ) : (
              <div className="border-t border-white/10 py-20">
                <p className="h-title mb-4">Nothing matches that.</p>
                <p className="lede mb-6">Try a shorter search, or clear the filters.</p>
                <button type="button" onClick={reset} className={clsx(chip, "border-violet text-violet hover:bg-violet hover:text-void")}>
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
