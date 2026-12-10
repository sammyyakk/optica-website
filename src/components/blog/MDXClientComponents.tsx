"use client";

import React from "react";

// Tabs need state, so they live in a client module.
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
    <div className="my-8">
      <div role="tablist" data-lenis-prevent className="flex gap-1 overflow-x-auto border-b border-white/10">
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
            className={`min-h-11 shrink-0 border-b-2 px-4 font-mono text-xs uppercase tracking-wider transition-colors ${
              active === i ? "border-violet text-violet" : "border-transparent text-fog hover:text-paper"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel-${active}`} aria-labelledby={`${id}-tab-${active}`} className="pt-5">
        {panels[active]}
      </div>
    </div>
  );
}

export function Tab({ children }: { children: React.ReactNode }) {
  return <div>{children}</div>;
}
