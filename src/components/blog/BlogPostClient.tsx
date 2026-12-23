"use client";

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import type { BlogPost } from "@/lib/blog/types";
import { gsap, MOTION, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { useLenis } from "@/lib/motion/LenisProvider";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";
import { Button, ButtonLink } from "@/components/ui/Button";
import PostCover, { PostMeta, formatDate } from "./PostCover";
import { ArrowLeft, ArrowUpRight, LinkIcon } from "./Icons";
import s from "./article.module.css";

type Heading = { id: string; text: string; level: number };

const SITE = "https://www.bvpoptica.com";

/** Greedy line breaks so the title fits `max` characters a line. */
function breakTitle(title: string, max: number) {
  const lines: string[] = [];
  let line = "";
  for (const w of title.split(/\s+/).filter(Boolean)) {
    if (line && (line + " " + w).length > max) {
      lines.push(line);
      line = w;
    } else line = line ? `${line} ${w}` : w;
  }
  if (line) lines.push(line);
  return lines;
}

function Toc({ headings, active, onJump }: { headings: Heading[]; active: string | null; onJump: (id: string) => (e: React.MouseEvent) => void }) {
  const rail = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = rail.current;
    if (!el) return;
    const a = active ? el.querySelector<HTMLElement>(`[data-toc-link="${CSS.escape(active)}"]`) : null;
    el.dataset.on = String(!!a);
    if (!a) return;
    el.style.setProperty("--y", `${a.offsetTop}px`);
    el.style.setProperty("--h", `${a.offsetHeight}px`);
    // a long list scrolls on its own: keep the lit line in view
    const box = el.closest<HTMLElement>("[data-toc-box]");
    if (box) box.scrollTo({ top: el.offsetTop + a.offsetTop - box.clientHeight / 2, behavior: "smooth" });
  }, [active, headings]);
  return (
    <div ref={rail} className={s.rail}>
      <span aria-hidden className={s.lit} />
      <span aria-hidden className={s.mark} />
      <ol>
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              data-toc-link={h.id}
              aria-current={active === h.id ? "true" : "false"}
              onClick={onJump(h.id)}
              className={clsx(s.link, "flex min-h-11 items-center py-1.5 pr-2 text-[0.95rem] leading-snug text-fog hover:text-paper lg:min-h-0", h.level === 3 ? "pl-8" : "pl-5")}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function BlogPostClient({
  post,
  relatedPosts,
  headings,
  children,
}: {
  post: BlogPost | null;
  relatedPosts: BlogPost[];
  headings: Heading[];
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const article = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const [copied, setCopied] = useState(false);
  const [active, setActive] = useState<string | null>(null);

  useGSAP(
    () => {
      if (!post || !article.current) return;

      // reading progress: informational, so it runs for everyone
      const progress = ScrollTrigger.create({
        trigger: article.current,
        start: "top 80%",
        end: "bottom 60%",
        onUpdate: (self) => beam.current?.style.setProperty("--p", self.progress.toFixed(4)),
      });

      // the section you are in
      const triggers = headings
        .map((h) => document.getElementById(h.id))
        .filter((el): el is HTMLElement => !!el)
        .map((el) =>
          ScrollTrigger.create({
            trigger: el,
            start: "top 24%",
            end: "bottom+=100000 24%",
            onToggle: (self) => {
              if (self.isActive) setActive(el.id);
            },
            onLeaveBack: () => {
              const i = headings.findIndex((h) => h.id === el.id);
              setActive(i > 0 ? headings[i - 1].id : null);
            },
          }),
        );

      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // each section rule draws itself as its heading arrives
        article.current!.querySelectorAll<HTMLElement>("h2").forEach((h) =>
          gsap.fromTo(h, { "--rule": 0 }, { "--rule": 1, duration: 1.5, ease: "expo.out", scrollTrigger: { trigger: h, start: "top 88%", once: true } }),
        );
        // the cover drifts inside its frame as it passes
        root.current!.querySelectorAll<HTMLElement>("[data-par]").forEach((par) =>
          gsap.fromTo(par, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: par.parentElement, start: "top bottom", end: "bottom top", scrub: true } }),
        );
        // related cards climb in one after another, once they are truly on screen
        const cards = gsap.utils.toArray<HTMLElement>("[data-related]", root.current!);
        if (!cards.length) return;
        const climb = gsap.fromTo(cards, { y: 80, autoAlpha: 0, rotateX: -14, transformPerspective: 900, transformOrigin: "50% 0%" }, { y: 0, autoAlpha: 1, rotateX: 0, duration: 1.1, stagger: 0.09, ease: "expo.out", clearProps: "all", paused: true });
        const io = new IntersectionObserver(([e]) => {
          if (!e.isIntersecting) return;
          io.disconnect();
          climb.play();
        });
        io.observe(cards[0].closest("ul")!);
        return () => io.disconnect();
      });

      // pictures change the length of the page as they load; everything below has to be measured again
      let wait = 0;
      let tall = article.current.offsetHeight;
      const ro = new ResizeObserver(([e]) => {
        const h = Math.round(e.contentRect.height);
        if (Math.abs(h - tall) < 2) return;
        tall = h;
        clearTimeout(wait);
        wait = window.setTimeout(() => ScrollTrigger.refresh(), 150);
      });
      ro.observe(article.current);

      return () => {
        clearTimeout(wait);
        ro.disconnect();
        progress.kill();
        triggers.forEach((t) => t.kill());
        mm.revert();
      };
    },
    { scope: root, dependencies: [post?.slug], revertOnUpdate: true },
  );

  const jump = (id: string) => (e: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    (e.currentTarget as HTMLElement).closest("details")?.removeAttribute("open");
    e.stopPropagation(); // Lenis answers clicks on # links too, with an offset of its own
    if (lenis) {
      // the headings carry their own scroll margin; pictures that load on the way move the goal, so look again on arrival
      const go = (tries: number) => {
        lenis.resize();
        lenis.scrollTo(el, {
          duration: tries === 3 ? 1.2 : 0.4,
          onComplete: () => {
            const off = el.getBoundingClientRect().top - parseFloat(getComputedStyle(el).scrollMarginTop);
            if (tries && Math.abs(off) > 4 && scrollY + innerHeight < document.documentElement.scrollHeight - 4) go(tries - 1);
          },
        });
      };
      go(3);
    }
    else el.scrollIntoView({ block: "start" });
    history.replaceState(null, "", `#${id}`);
  };

  if (!post) {
    return (
      <section data-cursor="wave" className="wrap flex min-h-[80svh] flex-col justify-center pt-[var(--nav-h)]">
        <Type lines={["Article", "not found"]} as="h1" className="d2" now share={0.7} />
        <Enter how="rise" now delay={0.4} className="mt-8 max-w-[40ch]">
          <p className="lede mb-8">That article moved or never existed.</p>
          <ButtonLink href="/blog" tone="line">
            <ArrowLeft /> Back to the journal
          </ButtonLink>
        </Enter>
      </section>
    );
  }

  const url = `${SITE}/blog/${post.slug}`;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link", url);
    }
  };
  const activeText = headings.find((h) => h.id === active)?.text;

  return (
    <div ref={root} className="relative">
      <div ref={beam} aria-hidden className={s.beam}>
        <span className={s.fill} />
        <span className={s.head} />
      </div>

      <header className="wrap relative pt-[calc(var(--nav-h)+2rem)] pb-12 md:pt-[calc(var(--nav-h)+3.5rem)] md:pb-16">
        <Link href="/blog" className="link-draw mb-10 inline-flex min-h-11 items-center gap-2 text-violet-soft md:mb-14">
          <ArrowLeft /> All articles
        </Link>
        <div className="md:hidden">
          <Type lines={breakTitle(post.title, 15)} as="h1" className="d2" now />
        </div>
        <div className="hidden md:block">
          <Type lines={breakTitle(post.title, 28)} as="h1" className="d2" now share={0.86} />
        </div>
        <Enter how="rise" now delay={0.55} className="mt-8 max-w-[52ch] md:mt-10">
          <p className="lede max-w-none">{post.excerpt}</p>
        </Enter>

        <Enter how="rise" each={0.07} now delay={0.75} className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-5 border-t border-line pt-6">
          <div className="flex items-center gap-3">
            {post.author.image && (
              <Image src={post.author.image} alt="" width={44} height={44} className="size-11 rounded-2xl object-cover shadow-[0_0_0_1px_rgb(201_188_250/0.4),0_0_24px_-4px_rgb(164_143_245/0.85)]" />
            )}
            <div>
              <p className="font-medium text-paper">{post.author.name}</p>
              {post.author.role && <p className="text-[0.92rem] text-fog">{post.author.role}</p>}
            </div>
          </div>
          <PostMeta post={post} long />
          {post.editor && <p className="text-[0.95rem] text-fog">Edited by {post.editor.name}</p>}
        </Enter>
      </header>

      {post.coverImage && (
        <div className="wrap pb-12 md:pb-20">
          <Enter how="wipe" now delay={0.9}>
            <div className="plate lit group [--pad:0.375rem] p-(--pad) md:[--pad:0.625rem]">
              <PostCover post={post} priority parallax sizes="100vw" className="aspect-[16/10] md:aspect-[21/9]" />
            </div>
          </Enter>
        </div>
      )}

      {/* the reading column sits on a darker veil so nothing behind it competes */}
      <section className="relative bg-[linear-gradient(to_bottom,transparent,rgb(8_2_26/0.8)_10rem,rgb(8_2_26/0.8)_calc(100%-8rem),transparent)] py-10 md:py-20">
        <div className="wrap flex flex-col gap-8 lg:grid lg:grid-cols-[16rem_minmax(0,66ch)] lg:justify-center lg:gap-20">
          {headings.length > 0 && (
            <>
              <details className="plate lit group parked z-20 bg-ink-deep/97 lg:hidden">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 font-display font-semibold text-paper [&::-webkit-details-marker]:hidden">
                  On this page
                  <span className="min-w-0 truncate text-[0.92rem] font-normal text-violet-soft">{activeText}</span>
                </summary>
                <nav aria-label="Table of contents" data-lenis-prevent className="max-h-[55svh] overflow-y-auto px-5 pt-1 pb-4">
                  <Toc headings={headings} active={active} onJump={jump} />
                </nav>
              </details>
              <aside className="hidden lg:block">
                <nav aria-label="Table of contents" className="plate lit parked flex max-h-[calc(100svh-var(--nav-h)-2.5rem)] flex-col py-6 [--under:1rem]">
                  <p className="mb-4 px-6 font-display font-semibold text-paper">On this page</p>
                  <div data-toc-box className="relative min-h-0 overflow-y-auto overscroll-contain px-6 [scrollbar-color:rgb(164_143_245/0.4)_transparent] [scrollbar-width:thin]">
                    <Toc headings={headings} active={active} onJump={jump} />
                  </div>
                </nav>
              </aside>
            </>
          )}
          <div ref={article} className={clsx("min-w-0", headings.length === 0 && "lg:col-span-2 lg:mx-auto lg:w-[66ch] lg:max-w-full")}>
            <article>{children}</article>

            <footer className="mt-20 border-t border-line pt-8">
              {post.tags.length > 0 && (
                <ul className="mb-8 flex flex-wrap gap-2" aria-label="Tags">
                  {post.tags.map((t) => (
                    <li key={t} className="rounded-full border border-line bg-ink/60 px-3.5 py-1.5 text-[0.92rem] text-mist">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mb-3 font-display font-semibold text-paper">Share this article</p>
              <div className="flex flex-wrap gap-3">
                <Button tone="line" onClick={copy}>
                  <LinkIcon /> <span role="status">{copied ? "Link copied" : "Copy link"}</span>
                </Button>
                <ButtonLink tone="line" href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`}>
                  Post on X <ArrowUpRight />
                </ButtonLink>
                <ButtonLink tone="line" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>
                  LinkedIn <ArrowUpRight />
                </ButtonLink>
              </div>
            </footer>
          </div>
        </div>
      </section>

      {relatedPosts.length > 0 && (
        <section aria-labelledby="related-h" className="wrap relative py-[7svh] md:py-[14svh]">
          <Type id="related-h" lines={["Keep reading"]} className="d2" share={0.8} />
          <ul className="mt-12 grid gap-4 md:mt-16 md:grid-cols-3 md:gap-5">
            {relatedPosts.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} data-related className="plate lit group block h-full [--pad:0.5rem] p-(--pad) transition-[translate] duration-500 ease-(--ease-out-expo) hover:-translate-y-1" style={{ "--pr": "6px" } as CSSProperties}>
                  <PostCover post={p} sizes="(min-width:768px) 30vw, 92vw" className="aspect-[16/10]" />
                  <div className="px-3 pt-4 pb-4">
                    <p className="tnum mb-2 text-[0.92rem] text-mist">
                      <span className="text-violet-soft">{p.category}</span> <span aria-hidden>&middot;</span> {formatDate(p.publishedAt)}
                    </p>
                    <h3 className="font-display text-[1.3rem] leading-[1.12] font-semibold tracking-[-0.02em] text-balance [font-stretch:108%] transition-colors duration-300 group-hover:text-violet-soft">{p.title}</h3>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
