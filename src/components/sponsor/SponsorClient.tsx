"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { clsx } from "clsx";
import { Type } from "@/components/kit/Type";
import { Enter } from "@/components/kit/Enter";
import { Button } from "@/components/ui/Button";
import Projector, { askBrand } from "./Projector";
import SponsorWall from "./SponsorWall";

const EMAIL = "bvpoptica@gmail.com";
const WAYS = ["Prizes", "Funding", "Food and drinks", "Goodies", "Venue or equipment", "Speakers"];

export default function SponsorClient() {
  const field = useRef<HTMLInputElement>(null);
  const [brand, setBrand] = useState("");
  const [held, setHeld] = useState<string | null>(null);
  const [ways, setWays] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const typed = brand.trim();

  // a brand typed on the home page comes along in the address
  useEffect(() => {
    const from = new URLSearchParams(location.search).get("brand");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (from) setBrand(from.slice(0, 28));
  }, []);

  const send = (e: FormEvent) => {
    e.preventDefault();
    const body = [
      "Hi BVP Optica,",
      `${typed} would like to sponsor one of your events.`,
      ways.length ? `We can help with: ${ways.join(", ").toLowerCase()}.` : "",
      note.trim(),
    ].filter(Boolean).join("\n\n");
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Sponsoring an event: ${typed}`)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <section aria-labelledby="sponsor-title" className="relative pt-[calc(var(--nav-h)+3svh)] md:pt-[calc(var(--nav-h)+4svh)]">
      <div className="wrap grid gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-8"><Type as="h1" now id="sponsor-title" lines={["Put your name", "in the light"]} className="d2" share={0.6} /></div>
        <Enter now delay={0.5} className="md:col-span-4">
          <p className="lede">Sponsor a BVP Optica event. Type your brand and see it lit.</p>
        </Enter>
      </div>

      <form onSubmit={send}>
        <Projector brand={brand} onBrand={setBrand} held={held} field={field} className="h-[60svh] md:h-[66svh]" />

        <SponsorWall onHold={setHeld} onOpen={() => askBrand(field.current)} className="pt-[5vh]" />

        <div className="wrap pb-[9vh] pt-[7vh] md:pb-[14vh]">
          <div className="plate lit grid gap-8 [--pad:1.25rem] p-(--pad) md:grid-cols-2 md:gap-14 md:[--pad:2.5rem]">
            <fieldset>
              <legend className="d3">How would you like to help?</legend>
              <div className="mt-6 flex flex-wrap gap-2">
                {WAYS.map((w) => {
                  const on = ways.includes(w);
                  return (
                    <button
                      key={w}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setWays(on ? ways.filter((x) => x !== w) : [...ways, w])}
                      className={clsx("min-h-11 rounded-full px-4 font-medium transition-[background-color,color,box-shadow] duration-300", on ? "bg-white text-ink shadow-[0_0_30px_-6px_rgb(201_188_250/0.95)]" : "bg-ink-deep/50 text-mist shadow-[inset_0_0_0_1px_rgb(201_188_250/0.22)] hover:text-white")}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            </fieldset>
            <div>
              <label htmlFor="sponsor-note" className="block text-mist">Anything else? (optional)</label>
              <textarea
                id="sponsor-note"
                rows={3}
                maxLength={800}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                className="fit mt-2.5 block w-full resize-y bg-ink-deep/60 px-4 py-3 text-base text-white shadow-[inset_0_0_0_1px_rgb(201_188_250/0.22)] transition-shadow focus:shadow-[inset_0_0_0_1px_var(--color-violet),0_0_34px_-8px_rgb(164_143_245/0.85)] focus:outline-none"
              />
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                <Button type="submit">Write the email</Button>
                <p className="text-mist">
                  Opens your mail app. Or write to <a href={`mailto:${EMAIL}`} className="link-draw text-white">{EMAIL}</a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </form>
    </section>
  );
}
