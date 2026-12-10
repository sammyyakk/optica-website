import Image from "next/image";
import { clsx } from "clsx";

/** Cover image, or a solid ink panel carrying the label when the event has none. */
export default function EventCover({
  src,
  alt = "",
  label,
  sizes,
  priority,
  parallax,
  className,
  imgClassName,
}: {
  src?: string;
  alt?: string;
  label: string;
  sizes: string;
  priority?: boolean;
  /** marks the image for a scroll-scrubbed drift (index features) */
  parallax?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <div className={clsx("relative overflow-hidden bg-ink/60", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} data-parallax={parallax ? "" : undefined} className={clsx("object-cover", parallax && "scale-110", imgClassName)} />
      ) : (
        <div aria-hidden className="absolute inset-0 flex items-end bg-[linear-gradient(140deg,rgb(111_76_255/0.35),rgb(233_30_99/0.12)_70%,rgb(8_2_26/0.6))] p-4">
          <span aria-hidden className="font-display text-[clamp(2.5rem,8vw,5rem)] font-bold uppercase leading-none tracking-tight text-violet-soft/35 glow-text">{label}</span>
        </div>
      )}
    </div>
  );
}
