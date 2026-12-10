import Image from "next/image";
import Link from "next/link";
import React from "react";
import { Tabs, Tab } from "./MDXClientComponents";
import { ArrowUpRight } from "./Icons";

// Server-safe module: shared by the post page and the embed.
// Interactive pieces (Tabs) come from MDXClientComponents.

// ---- Callout ----

type CalloutVariant = "info" | "warning" | "success" | "danger" | "tip";

const CALLOUT: Record<CalloutVariant, { label: string; bar: string }> = {
  info: { label: "Note", bar: "bg-gradient-to-b from-violet to-[#ff6fa3]" },
  tip: { label: "Tip", bar: "bg-gradient-to-b from-violet-soft to-violet" },
  success: { label: "Done", bar: "bg-gradient-to-b from-paper to-violet" },
  warning: { label: "Heads up", bar: "bg-gradient-to-b from-[#ff6fa3] to-violet" },
  danger: { label: "Careful", bar: "bg-gradient-to-b from-[#ff6fa3] to-[#e91e63]" },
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
  const s = CALLOUT[type] ?? CALLOUT.info;
  return (
    <aside className="relative my-8 overflow-hidden card py-5 pr-5 pl-7">
      <span aria-hidden className={`absolute inset-y-0 left-0 w-1 shadow-[0_0_16px_rgb(164_143_245/0.9)] ${s.bar}`} />
      <p className="mb-2 font-mono text-xs uppercase tracking-[0.14em] text-violet">
        {s.label}
        {title ? <span className="text-paper"> / {title}</span> : null}
      </p>
      <div className="text-[0.97rem] leading-relaxed text-mist [&>p]:mb-2 [&>p:last-child]:mb-0">{children}</div>
    </aside>
  );
}

// ---- Steps ----

function Steps({ children }: { children: React.ReactNode }) {
  return <div className="my-8 space-y-6 border-l border-violet/30 pl-7">{children}</div>;
}

function Step({ number, title, children }: { number: number; title: string; children: React.ReactNode }) {
  return (
    <div className="relative">
      <span className="tnum absolute top-0.5 -left-[2.65rem] flex size-8 items-center justify-center rounded-full border border-violet/50 bg-violet/15 font-mono text-xs text-paper shadow-[0_0_18px_-2px_rgb(164_143_245/0.9)]">
        {number}
      </span>
      <h4 className="mb-1.5 font-display text-lg font-semibold tracking-tight text-paper">{title}</h4>
      <div className="text-[0.97rem] leading-relaxed text-mist [&>p]:mb-2">{children}</div>
    </div>
  );
}

// ---- Stats ----

function StatGrid({ children }: { children: React.ReactNode }) {
  return <div className="my-8 grid grid-cols-2 gap-3 sm:grid-cols-3">{children}</div>;
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="card p-5">
      <div className="tnum text-spectrum glow-text font-display text-3xl font-bold tracking-tight">{value}</div>
      <div className="mt-1 font-mono text-[0.7rem] uppercase tracking-wider text-fog">{label}</div>
    </div>
  );
}

function Badge({ children }: { children: React.ReactNode; color?: string }) {
  return (
    <span className="inline-block rounded-full border border-violet/30 bg-violet/[0.08] px-2.5 py-0.5 shadow-[0_0_20px_-8px_rgb(164_143_245/0.8)] font-mono text-[0.7rem] uppercase tracking-wider text-violet">
      {children}
    </span>
  );
}

// ---- Media ----

function YouTube({ id }: { id: string }) {
  return (
    <div className="relative my-8 aspect-video w-full overflow-hidden rounded-[14px] border border-violet/30 bg-void shadow-[0_0_50px_-14px_rgb(111_76_255/0.8)]">
      <iframe
        src={`https://www.youtube.com/embed/${id}`}
        title="YouTube video player"
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 size-full"
      />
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
    <figure className="my-10">
      <div className="overflow-hidden rounded-[14px] border border-violet/30 shadow-[0_0_50px_-14px_rgb(111_76_255/0.8)]">
        <Image src={src} alt={alt} width={width} height={height} sizes="(min-width:1024px) 65ch, 100vw" className="h-auto w-full" />
      </div>
      {caption && <figcaption className="mt-3 font-mono text-xs tracking-wide text-fog">{caption}</figcaption>}
    </figure>
  );
}

function LinkCard({ href, title, description }: { href: string; title: string; description?: string }) {
  const external = href.startsWith("http");
  const inner = (
    <span className="group flex min-h-11 items-center justify-between gap-4 card card-lift p-4">
      <span className="min-w-0">
        <span className="block truncate font-display text-base font-semibold text-paper">{title}</span>
        {description && <span className="block truncate text-sm text-fog">{description}</span>}
      </span>
      <ArrowUpRight className="size-5 shrink-0 text-violet" />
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
  return <hr className="my-12 h-px border-0 bg-gradient-to-r from-violet/60 via-[#ff6fa3]/30 to-transparent shadow-[0_0_14px_rgb(164_143_245/0.6)]" />;
}

// ---- Standard element overrides ----
// The page owns the h1. Markdown "#" headings render as h2 so the outline stays valid.

type HP = React.HTMLAttributes<HTMLHeadingElement>;

const linkCls = "text-violet underline decoration-violet/40 underline-offset-[3px] transition-colors hover:text-paper hover:decoration-paper/60";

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

  h1: (p: HP) => <h2 {...p} className="mt-16 mb-6 scroll-mt-28 font-display text-4xl font-bold leading-[1.02] tracking-tight text-paper sm:text-5xl" />,
  h2: (p: HP) => <h2 {...p} className="mt-16 mb-5 scroll-mt-28 border-t border-white/10 pt-8 font-display text-3xl font-bold leading-[1.05] tracking-tight text-paper sm:text-4xl" />,
  h3: (p: HP) => <h3 {...p} className="mt-12 mb-4 scroll-mt-28 font-display text-2xl font-semibold leading-tight tracking-tight text-paper" />,
  h4: (p: HP) => <h4 {...p} className="mt-8 mb-3 scroll-mt-28 font-display text-lg font-semibold tracking-tight text-paper" />,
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
  ul: (p: React.HTMLAttributes<HTMLUListElement>) => <ul {...p} className="mb-6 list-disc space-y-2 pl-6 marker:text-violet" />,
  ol: (p: React.OlHTMLAttributes<HTMLOListElement>) => <ol {...p} className="mb-6 list-decimal space-y-2 pl-6 marker:font-mono marker:text-violet" />,
  li: (p: React.LiHTMLAttributes<HTMLLIElement>) => <li {...p} className="pl-1" />,
  blockquote: (p: React.BlockquoteHTMLAttributes<HTMLQuoteElement>) => (
    <blockquote
      {...p}
      className="card relative my-10 overflow-hidden py-6 pr-6 pl-8 font-display text-2xl leading-snug font-medium tracking-tight text-paper [&>p]:mb-0"
    >
      <span aria-hidden className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-violet to-[#ff6fa3] shadow-[0_0_16px_rgb(164_143_245/0.9)]" />
      {p.children}
    </blockquote>
  ),
  code: ({ children, className, ...props }: React.HTMLAttributes<HTMLElement>) =>
    className ? (
      <code className={className} {...props}>
        {children}
      </code>
    ) : (
      <code className="rounded-md bg-white/[0.08] px-1.5 py-0.5 font-mono text-[0.88em] text-violet-soft" {...props}>
        {children}
      </code>
    ),
  pre: (p: React.HTMLAttributes<HTMLPreElement>) => <pre {...p} tabIndex={0} data-lenis-prevent="" />,
  img: (p: React.ImgHTMLAttributes<HTMLImageElement>) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img {...p} alt={p.alt || ""} loading="lazy" className="my-10 h-auto max-w-full rounded-[14px] border border-violet/30 shadow-[0_0_50px_-14px_rgb(111_76_255/0.8)]" />
  ),
  hr: () => <Divider />,
  table: (p: React.TableHTMLAttributes<HTMLTableElement>) => (
    <div
      data-lenis-prevent=""
      tabIndex={0}
      className="my-8 overflow-x-auto rounded-[14px] border border-violet/30 bg-void/40 shadow-[0_0_50px_-20px_rgb(111_76_255/0.7)]"
    >
      <table
        {...p}
        className="w-full min-w-[32rem] text-left text-sm text-mist [&_td]:border-t [&_td]:border-white/10 [&_td]:px-4 [&_td]:py-3 [&_th]:bg-white/[0.05] [&_th]:px-4 [&_th]:py-3 [&_th]:font-mono [&_th]:text-xs [&_th]:font-medium [&_th]:uppercase [&_th]:tracking-wider [&_th]:text-violet"
      />
    </div>
  ),
  strong: (p: React.HTMLAttributes<HTMLElement>) => <strong {...p} className="font-semibold text-paper" />,
  em: (p: React.HTMLAttributes<HTMLElement>) => <em {...p} className="italic text-paper" />,
};
