import { ButtonLink } from "@/components/ui/Button";

interface Props {
  registrationLink?: string;
  registrationOpen?: boolean;
  maxParticipants?: number;
  currentParticipants?: number;
  className?: string;
}

/** Register action with open / closed / full / unavailable states and an optional seats meter. */
export default function EventRegistrationButton({ registrationLink, registrationOpen = false, maxParticipants, currentParticipants, className = "" }: Props) {
  const link = registrationLink && registrationLink !== "#" ? registrationLink : "";
  const isFull = !!(maxParticipants && currentParticipants && currentParticipants >= maxParticipants);
  const state = !link ? "Registration unavailable" : isFull ? "Event full" : !registrationOpen ? "Registration closed" : "";
  const pct = maxParticipants && currentParticipants ? Math.min((currentParticipants / maxParticipants) * 100, 100) : 0;

  return (
    <div className={className}>
      {state ? (
        <button disabled className="inline-flex h-12 w-full cursor-not-allowed items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-6 text-[0.95rem] font-medium text-fog">
          {state}
        </button>
      ) : (
        <ButtonLink href={link} className="w-full">
          Register for this event
        </ButtonLink>
      )}
      {maxParticipants && currentParticipants ? (
        <div className="mt-4">
          <div className="mb-2 flex justify-between font-mono text-xs uppercase tracking-widest text-fog tnum">
            <span>Participants</span>
            <span>
              {currentParticipants} / {maxParticipants}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10" role="presentation">
            <div className="h-full rounded-full bg-[linear-gradient(90deg,#6F4CFF,#A48FF5,#ff6fa3)] shadow-[0_0_12px_rgb(164_143_245/0.8)]" style={{ width: `${pct}%` }} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
