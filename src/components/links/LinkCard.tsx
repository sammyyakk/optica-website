"use client";

import { createElement } from "react";
import { ArrowUpRight } from "lucide-react";
import { LinkItem } from "@/lib/links/types";
import { resolveIcon } from "@/lib/links/icons";

interface LinkCardProps {
  link: LinkItem;
  /** kept for API compatibility; entrance order is handled by the parent's stagger */
  index?: number;
}

export default function LinkCard({ link }: LinkCardProps) {
  const icon = resolveIcon(link.icon);
  const isExternal = !link.url.startsWith("mailto:") && !link.url.startsWith("tel:");

  return (
    <a
      href={link.url}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className="group card card-lift flex min-h-[4.5rem] items-center gap-4 px-4 active:scale-[0.98] sm:min-h-20 sm:px-5"
    >
      {icon && (
        <span className="icon-tile !size-11 shrink-0 !rounded-[0.9rem] transition-transform duration-500 ease-(--ease-out-expo) group-hover:scale-110">
          {createElement(icon, { className: "size-5", strokeWidth: 1.6 })}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block font-display text-base font-semibold text-paper sm:text-lg">
          {link.label}
        </span>
        {link.description && (
          <span className="mt-0.5 block truncate text-sm text-fog">{link.description}</span>
        )}
      </span>
      <ArrowUpRight
        aria-hidden
        className="size-5 shrink-0 text-violet transition-transform duration-300 ease-(--ease-out-expo) group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </a>
  );
}
