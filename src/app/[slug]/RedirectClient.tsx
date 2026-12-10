"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const COUNTDOWN_SECONDS = 5;

interface RedirectClientProps {
  url: string;
  label: string;
}

export default function RedirectClient({ url, label }: RedirectClientProps) {
  const [secondsLeft, setSecondsLeft] = useState(COUNTDOWN_SECONDS);
  const [cancelled, setCancelled] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (cancelled) return;

    intervalRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [cancelled]);

  useEffect(() => {
    if (cancelled) return;
    if (secondsLeft <= 0) {
      window.location.replace(url);
    }
  }, [secondsLeft, cancelled, url]);

  const handleCancel = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setCancelled(true);
  };

  if (cancelled) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-void px-4 text-center">
        <p className="font-display text-xl font-semibold text-paper">Redirect cancelled</p>
        <p className="max-w-xs text-sm text-fog">
          You chose not to be redirected to {label}.
        </p>
        <div className="mt-2 flex flex-col items-center gap-2">
          <a
            href={url}
            className="inline-flex min-h-11 items-center text-sm font-medium text-violet underline underline-offset-2 hover:text-paper"
          >
            Go there anyway
          </a>
          <Link
            href="/links"
            className="inline-flex min-h-11 items-center text-sm font-medium text-fog underline underline-offset-2 hover:text-paper"
          >
            Back to all links
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-void px-4 text-center">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <div className="absolute inset-0 animate-spin rounded-full border-4 border-violet/20 border-t-violet motion-reduce:animate-none" />
        <span className="font-display text-xl font-semibold text-paper">{secondsLeft}</span>
      </div>

      <div>
        <p className="font-display text-xl font-semibold text-paper">
          Taking you to {label} in {secondsLeft}s
        </p>
        <p className="mt-1 text-sm text-fog">
          Not redirected?{" "}
          <a href={url} className="text-violet underline underline-offset-2 hover:text-paper">
            Click here
          </a>
        </p>
      </div>

      <button
        type="button"
        onClick={handleCancel}
        className="min-h-12 rounded-full border border-white/10 bg-white/[0.06] px-6 text-sm font-medium text-paper transition-colors duration-200 hover:bg-white/[0.12]"
      >
        Don&apos;t redirect me
      </button>
    </div>
  );
}
