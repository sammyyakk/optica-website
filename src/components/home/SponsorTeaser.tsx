import { Type } from "@/components/kit/Type";
import { ButtonLink } from "@/components/ui/Button";
import EventReel from "@/components/sponsor/EventReel";
import SponsorWall from "@/components/sponsor/SponsorWall";

/** What sponsors make possible, and who has already done so. */
export default function SponsorTeaser() {
  return (
    <section aria-labelledby="sponsor-title" className="relative pt-[7vh] md:pt-[14vh]">
      <EventReel title={<Type id="sponsor-title" lines={["Back our", "next event"]} className="d1" share={0.72} />}>
        <ButtonLink href="/sponsor">Sponsor an event</ButtonLink>
      </EventReel>
      <SponsorWall className="pt-[9vh]" />
    </section>
  );
}
