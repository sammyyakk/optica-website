"use client";

import { useEffect } from "react";
import { isSound, play, scrolling, unlock } from "@/lib/sound";

const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);

/** Gives every link and button its sound. `data-sound` picks another sound, or "none". */
export default function Sounds() {
  useEffect(() => {
    // a finger only counts as an action once it lifts
    const wake = (e: Event) => {
      if (e.type !== "pointerdown" || (e as PointerEvent).pointerType === "mouse") unlock();
    };
    const byHand = (e: Event) => {
      if (e.type !== "keydown" || SCROLL_KEYS.has((e as KeyboardEvent).key)) scrolling(true);
    };
    const onClick = (e: MouseEvent) => {
      if (!e.isTrusted) return;
      const el = (e.target as Element | null)?.closest?.<HTMLElement>("a, button, summary, [role=button]");
      if (!el) return;
      scrolling(false);
      const own = el.dataset.sound;
      if (own === "none") return;
      if (isSound(own)) return play(own);
      const fold = el.matches("summary") ? (el.parentElement as HTMLDetailsElement) : null;
      const state = () => (fold ? String(fold.open) : (el.getAttribute("aria-pressed") ?? el.getAttribute("aria-expanded")));
      const was = state();
      if (was === null) return play("tap");
      // a chip that was already chosen stays as it is, so look at what the click really did
      setTimeout(() => {
        const is = state();
        const opens = fold || el.hasAttribute("aria-expanded");
        play(is === was ? "tap" : is === "true" ? (opens ? "open" : "on") : opens ? "close" : "off");
      });
    };
    const wakers = ["pointerdown", "pointerup", "keydown"];
    const movers = ["wheel", "touchmove", "pointerdown", "keydown"];
    const quiet = { capture: true, passive: true };
    wakers.forEach((n) => window.addEventListener(n, wake, quiet));
    movers.forEach((n) => window.addEventListener(n, byHand, quiet));
    window.addEventListener("click", onClick, true);
    return () => {
      wakers.forEach((n) => window.removeEventListener(n, wake, true));
      movers.forEach((n) => window.removeEventListener(n, byHand, true));
      window.removeEventListener("click", onClick, true);
    };
  }, []);
  return null;
}
