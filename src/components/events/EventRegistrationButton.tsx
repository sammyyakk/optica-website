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
        <button disabled className="inline-flex min-h-13 w-full cursor-not-allowed items-center justify-center rounded-full bg-ink-raised/50 px-6 font-display text-base font-semibold text-fog shadow-[inset_0_0_0_1px_rgb(201_188_250/0.16)]">
          {state}
        </button>
      ) : (
        <ButtonLink href={link} className="w-full">
          Register for this event
        </ButtonLink>
      )}
      {maxParticipants && currentParticipants ? (
        <div className="mt-5">
          <div className="mb-2 flex justify-between text-sm text-mist tnum">
            <span>Participants</span>
            <span>
              {currentParticipants} / {maxParticipants}
            </span>
          </div>
          <div className="h-1 overflow-hidden rounded-full bg-line" role="presentation">
            <div className="h-full bg-[linear-gradient(90deg,var(--color-violet-deep),var(--color-violet),#fff,var(--color-pink))] shadow-[0_0_14px_rgb(164_143_245/0.85)]" style={{ width: `${pct}%` }} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
