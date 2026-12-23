"use client";

import React from "react";
import { CheckIcon, CopyIcon } from "./Icons";

// Tabs and code plates need state, so they live in a client module.
export function Tabs({
  items = [],
  children,
}: {
  items?: string | string[];
  children: React.ReactNode;
}) {
  const [active, setActive] = React.useState(0);
  const panels = React.Children.toArray(children);
  const id = React.useId();

  const labels = React.useMemo(() => {
    if (Array.isArray(items)) return items;
    if (typeof items === "string") return items.split(",").map((s) => s.trim()).filter(Boolean);
    return [];
  }, [items]);

  if (labels.length === 0) return <div className="my-8">{children}</div>;

  const move = (e: React.KeyboardEvent, i: number) => {
    let next = i;
    if (e.key === "ArrowRight") next = (i + 1) % labels.length;
    else if (e.key === "ArrowLeft") next = (i - 1 + labels.length) % labels.length;
    else return;
    e.preventDefault();
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  };

  return (
    <div className="plate lit my-10 overflow-hidden">
      <div role="tablist" data-lenis-prevent className="hide-scrollbar flex overflow-x-auto border-b border-line px-2">
        {labels.map((label, i) => (
          <button
            key={label}
            id={`${id}-tab-${i}`}
            role="tab"
            type="button"
            aria-selected={active === i}
            aria-controls={`${id}-panel-${i}`}
            tabIndex={active === i ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => move(e, i)}
            className="relative min-h-12 shrink-0 px-4 font-display text-[0.97rem] font-semibold text-fog transition-colors duration-300 hover:text-paper aria-selected:text-paper after:absolute after:inset-x-3 after:bottom-0 after:h-[2px] after:origin-left after:scale-x-0 after:bg-[linear-gradient(90deg,#a48ff5,#fff_70%,#ff8fb8)] after:shadow-[0_0_12px_1px_rgb(164_143_245/0.9)] after:transition-transform after:duration-500 after:ease-(--ease-out-expo) aria-selected:after:scale-x-100"
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel-${active}`} aria-labelledby={`${id}-tab-${active}`} className="px-5 pt-6 pb-2 md:px-7 [&>*:last-child]:mb-4">
        {panels[active]}
      </div>
    </div>
  );
}

export function Tab({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}

// ---- Code ----

/** A code plate: language on the left, a copy button on the right. */
export function CodeBlock({ children, ...props }: React.HTMLAttributes<HTMLPreElement>) {
  const pre = React.useRef<HTMLPreElement>(null);
  const [done, setDone] = React.useState(false);

  const lang = React.useMemo(() => {
    const first = React.Children.toArray(children)[0];
    if (!React.isValidElement(first)) return null;
    const cls = (first.props as { className?: string }).className ?? "";
    return /language-([\w+-]+)/.exec(cls)?.[1] ?? null;
  }, [children]);

  const copy = async () => {
    const text = pre.current?.textContent ?? "";
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      window.setTimeout(() => setDone(false), 2000);
    } catch {
      window.prompt("Copy this code", text);
    }
  };

  return (
    <div className="plate lit my-9 overflow-hidden">
      <div className="flex items-center justify-between border-b border-line pr-1.5 pl-5">
        <span className="text-[0.9rem] text-fog">{lang ?? "Code"}</span>
        <button
          type="button"
          onClick={copy}
          className="group inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-[0.9rem] font-medium text-mist transition-colors duration-300 hover:text-paper"
        >
          <span className="relative grid size-4 place-items-center">
            <CopyIcon className={`absolute size-4 transition-[opacity,scale] duration-300 ${done ? "scale-50 opacity-0" : "opacity-100"}`} />
            <CheckIcon className={`absolute size-4 text-violet-soft transition-[opacity,scale] duration-300 ${done ? "opacity-100" : "scale-50 opacity-0"}`} />
          </span>
          <span role="status">{done ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre ref={pre} {...props} tabIndex={0} data-lenis-prevent="">
        {children}
      </pre>
    </div>
  );
}
