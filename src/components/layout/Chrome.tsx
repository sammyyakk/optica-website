"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { LenisProvider } from "@/lib/motion/LenisProvider";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { Spotlight } from "@/components/ui/Spotlight";
import { Ambient } from "./Ambient";
import { ScrollFX } from "./ScrollFX";

const SITE_ROUTES = ["/about", "/events", "/team", "/blog", "/optiarchitects"];

/** Embeds, admin, link-in-bio and short-link redirects render bare: no nav, footer or smooth scroll. */
function isSite(pathname: string) {
  if (pathname === "/") return true;
  if (pathname.startsWith("/blog/embed")) return false;
  return SITE_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

export function Chrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (!isSite(pathname)) {
    return (
      <>
        <Spotlight />
        <main id="main-content">{children}</main>
      </>
    );
  }
  return (
    <LenisProvider>
      <Ambient />
      <Spotlight />
      <ScrollFX />
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-violet px-5 py-2 text-sm font-medium text-void focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="relative">{children}</main>
      <Footer />
    </LenisProvider>
  );
}
