import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/** Shared shell for 404 / error: own tiny header (these render without site chrome). */
export default function StatusScreen({
  code,
  title,
  children,
  actions,
}: {
  code: string;
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-hidden bg-void px-5 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-10">
      <div
        aria-hidden
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 50% 55%, rgb(111 86 214 / 0.32), transparent 70%), repeating-conic-gradient(from 0deg at 50% 55%, rgb(164 143 245 / 0.06) 0deg 1deg, transparent 1deg 15deg)",
        }}
      />
      <header className="flex h-20 items-center">
        <Link href="/" aria-label="BVP Optica home" className="inline-flex min-h-11 items-center">
          <Image src="/navbar_logo_light.png" alt="BVP Optica" width={150} height={40} className="h-9 w-auto" priority />
        </Link>
      </header>
      <div className="flex flex-1 flex-col items-start justify-center pb-16">
        <p className="eyebrow text-violet">{code}</p>
        <h1 className="mt-4 max-w-3xl font-display text-[clamp(2.5rem,1.2rem+6vw,6rem)] font-semibold leading-[0.95] tracking-tight text-paper">
          {title}
        </h1>
        <p className="mt-5 max-w-md text-lg text-mist">{children}</p>
        <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
      </div>
    </div>
  );
}
