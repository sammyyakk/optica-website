"use client";

import { useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import clsx from "clsx";
import type { BlogPost } from "@/lib/blog/types";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/motion/gsap";
import { useLenis } from "@/lib/motion/LenisProvider";
import { Reveal, SplitHeading } from "@/components/ui/Reveal";
import PostCover, { formatDate } from "./PostCover";
import { ArrowLeft, ArrowUpRight, FileTextIcon, LinkIcon } from "./Icons";

type Heading = { id: string; text: string; level: number };

const SITE = "https://www.bvpoptica.com";

function Toc({ headings, onJump }: { headings: Heading[]; onJump: (id: string) => (e: React.MouseEvent) => void }) {
  return (
    <ol className="space-y-1 border-l border-violet/20">
      {headings.map((h) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            data-toc-link={h.id}
            onClick={onJump(h.id)}
            className={clsx(
              "-ml-px flex min-h-11 items-center border-l py-1.5 text-sm leading-snug text-fog transition-colors hover:text-paper aria-[current=true]:border-violet aria-[current=true]:text-violet lg:min-h-0",
              h.level === 3 ? "pl-8" : "pl-4",
              "border-transparent",
            )}
          >
            {h.text}
          </a>
        </li>
      ))}
    </ol>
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
  const bar = useRef<HTMLDivElement>(null);
  const article = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      if (!post || !article.current) return;

      // reading progress: informational, so it runs for everyone
      const progress = ScrollTrigger.create({
        trigger: article.current,
        start: "top 80%",
        end: "bottom 60%",
        onUpdate: (self) => {
          if (bar.current) bar.current.style.transform = `scaleX(${self.progress})`;
        },
      });

      // active section in the table of contents
      const setActive = (id: string | null) => {
        root.current?.querySelectorAll<HTMLElement>("[data-toc-link]").forEach((a) => {
          a.setAttribute("aria-current", a.dataset.tocLink === id ? "true" : "false");
        });
      };
      const triggers = headings
        .map((h) => document.getElementById(h.id))
        .filter((el): el is HTMLElement => !!el)
        .map((el) =>
          ScrollTrigger.create({
            trigger: el,
            start: "top 35%",
            end: "bottom+=100000 35%",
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
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from("[data-meta] > *", { y: 20, autoAlpha: 0, stagger: 0.07, duration: 1, delay: 0.5 });
      });

      return () => {
        progress.kill();
        triggers.forEach((t) => t.kill());
        mm.revert();
      };
    },
    { scope: root, dependencies: [post?.slug] },
  );

  const jump = (id: string) => (e: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(el, { offset: -96 });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  };

  if (!post) {
    return (
      <section className="flex min-h-[80vh] items-center pt-[var(--nav-h)]">
        <div className="wrap">
          <span className="icon-tile mb-6"><FileTextIcon className="size-6" /></span>
          <h1 className="h-display mb-6">Article not found</h1>
          <p className="lede mb-8">That article moved or never existed.</p>
          <Link href="/blog" className="link-draw inline-flex min-h-11 items-center gap-2 text-violet">
            <ArrowLeft /> Back to the journal
          </Link>
        </div>
      </section>
    );
  }

  const words = post.title.split(" ");
  const headTitle =
    words.length > 1 ? (
      <>
        {words.slice(0, -1).join(" ")} <span className="text-spectrum">{words[words.length - 1]}</span>
      </>
    ) : (
      <span className="text-spectrum">{post.title}</span>
    );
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
  const shareBtn =
    "inline-flex min-h-11 items-center gap-2 rounded-full border border-violet/30 bg-violet/[0.08] px-5 font-mono text-xs uppercase tracking-wider text-mist shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)] transition-[border-color,color,transform] duration-300 hover:border-violet/70 hover:text-paper active:scale-[0.97]";

  return (
    <div ref={root} className="relative">
      <div aria-hidden className="fixed inset-x-0 top-0 z-[70] h-[3px] bg-transparent">
        <div ref={bar} className="h-full origin-left scale-x-0 bg-gradient-to-r from-violet to-[#ff6fa3] shadow-[0_0_14px_2px_rgb(164_143_245/0.8),0_0_30px_rgb(233_30_99/0.5)]" />
      </div>

      <header className="relative overflow-hidden pt-[calc(var(--nav-h)+2.5rem)] pb-12 md:pt-[calc(var(--nav-h)+4.5rem)] md:pb-20">
        <div aria-hidden className="glow-top pointer-events-none absolute inset-0" />
        <div aria-hidden className="glow-corner pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden className="glow-mid pointer-events-none absolute inset-0 opacity-60" />
        <div className="wrap relative">
          <Link href="/blog" className="link-draw mb-10 inline-flex min-h-11 items-center gap-2 font-mono text-xs uppercase tracking-wider text-violet">
            <ArrowLeft /> All articles
          </Link>
          <p className="eyebrow mb-6">{post.category}</p>
          <SplitHeading
            as="h1"
            trigger={false}
            className="mb-10 max-w-[22ch] font-display text-[clamp(2.1rem,1rem+5.4vw,6rem)] leading-[0.95] font-bold tracking-[-0.035em] text-balance break-words"
          >
            {headTitle}
          </SplitHeading>
          <p className="lede mb-10 max-w-[56ch]">{post.excerpt}</p>

          <div data-meta className="flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-violet/25 pt-6">
            <div className="flex items-center gap-3">
              {post.author.image && (
                <Image src={post.author.image} alt="" width={40} height={40} className="size-10 rounded-full border border-violet/40 object-cover shadow-[0_0_20px_-4px_rgb(164_143_245/0.9)]" />
              )}
              <div>
                <p className="text-sm font-medium text-paper">{post.author.name}</p>
                {post.author.role && <p className="font-mono text-[0.7rem] uppercase tracking-wider text-fog">{post.author.role}</p>}
              </div>
            </div>
            <p className="tnum font-mono text-xs uppercase tracking-wider text-mist">
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt, true)}</time>
            </p>
            <p className="tnum font-mono text-xs uppercase tracking-wider text-mist">{post.readingTime} min read</p>
            {post.editor && <p className="font-mono text-xs uppercase tracking-wider text-fog">Edited by {post.editor.name}</p>}
          </div>
        </div>
      </header>

      {post.coverImage && (
        <div className="relative pb-12 md:pb-20">
          <div className="wrap">
            <PostCover post={post} priority sizes="100vw" className="aspect-[16/9] md:aspect-[21/9]" />
          </div>
        </div>
      )}

      <section className="relative py-14 md:py-24">
        <div aria-hidden className="glow-mid pointer-events-none absolute inset-x-0 top-0 h-[60rem] max-h-full opacity-50" />
        <div className="wrap relative grid gap-10 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20">
          {headings.length > 0 && (
            <>
              <details className="card px-5 lg:hidden">
                <summary className="flex min-h-12 cursor-pointer items-center font-mono text-xs uppercase tracking-wider text-violet">On this page</summary>
                <nav aria-label="Table of contents" className="pb-3">
                  <Toc headings={headings} onJump={jump} />
                </nav>
              </details>
              <aside className="hidden lg:block">
                <nav aria-label="Table of contents" className="card sticky top-[calc(var(--nav-h)+2rem)] p-5">
                  <p className="eyebrow mb-4">On this page</p>
                  <Toc headings={headings} onJump={jump} />
                </nav>
              </aside>
            </>
          )}
          <div ref={article} className={clsx("min-w-0", headings.length === 0 && "lg:col-span-2 lg:mx-auto")}>
            <article>{children}</article>

            <footer className="mt-16 max-w-[65ch] border-t border-violet/25 pt-8">
              {post.tags.length > 0 && (
                <ul className="mb-8 flex flex-wrap gap-2" aria-label="Tags">
                  {post.tags.map((t) => (
                    <li key={t} className="rounded-full border border-violet/30 bg-violet/[0.08] px-3.5 py-1.5 font-mono text-xs text-mist shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)]">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mb-3 font-mono text-xs uppercase tracking-wider text-fog">Share</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={copy} className={shareBtn}>
                  <LinkIcon /> <span role="status">{copied ? "Link copied" : "Copy link"}</span>
                </button>
                <a className={shareBtn} target="_blank" rel="noopener noreferrer" href={`https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(post.title)}`}>
                  Post on X <ArrowUpRight />
                </a>
                <a className={shareBtn} target="_blank" rel="noopener noreferrer" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>
                  LinkedIn <ArrowUpRight />
                </a>
              </div>
            </footer>
          </div>
        </div>
      </section>

      {relatedPosts.length > 0 && (
        <section aria-labelledby="related-h" className="relative py-16 md:py-28">
          <div aria-hidden className="glow-corner pointer-events-none absolute inset-0 opacity-70" />
          <div className="wrap relative">
            <Reveal>
              <h2 id="related-h" className="h-title mb-10">Keep <span className="text-spectrum">reading</span></h2>
            </Reveal>
            <ul className="flex flex-col gap-4">
              {relatedPosts.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`} className="group card card-lift grid min-h-11 items-center gap-3 p-6 md:grid-cols-12 md:gap-8 md:p-8">
                    <p className="tnum font-mono text-xs uppercase tracking-wider text-fog md:col-span-3">
                      <span className="text-violet">{p.category}</span>
                      <br />
                      {formatDate(p.publishedAt)}
                    </p>
                    <h3 className="font-display text-2xl leading-tight font-semibold tracking-[-0.02em] break-words transition-colors group-hover:text-violet md:col-span-8 md:text-4xl">
                      {p.title}
                    </h3>
                    <ArrowUpRight className="hidden size-6 justify-self-end text-violet transition-transform duration-300 ease-(--ease-out-expo) group-hover:translate-x-1 group-hover:-translate-y-1 md:col-span-1 md:block" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
