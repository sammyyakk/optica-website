"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";

/**
 * A link for long lists. Links normally fetch their page as they scroll into view, which for a list
 * of fifty means fifty fetches while the page is moving; this one waits until a pointer or finger is on it.
 */
export default function CardLink({ href, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const router = useRouter();
  const ahead = () => router.prefetch(href);
  return <Link href={href} prefetch={false} onPointerEnter={ahead} onFocus={ahead} {...rest} />;
}
