import Image from "next/image";
import { clsx } from "clsx";

/**
 * Cover image, or a dark polished stand-in carrying the category when the event has none.
 * Stand-in colour comes from the tokens only: ink, violet, a thread of pink light.
 */
export default function EventCover({
  src,
  alt = "",
  label,
  sizes,
  priority,
  className,
  imgClassName,
}: {
  src?: string;
  alt?: string;
  label: string;
  sizes: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}) {
  return (
    <div className={clsx("relative overflow-hidden bg-ink [container-type:inline-size]", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={clsx("object-cover", imgClassName)} />
      ) : (
        <div aria-hidden className={clsx("absolute inset-0 overflow-hidden", imgClassName)}>
          <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_85%_0%,rgb(111_86_214/0.55),transparent_60%),radial-gradient(90%_80%_at_0%_100%,rgb(233_30_99/0.22),transparent_62%),linear-gradient(160deg,#1d0d4b,#0a0320)]" />
          <div className="absolute -inset-y-4 left-0 w-1/3 -skew-x-[18deg] bg-[linear-gradient(90deg,transparent,rgb(255_255_255/0.13),transparent)]" />
          <span className="metal absolute bottom-[0.12em] left-[0.35rem] font-display text-[clamp(0.8rem,13cqw,4.5rem)] font-semibold leading-none tracking-[-0.04em] opacity-75">{label}</span>
        </div>
      )}
    </div>
  );
}
