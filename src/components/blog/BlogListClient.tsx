"use client";

import LiquidGlass from "@/components/optics/LiquidGlass";
import { useMemo, useRef, useState } from "react";
import clsx from "clsx";
import type { BlogPost } from "@/lib/blog/types";
import { BLOG_CATEGORIES } from "@/lib/blog/types";
import { gsap, MOTION, ScrollTrigger, useGSAP, lag } from "@/lib/motion/gsap";
import { Type } from "@/components/kit/Type";
import CardLink from "@/components/kit/CardLink";
import { Enter } from "@/components/kit/Enter";
import { Button } from "@/components/ui/Button";
import PostCover, { PostMeta } from "./PostCover";
import Rack from "./Rack";
import { SearchIcon, ArrowUpRight } from "./Icons";

const chip =
  "inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-[0.95rem] font-medium transition-[background-color,color,border-color,box-shadow,scale] duration-300 ease-(--ease-out-expo) active:scale-[0.97]";
const chipOn =
  "border-transparent bg-[linear-gradient(104deg,#fff,#d5cbff_28%,#fff_46%,#a48ff5_72%,#ffd3e3)] text-ink shadow-[inset_0_1px_0_#fff,0_8px_28px_-10px_rgb(164_143_245/0.85)]";
const chipOff =
  "border-line bg-ink/60 text-mist hover:border-violet/60 hover:text-paper hover:shadow-[0_0_26px_-8px_rgb(164_143_245/0.9)]";

function Row({ post }: { post: BlogPost }) {
  return (
    <li>
      <CardLink
        href={`/blog/${post.slug}`}
        data-row
        className="plate lit group grid gap-4 [--pad:0.625rem] p-(--pad) md:[--pad:0.75rem] transition-[translate] duration-500 ease-(--ease-out-expo) hover:-translate-y-1 md:grid-cols-[18rem_minmax(0,1fr)_auto] md:items-center md:gap-10 md:pr-10 lg:grid-cols-[22rem_minmax(0,1fr)_auto]"
      >
        <PostCover post={post} parallax sizes="(min-width:1024px) 22rem, (min-width:768px) 18rem, 92vw" className="aspect-[16/10] md:aspect-[4/3]" />
        <div className="min-w-0 px-2.5 pb-3 md:px-0 md:py-4">
          <PostMeta post={post} className="mb-3" />
          <h3 className="mb-3 font-display text-[clamp(1.45rem,1rem+1.7vw,2.55rem)] leading-[1.06] font-[560] tracking-[-0.028em] text-balance [font-stretch:108%] transition-[translate,color] duration-700 ease-(--ease-out-expo) group-hover:translate-x-2 group-hover:text-violet-soft">
            {post.title}
          </h3>
          <p className="line-clamp-2 max-w-[56ch] text-mist md:line-clamp-3">{post.excerpt}</p>
        </div>
        <span
          aria-hidden
          className="hidden size-14 place-items-center rounded-2xl border border-line bg-ink/60 text-violet-soft transition-[background-color,color,box-shadow] duration-500 group-hover:bg-white group-hover:text-ink group-hover:shadow-[0_0_34px_-4px_rgb(201_188_250/0.9)] md:grid"
        >
          <ArrowUpRight className="size-5 transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </CardLink>
    </li>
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
  const root = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const mounted = useRef(false);

  const filtering = query.trim() !== "" || category !== null || tag !== null;

  const lead = useMemo(() => allPosts.find((p) => p.pinned) ?? featuredPosts[0] ?? allPosts[0], [allPosts, featuredPosts]);
  const rackPosts = useMemo(() => (lead ? [lead, ...allPosts.filter((p) => p.slug !== lead.slug)].slice(0, 6) : []), [allPosts, lead]);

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

  const categories = BLOG_CATEGORIES.filter((c) => allPosts.some((p) => p.category === c));
  const tags = showAllTags ? allTags : allTags.slice(0, 10);
  const key = results.map((p) => p.slug).join("|");

  // the hairline under the intro carries a slow highlight while it is on screen
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const beam = root.current!.querySelector<HTMLElement>("[data-beam]")!;
        const tw = gsap.fromTo(beam, { "--p": 0 }, { "--p": 1, duration: 5.5, ease: "none", repeat: -1, paused: true });
        const st = ScrollTrigger.create({ trigger: beam, onToggle: (self) => (self.isActive ? tw.play() : tw.pause()) });
        return () => {
          st.kill();
          tw.kill();
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // list rows wipe open as they arrive; each cover slides inside its frame while you pass
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        const list = listRef.current!;
        if (mounted.current) gsap.fromTo(list, { opacity: 0.15, y: 14 }, { opacity: 1, y: 0, duration: 0.7, clearProps: "opacity,transform" });
        mounted.current = true;
        gsap.utils.toArray<HTMLElement>("[data-row]", list).forEach((row) => {
          gsap.fromTo(row, { clipPath: "inset(0 0 100% 0)", y: 56 }, { clipPath: "inset(0 0 0% 0)", y: 0, ease: "none", clearProps: "clipPath,transform", scrollTrigger: { trigger: row, start: "top 98%", end: "top 74%", scrub: lag(0.5) } });
          const par = row.querySelector("[data-par]");
          if (par) gsap.fromTo(par, { yPercent: -7 }, { yPercent: 7, ease: "none", scrollTrigger: { trigger: row, start: "top bottom", end: "bottom top", scrub: true } });
        });
      });
      return () => mm.revert();
    },
    { scope: listRef, dependencies: [key], revertOnUpdate: true },
  );

  const reset = () => {
    setQuery("");
    setCategory(null);
    setTag(null);
  };

  return (
    <div ref={root} className="relative">
      <section data-cursor="wave" className="wrap relative flex min-h-[78svh] flex-col justify-end pt-[calc(var(--nav-h)+4rem)] pb-[10svh] md:pb-[12svh]">
        <Type lines={["Notes from", "the light"]} as="h1" className="d1" now share={0.8} />
        <Enter how="rise" now delay={0.5} className="mt-8 max-w-[46ch] md:mt-10">
          <p className="lede">Stories, tutorials and event recaps from the people who build BVP Optica.</p>
        </Enter>
        <div className="beam mt-10 max-w-md md:mt-14" data-beam aria-hidden />
      </section>

      <Rack posts={rackPosts} />

      <section aria-label="All articles" className="relative pt-[7svh] md:pt-[14svh] pb-[8svh] md:pb-[16svh]">
        <div className="wrap">
          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <Type key={filtering ? "r" : "a"} lines={filtering ? ["Results"] : ["All articles"]} className="d2" share={0.8} />
            <p role="status" className="tnum flex items-center gap-4 text-mist">
              {results.length} {results.length === 1 ? "article" : "articles"}
              {filtering && (
                <button type="button" onClick={reset} className="link-draw min-h-11 text-violet-soft">
                  Clear filters
                </button>
              )}
            </p>
          </div>
        </div>

        <div className="wrap parked z-30 mt-10 md:mt-14">
          <div className="tray flex flex-col gap-2 p-2 lg:flex-row lg:items-center lg:gap-4">
            <LiquidGlass />
            <label className="relative block lg:w-80 lg:shrink-0">
              <span className="sr-only">Search articles</span>
              <SearchIcon className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-fog" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles"
                className="h-11 w-full rounded-full border border-line bg-ink/70 pr-4 pl-11 text-base text-paper placeholder:text-fog focus:border-violet focus:shadow-[0_0_30px_-8px_rgb(164_143_245/0.95)] focus:outline-none"
              />
            </label>
            <div role="group" aria-label="Filter by category" data-lenis-prevent-wheel className="hide-scrollbar flex min-w-0 gap-2 overflow-x-auto rounded-full">
              <button type="button" aria-pressed={category === null} onClick={() => setCategory(null)} className={clsx(chip, category === null ? chipOn : chipOff)}>
                All
              </button>
              {categories.map((c) => (
                <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(category === c ? null : c)} className={clsx(chip, category === c ? chipOn : chipOff)}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="wrap">
          {allTags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2 md:mt-10">
              <span className="mr-2 text-fog">Topics</span>
              {tags.map((t) => (
                <button key={t} type="button" aria-pressed={tag === t} onClick={() => setTag(tag === t ? null : t)} className={clsx(chip, tag === t ? chipOn : chipOff)}>
                  {t}
                </button>
              ))}
              {allTags.length > 10 && (
                <button type="button" onClick={() => setShowAllTags((v) => !v)} className={clsx(chip, "border-transparent text-violet-soft hover:text-paper")}>
                  {showAllTags ? "Show fewer" : `+${allTags.length - 10} more`}
                </button>
              )}
            </div>
          )}

          <div ref={listRef} className="mt-10 md:mt-14">
            {results.length > 0 ? (
              <ul className="space-y-4 md:space-y-5">
                {results.map((p) => (
                  <Row key={p.slug} post={p} />
                ))}
              </ul>
            ) : (
              <div className="plate lit px-6 py-16 md:px-14 md:py-24">
                <p className="metal lit d3 mb-4">Nothing matches that.</p>
                <p className="lede mb-8">Try a shorter search, or clear the filters.</p>
                <Button tone="line" onClick={reset}>
                  Clear filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
