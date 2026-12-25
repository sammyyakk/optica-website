import Image from "next/image";
import { Enter } from "@/components/kit/Enter";
import { OPEN_SLOTS, SPONSORS } from "@/lib/sponsors";

const TILE = "plate lit group grid aspect-[3/2] w-full place-items-center p-5 text-center md:p-8";

/** Past sponsors on glass. Pointing at one puts its name in the projector; an open tile leads to the brand field. */
export default function SponsorWall({ onHold, onOpen, className = "" }: { onHold: (name: string | null) => void; onOpen: () => void; className?: string }) {
  return (
    <div className={`wrap ${className}`}>
      <h2 className="d3">Past sponsors</h2>
      <Enter as="ul" how="rise" each={0.08} className="mt-6 grid grid-cols-2 gap-3 md:mt-8 md:grid-cols-4 md:gap-5">
        {SPONSORS.map(({ name, logo, href }) => {
          const Tile = href ? "a" : "div";
          return (
          <li key={name} onPointerEnter={(e) => e.pointerType === "mouse" && onHold(name)} onPointerLeave={() => onHold(null)}>
            <Tile {...(href && { href, target: "_blank", rel: "noopener noreferrer" })} className={TILE}>
              {logo ? (
                <span className="relative block size-full transition-[scale] duration-700 ease-(--ease-out-expo) group-hover:scale-105">
                  <Image src={logo} alt={name} fill unoptimized={logo.endsWith(".svg")} sizes="(min-width:768px) 22vw, 42vw" className="object-contain" />
                </span>
              ) : (
                <span className="d3 metal lit">{name}</span>
              )}
            </Tile>
          </li>
          );
        })}
        {Array.from({ length: OPEN_SLOTS }, (_, i) => (
          <li key={i}>
            <button type="button" onClick={onOpen} className={`${TILE} text-fog transition-colors duration-500 hover:text-white`}>
              <span className="d4">Your logo here</span>
            </button>
          </li>
        ))}
      </Enter>
    </div>
  );
}
