import { createElement, type CSSProperties } from "react";
import type { LinkItem } from "@/lib/links/types";
import { resolveIcon } from "@/lib/links/icons";
import { ray } from "./fibres";
import s from "./links.module.css";

/** A bar of liquid glass that fills with its fibre's colour. */
export default function LinkCard({ link, index, count }: { link: LinkItem; index: number; count: number }) {
  const icon = resolveIcon(link.icon);
  const external = !/^(mailto|tel):/.test(link.url);
  return (
    <a
      data-link
      data-cursor="iris"
      href={link.url}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      style={{ "--ray": ray(index, count) } as CSSProperties}
      className={`${s.row} plate`}
    >
      <span aria-hidden className={s.fill} />
      <span className="min-w-0 flex-1">
        <span className={s.label}>{link.label}</span>
        {link.description && <span className="mt-0.5 block truncate text-[0.95rem] text-mist">{link.description}</span>}
      </span>
      {icon && <span className={s.icon}>{createElement(icon, { className: "size-[1.35rem] md:size-7", strokeWidth: 1.5 })}</span>}
    </a>
  );
}
