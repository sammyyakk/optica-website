import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { clsx } from "clsx";

type Variant = "solid" | "ghost" | "line";

const base =
  "group/btn relative inline-flex items-center justify-center gap-3 rounded-full font-body text-[0.95rem] font-medium tracking-tight " +
  "px-6 h-12 select-none whitespace-nowrap transition-[background-color,color,transform,border-color] duration-300 ease-(--ease-out-expo) " +
  "active:scale-[0.97] focus-visible:outline-offset-4";

const variants: Record<Variant, string> = {
  solid:
    "btn-shine bg-[linear-gradient(110deg,#A48FF5,#c9bcfa_55%,#A48FF5)] text-void shadow-[0_10px_34px_-10px_rgb(164_143_245/0.85)] hover:shadow-[0_14px_44px_-8px_rgb(233_30_99/0.55)]",
  ghost: "btn-shine bg-white/[0.06] text-paper backdrop-blur-md hover:bg-white/[0.12] border border-violet/25 hover:border-violet/60 shadow-[inset_0_1px_0_rgb(255_255_255/0.08)]",
  line: "btn-shine border border-violet/40 text-violet hover:bg-violet hover:text-void hover:shadow-[0_10px_34px_-10px_rgb(164_143_245/0.85)]",
};

function Arrow() {
  return (
    <span className="relative block size-4 overflow-hidden" aria-hidden>
      <svg viewBox="0 0 16 16" className="absolute inset-0 transition-transform duration-300 ease-(--ease-out-expo) group-hover/btn:translate-x-full group-hover/btn:-translate-y-full" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M3 13 13 3M5 3h8v8" />
      </svg>
      <svg viewBox="0 0 16 16" className="absolute inset-0 -translate-x-full translate-y-full transition-transform duration-300 ease-(--ease-out-expo) group-hover/btn:translate-x-0 group-hover/btn:translate-y-0" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M3 13 13 3M5 3h8v8" />
      </svg>
    </span>
  );
}

type Common = { variant?: Variant; arrow?: boolean; children: ReactNode; className?: string };

export function Button({ variant = "solid", arrow = true, className, children, ...rest }: Common & Omit<ComponentProps<"button">, keyof Common>) {
  return (
    <button className={clsx(base, variants[variant], className)} {...rest}>
      {children}
      {arrow && <Arrow />}
    </button>
  );
}

export function ButtonLink({ variant = "solid", arrow = true, className, children, href, ...rest }: Common & { href: string } & Omit<ComponentProps<typeof Link>, "href" | keyof Common>) {
  const external = /^https?:\/\//.test(href);
  const cls = clsx(base, variants[variant], className);
  if (external) {
    return (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer">
        {children}
        {arrow && <Arrow />}
      </a>
    );
  }
  return (
    <Link href={href} className={cls} {...rest}>
      {children}
      {arrow && <Arrow />}
    </Link>
  );
}
