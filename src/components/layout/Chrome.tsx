"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { LenisProvider } from "@/lib/motion/LenisProvider";
import Cursor from "@/components/cursor/Cursor";
import Lamp from "@/components/optics/Lamp";
import Silk from "@/components/optics/Silk";
import Navbar from "./Navbar";
import Footer from "./Footer";
import Sounds from "@/components/sound/Sounds";

const SITE_ROUTES = ["/about", "/events", "/team", "/blog", "/optiarchitects", "/sponsor"];

/** Embeds, admin, link-in-bio and short-link redirects render bare: no nav, footer or smooth scroll. */
function isSite(pathname: string) {
  if (pathname === "/") return true;
  if (pathname.startsWith("/blog/embed")) return false;
  return SITE_ROUTES.some((r) => pathname === r || pathname.startsWith(r + "/"));
}

export function Chrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (!isSite(pathname))
    return (
      <>
        <Lamp />
        {pathname === "/links" && <Cursor />}
        <main id="main-content">{children}</main>
      </>
    );
  return (
    <LenisProvider>
      <a href="#main-content" className="fixed left-4 top-4 z-[150] -translate-y-24 bg-white px-5 py-3 font-semibold text-ink focus:translate-y-0">
        Skip to content
      </a>
      <Silk />
      <Lamp />
      <Cursor />
      <Sounds />
      <Navbar />
      <main id="main-content" data-chrome className="relative z-10">{children}</main>
      <Footer />
    </LenisProvider>
  );
}
