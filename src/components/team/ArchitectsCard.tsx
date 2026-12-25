import Image from "next/image";
import Link from "next/link";
import { getArchitects } from "@/lib/team";
import s from "./architects-card.module.css";

/** The website team as a hand of portraits that fans open under the pointer. */
export default function ArchitectsCard() {
  const people = getArchitects().groups.flatMap((g) => g.members).filter((p) => p.image);
  return (
    <Link href="/optiarchitects" data-cursor="layer" className={`plate lit grid items-center gap-8 overflow-hidden p-6 md:grid-cols-2 md:p-12 ${s.card}`}>
      <span className="block">
        <span className="d2 metal lit block !text-[clamp(2.3rem,4.6vw,5.4rem)]">OptiArchitects</span>
        <span className="lede mt-4 block">The students who design, write and build this website.</span>
        <span className={`btn btn-line mt-7 ${s.go}`}>Meet them</span>
      </span>
      <span aria-hidden className={s.fan} style={{ "--n": people.length } as React.CSSProperties}>
        {people.map((p, i) => (
          <span key={p.name} className={s.face} style={{ "--i": i } as React.CSSProperties}>
            <Image src={p.image!} alt="" fill sizes="(max-width: 768px) 30vw, 14vw" className="object-cover" />
          </span>
        ))}
      </span>
    </Link>
  );
}
