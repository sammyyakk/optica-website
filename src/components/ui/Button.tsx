import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { clsx } from "clsx";

type Tone = "light" | "violet" | "line";
type Common = { tone?: Tone; children: ReactNode; className?: string };

export function Button({ tone = "light", className, ...rest }: Common & Omit<ComponentProps<"button">, keyof Common>) {
  return <button className={clsx("btn lit", `btn-${tone}`, className)} {...rest} />;
}

export function ButtonLink({ tone = "light", className, href, ...rest }: Common & { href: string } & Omit<ComponentProps<"a">, "href" | keyof Common>) {
  const cls = clsx("btn lit", `btn-${tone}`, className);
  if (href.startsWith("/")) return <Link href={href} className={cls} {...rest} />;
  const external = /^https?:/.test(href);
  return <a href={href} className={cls} {...(external && { target: "_blank", rel: "noopener noreferrer" })} {...rest} />;
}
