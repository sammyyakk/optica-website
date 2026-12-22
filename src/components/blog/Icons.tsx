import type { ReactNode } from "react";
import type { BlogCategory } from "@/lib/blog/types";

interface IconProps {
  className?: string;
}

function Svg({ className = "size-5", children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}

// One monochrome stroke glyph per category (currentColor, no extra hues).
const GLYPHS: Record<BlogCategory, ReactNode> = {
  "Optics & Photonics": (
    <>
      <path d="M3 12h5l4-7 4 14 2-7h3" />
    </>
  ),
  "Events & Recaps": (
    <>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  Tutorials: (
    <>
      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v15H5.5A1.5 1.5 0 0 0 4 20.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v15h5.5a1.5 1.5 0 0 1 1.5 1.5z" />
    </>
  ),
  Research: (
    <>
      <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" />
    </>
  ),
  Announcements: (
    <>
      <path d="M4 10v4h3l8 4V6L7 10zM18.5 9.5a4 4 0 0 1 0 5" />
    </>
  ),
  "Student Life": (
    <>
      <path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5" />
    </>
  ),
  "Industry Insights": (
    <>
      <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
    </>
  ),
  General: (
    <>
      <path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z" />
    </>
  ),
};

export function CategoryIcon({
  category,
  className = "size-5",
}: {
  category: BlogCategory;
  className?: string;
}) {
  return <Svg className={className}>{GLYPHS[category] ?? GLYPHS.General}</Svg>;
}

export function FileTextIcon({ className = "size-5" }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6" />
    </Svg>
  );
}

export function SearchIcon({ className = "size-5" }: IconProps) {
  return (
    <Svg className={className}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20l-4.2-4.2" />
    </Svg>
  );
}

export function PinIcon({ className = "size-4" }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M9 4h6l-1 6 3 3H7l3-3zM12 13v7" />
    </Svg>
  );
}

export function ArrowUpRight({ className = "size-4" }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M6 18L18 6M8 6h10v10" />
    </Svg>
  );
}

export function ArrowLeft({ className = "size-4" }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </Svg>
  );
}

export function LinkIcon({ className = "size-4" }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
    </Svg>
  );
}

export function CopyIcon({ className = "size-4" }: IconProps) {
  return (
    <Svg className={className}>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5v-2a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2" />
    </Svg>
  );
}

export function CheckIcon({ className = "size-4" }: IconProps) {
  return (
    <Svg className={className}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Svg>
  );
}
