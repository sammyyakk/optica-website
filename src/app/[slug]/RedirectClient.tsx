"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import s from "./redirect.module.css";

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
      <div className={s.stage}>
        <div aria-hidden className={s.haze} />
        <div className={`${s.rise} flex flex-col items-center gap-5`}>
          <div className="relative">
            <div aria-hidden className={s.rail}>
              <div className={`${s.line} ${s.dead}`} />
            </div>
            <p className="d3 metal lit">Redirect cancelled</p>
          </div>
          <p className="max-w-xs text-mist">You chose not to be redirected to {label}.</p>
          <div className="mt-2 flex flex-col items-center gap-1">
            <a href={url} className="link-draw inline-flex min-h-11 items-center font-medium text-violet-soft hover:text-paper">
              Go there anyway
            </a>
            <Link href="/links" className="link-draw inline-flex min-h-11 items-center font-medium text-mist hover:text-paper">
              Back to all links
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={s.stage} style={{ "--dur": `${COUNTDOWN_SECONDS}s` } as CSSProperties}>
      <div aria-hidden className={s.haze} />
      <div aria-hidden className={s.flash} />

      <div className="flex flex-col items-center gap-9">
        <div className="relative">
          <div aria-hidden className={s.rail}>
            <div className={s.line} />
            <div className={s.trail} />
            <div className={s.run}>
              <div className={s.head} />
            </div>
          </div>
          <span key={secondsLeft} aria-hidden className={`${s.tick} d1 metal lit tnum !text-[clamp(7rem,30vw,16rem)]`}>
            {secondsLeft}
          </span>
        </div>

        <div className={s.rise} style={{ animationDelay: "0.4s" }}>
          <p className="d4 text-paper">
            Taking you to {label} in {secondsLeft}s
          </p>
          <p className="mt-2 text-mist">
            Not redirected?{" "}
            <a href={url} className="link-draw text-violet-soft hover:text-paper">
              Click here
            </a>
          </p>
        </div>

        <div className={s.rise} style={{ animationDelay: "0.6s" }}>
          <Button type="button" tone="line" onClick={handleCancel}>
            Don&apos;t redirect me
          </Button>
        </div>
      </div>
    </div>
  );
}
