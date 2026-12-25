"use client";

import { useState, type FormEvent } from "react";
import { clsx } from "clsx";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";
import { Button, ButtonLink } from "@/components/ui/Button";
import EventReel from "./EventReel";
import SponsorWall from "./SponsorWall";

const EMAIL = "outreach@bvpoptica.com";
const WAYS = ["Prizes", "Funding", "Food and drinks", "Goodies", "Venue or equipment", "Speakers"];
const FIELD = "fit mt-2.5 block w-full bg-ink-deep/60 px-4 py-3 text-base text-white shadow-[inset_0_0_0_1px_rgb(201_188_250/0.22)] transition-shadow focus:shadow-[inset_0_0_0_1px_var(--color-violet),0_0_34px_-8px_rgb(164_143_245/0.85)] focus:outline-none";

export default function SponsorClient({ held }: { held: number }) {
  const [brand, setBrand] = useState("");
  const [ways, setWays] = useState<string[]>([]);
  const [note, setNote] = useState("");

  const send = (e: FormEvent) => {
    e.preventDefault();
    const name = brand.trim();
    const body = [
      "Hi BVP Optica,",
      `${name} would like to sponsor one of your events.`,
      ways.length ? `We can help with: ${ways.join(", ").toLowerCase()}.` : "",
      note.trim(),
    ].filter(Boolean).join("\n\n");
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Sponsoring an event: ${name}`)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <>
      <section aria-labelledby="sponsor-title" className="relative pt-[calc(var(--nav-h)+2svh)]">
        <EventReel now title={<Type as="h1" now id="sponsor-title" lines={["Back our", "next event"]} className="d1" share={0.72} />}>
          <Enter now delay={0.5}>
            <p className="lede !text-white md:max-w-[min(26ch,27vw)]">{held} events so far, run by students at BVCOE Delhi. Sponsors help make the next one happen.</p>
            <ButtonLink href="#help" className="mt-6">Sponsor an event</ButtonLink>
          </Enter>
        </EventReel>
      </section>

      <SponsorWall className="pt-[10vh] md:pt-[14vh]" />

      <form id="help" onSubmit={send} className="wrap scroll-mt-24 pb-[9vh] pt-[10vh] md:pb-[14vh] md:pt-[16vh]">
        <fieldset>
          <legend className="d3">How would you like to help?</legend>
          <div className="mt-6 flex flex-wrap gap-x-[4vw] gap-y-1 md:mt-9 md:gap-y-2">
            {WAYS.map((w) => {
              const on = ways.includes(w);
              return (
                <button
                  key={w}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setWays(on ? ways.filter((x) => x !== w) : [...ways, w])}
                  className="d2 group flex items-start gap-[0.14em] rounded-xl py-1 text-left !text-[clamp(2rem,5.4vw,6.2rem)]"
                >
                  <span className={clsx("transition-colors duration-500", on ? "metal lit" : "text-fog/60 group-hover:text-violet-soft")}>{w}</span>
                  <span aria-hidden className={clsx("mt-[0.16em] grid size-[0.34em] shrink-0 place-items-center rounded-full transition-[background-color,color,box-shadow,rotate] duration-500 ease-(--ease-out-expo)", on ? "rotate-0 bg-white text-ink shadow-[0_0_30px_rgb(201_188_250/0.9)]" : "-rotate-90 text-fog shadow-[inset_0_0_0_1.5px_rgb(201_188_250/0.4)]")}>
                    <svg viewBox="0 0 12 12" className="size-[62%]" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d={on ? "M2.5 6.4 5 8.8 9.5 3.6" : "M6 2.5v7M2.5 6h7"} />
                    </svg>
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <Enter className="mt-[7vh]">
          <div className="plate lit grid gap-7 [--pad:1.25rem] p-(--pad) md:grid-cols-2 md:gap-x-14 md:[--pad:2.5rem]">
            <div>
              <label htmlFor="sponsor-brand" className="block text-mist">Your brand</label>
              <input id="sponsor-brand" required pattern=".*\S.*" maxLength={60} autoComplete="organization" value={brand} onChange={(e) => setBrand(e.target.value)} className={`${FIELD} min-h-14`} />
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4 max-md:hidden">
                <Send />
              </div>
            </div>
            <div>
              <label htmlFor="sponsor-note" className="block text-mist">Anything else? (optional)</label>
              <textarea id="sponsor-note" rows={5} maxLength={800} value={note} onChange={(e) => setNote(e.target.value)} className={`${FIELD} resize-y`} />
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4 md:hidden">
              <Send />
            </div>
          </div>
        </Enter>
      </form>
    </>
  );
}

function Send() {
  return (
    <>
      <Button type="submit">Write the email</Button>
      <p className="text-mist">
        Opens your mail app. Or write to <a href={`mailto:${EMAIL}`} className="link-draw text-white">{EMAIL}</a>
      </p>
    </>
  );
}
