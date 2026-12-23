import Image from "next/image";
import Link from "next/link";
import React from "react";
import { Tabs, Tab, CodeBlock } from "./MDXClientComponents";
import { ArrowUpRight } from "./Icons";

// Server-safe module: shared by the post page and the embed.
// Interactive pieces (Tabs) come from MDXClientComponents.

// ---- Callout ----

type CalloutVariant = "info" | "warning" | "success" | "danger" | "tip";

const CALLOUT: Record<CalloutVariant, { label: string; bar: string; text: string }> = {
  info: { label: "Note", bar: "from-violet via-violet-deep to-pink", text: "text-violet-soft" },
  tip: { label: "Tip", bar: "from-violet-soft via-violet to-violet-deep", text: "text-violet-soft" },
  success: { label: "Done", bar: "from-paper via-violet-soft to-violet", text: "text-paper" },
  warning: { label: "Heads up", bar: "from-pink-soft via-pink to-violet-deep", text: "text-pink-soft" },
  danger: { label: "Careful", bar: "from-pink-soft via-pink to-pink", text: "text-pink-soft" },
};

function Callout({
  type = "info",
  title,
  children,
}: {
  type?: CalloutVariant;
  title?: string;
  children: React.ReactNode;
}) {
  const c = CALLOUT[type] ?? CALLOUT.info;
  return (
    <aside className="plate lit my-9 overflow-hidden py-5 pr-5 pl-7 md:py-6 md:pr-7 md:pl-9">
      <span aria-hidden className={`absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b shadow-[0_0_18px_1px_rgb(164_143_245/0.8)] ${c.bar}`} />
      <p className={`mb-2 flex flex-wrap items-center gap-x-2.5 font-display text-[1.02rem] font-semibold ${c.text}`}>
        {c.label}
        {title ? (
          <>
            <span aria-hidden className="size-[3px] rotate-45 bg-fog" />
            <span className="font-medium text-paper">{title}</span>
          </>
        ) : null}
      </p>
      <div className="text-[0.98rem] leading-relaxed text-mist [&>p]:mb-2 [&>p:last-child]:mb-0">{children}</div>
    </aside>
  );
}

// ---- Steps ----

function Steps({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative my-10 space-y-8 pl-12 before:absolute before:top-2 before:bottom-2 before:left-[0.9rem] before:w-px before:bg-[linear-gradient(to_bottom,var(--color-violet),rgb(201_188_250/0.25)_60%,transparent)]">
      {children}
    </div>
  );
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <div className="relative">
      <span className="tnum absolute top-0 -left-12 grid size-[1.85rem] place-items-center rounded-2xl border border-violet/60 bg-ink-deep font-display text-[0.9rem] font-semibold text-paper shadow-[0_0_20px_-2px_rgb(164_143_245/0.85),inset_0_1px_0_rgb(255_255_255/0.25)]">
        {number}
      </span>
      <h4 className="mb-1.5 font-display text-[1.15rem] font-semibold tracking-tight text-paper">{title}</h4>
      <div className="text-[0.98rem] leading-relaxed text-mist [&>p]:mb-2">{children}</div>
    </div>
  );
}

// ---- Stats ----

function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="my-10 grid grid-cols-2 gap-3 sm:grid-cols-3">{children}</div>;
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="plate lit p-5 md:p-6">
      <div className="tnum metal lit font-display text-[clamp(1.7rem,1.2rem+1.6vw,2.6rem)] leading-[1.05] font-[560] tracking-[-0.03em] [font-stretch:108%]">{value}</div>
      <div className="mt-2 text-[0.92rem] text-fog">{label}</div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode; color?: string }) {
  return (
    <span className="inline-block rounded-full border border-violet/40 bg-violet/[0.12] px-2 py-0.5 align-baseline text-[0.85em] font-medium text-violet-soft shadow-[inset_0_1px_0_rgb(255_255_255/0.14)]">
      {children}
    </span>
  );
}

// ---- Media ----

function YouTube({ id }: { id: string }) {
  return (
    <div className="plate lit my-10 [--pad:0.375rem] p-(--pad) md:[--pad:0.5rem]">
      <div className="relative aspect-video fit w-full overflow-hidden bg-void">
        <iframe
          src={`https://www.youtube.com/embed/${id}`}
          title="YouTube video player"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 size-full"
        />
      </div>
    </div>
  );
}

function BlogImage({
  src,
  alt,
  caption,
  width = 1200,
  height = 675,
}: {
  src: string;
  alt: string;
  caption?: string;
  width?: number;
  height?: number;
}) {
  return (
    <figure className="my-11">
      <div className="plate lit [--pad:0.375rem] p-(--pad) md:[--pad:0.5rem]">
        <div className="plate-img">
          <Image src={src} alt={alt} width={width} height={height} sizes="(min-width:1024px) 65ch, 100vw" className="h-auto w-full" />
        </div>
      </div>
      {caption && <figcaption className="mt-3 px-1 text-[0.92rem] text-fog">{caption}</figcaption>}
    </figure>
  );
}

function LinkCard({ href, title, description }: { href: string; title: string; description?: string }) {
  const external = href.startsWith("http");
  const inner = (
    <span className="plate lit group flex min-h-14 items-center justify-between gap-4 px-5 py-4 transition-[translate] duration-500 ease-(--ease-out-expo) hover:-translate-y-0.5">
      <span className="min-w-0">
        <span className="block truncate font-display text-base font-semibold text-paper transition-colors duration-300 group-hover:text-violet-soft">{title}</span>
        {description && <span className="block truncate text-[0.92rem] text-fog">{description}</span>}
      </span>
      <ArrowUpRight className="size-5 shrink-0 text-violet-soft transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </span>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="my-4 block no-underline">
      {inner}
    </a>
  ) : (
    <Link href={href} className="my-4 block no-underline">
      {inner}
    </Link>
  );
}

function Divider() {
  return (
    <div aria-hidden className="relative my-14 flex items-center justify-center">
      <span className="h-px flex-1 bg-[linear-gradient(90deg,transparent,rgb(201_188_250/0.45))]" />
      <span className="mx-4 size-2 rotate-45 bg-[linear-gradient(135deg,#fff,#a48ff5_55%,#ff8fb8)] shadow-[0_0_16px_2px_rgb(164_143_245/0.8)]" />
      <span className="h-px flex-1 bg-[linear-gradient(270deg,transparent,rgb(201_188_250/0.45))]" />
    </div>
  );
}

// ---- Standard element overrides ----
// The page owns the h1. Markdown "#" headings render as h2 so the outline stays valid.

type HP = React.HTMLAttributes<HTMLHeadingElement>;

const linkCls = "text-violet-soft underline decoration-violet/50 underline-offset-[4px] transition-[color,text-decoration-color] duration-300 hover:text-paper hover:decoration-paper/70";
const H = "scroll-mt-40 lg:scroll-mt-28 font-display text-paper [font-stretch:108%]";

export const mdxComponents = {
  Callout,
  Steps,
  Step,
  StatGrid,
  Stat,
  Badge,
  YouTube,
  BlogImage,
  LinkCard,
  Tabs,
  Tab,
  Divider,

  h1: (p: HP) => <h2 {...p} className={`${H} mt-20 mb-6 text-[clamp(2rem,1.5rem+2vw,3rem)] leading-[1.04] font-[560] tracking-[-0.035em]`} />,
  h2: (p: HP) => <h2 {...p} className={`${H} mt-20 mb-6 text-[clamp(1.75rem,1.35rem+1.7vw,2.6rem)] leading-[1.06] font-[560] tracking-[-0.032em]`} />,
  h3: (p: HP) => <h3 {...p} className={`${H} mt-14 mb-4 text-[clamp(1.4rem,1.2rem+0.9vw,1.9rem)] leading-[1.15] font-semibold tracking-[-0.025em]`} />,
  h4: (p: HP) => <h4 {...p} className={`${H} mt-9 mb-3 text-[1.2rem] leading-snug font-semibold tracking-[-0.015em]`} />,
  p: (p: React.HTMLAttributes<HTMLParagraphElement>) => <p {...p} className="mb-6" />,
  a: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => {
    const external = href?.startsWith("http");
    return external ? (
      <a href={href} target="_blank" rel="noopener noreferrer" className={linkCls} {...props}>
        {children}
      </a>
    ) : (
      <a href={href || "#"} className={linkCls} {...props}>
        {children}
      </a>
    );
  },
  ul: (p: React.HTMLAttributes<HTMLUListElement>) => <ul {...p} className="mb-7 list-disc space-y-2.5 pl-6 marker:text-violet" />,
  ol: (p: React.OlHTMLAttributes<HTMLOListElement>) => <ol {...p} className="mb-7 list-decimal space-y-2.5 pl-6 marker:font-semibold marker:text-violet" />,
  li: (p: React.LiHTMLAttributes<HTMLLIElement>) => <li {...p} className="pl-1.5" />,
  blockquote: (p: React.BlockquoteHTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      {...p}
      className="plate lit my-11 overflow-hidden py-7 pr-6 pl-8 font-display text-[clamp(1.3rem,1.1rem+0.9vw,1.7rem)] leading-snug font-medium tracking-[-0.015em] text-paper md:pr-10 md:pl-12 [&>p]:mb-0 [&>p+p]:mt-4"
    >
      <span aria-hidden className="absolute inset-y-0 left-0 w-[3px] bg-gradient-to-b from-violet via-paper to-pink shadow-[0_0_18px_1px_rgb(164_143_245/0.8)]" />
      {p.children}
    </blockquote>
  ),
  code: ({ children, className, ...props }: React.HTMLAttributes<HTMLElement>) =>
    className ? (
      <code className={className} {...props}>
        {children}
      </code>
    ) : (
      <code className="rounded-md bg-violet/[0.14] px-1.5 py-0.5 font-mono text-[0.88em] text-violet-soft" {...props}>
        {children}
      </code>
    ),
  pre: (p: React.HTMLAttributes<HTMLPreElement>) => <CodeBlock {...p} />,
  img: (p: React.ImgHTMLAttributes<HTMLImageElement>) => (
    <span className="plate lit my-11 block [--pad:0.375rem] p-(--pad) md:[--pad:0.5rem]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img {...p} alt={p.alt || ""} loading="lazy" className="block h-auto fit max-w-full" />
    </span>
  ),
  hr: () => <Divider />,
  table: (p: React.TableHTMLAttributes<HTMLTableElement>) => (
    <div className="plate lit my-10">
      <div data-lenis-prevent="" tabIndex={0} className="hide-scrollbar overflow-x-auto rounded-[inherit]">
        <table
          {...p}
          className="w-full min-w-[32rem] text-left text-[0.97rem] text-mist [&_td]:border-t [&_td]:border-line [&_td]:px-5 [&_td]:py-3.5 [&_th]:bg-violet/[0.1] [&_th]:px-5 [&_th]:py-3.5 [&_th]:font-display [&_th]:font-semibold [&_th]:text-paper"
        />
      </div>
    </div>
  ),
  strong: (p: React.HTMLAttributes<HTMLElement>) => <strong {...p} className="font-semibold text-paper" />,
  em: (p: React.HTMLAttributes<HTMLElement>) => <em {...p} className="italic text-paper" />,
};
