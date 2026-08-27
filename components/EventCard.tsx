// components/EventCard.tsx — presentational SERVER component.

type EventForCard = {
  id: string;
  title: string;
  description?: string | null;
  startsAt: Date;
  endsAt?: Date | null;
  location: string | null;
  organizer: { displayName: string | null };
};

function formatRange(startsAt: Date, endsAt?: Date | null): string {
  const day = startsAt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const start = startsAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  if (!endsAt) return `${day} · ${start}`;
  // If it ends the same day, show just the end time; else show nothing fancy.
  const sameDay = startsAt.toDateString() === endsAt.toDateString();
  const end = endsAt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return sameDay ? `${day} · ${start} – ${end}` : `${day} · ${start}`;
}

// A little calendar-tile date block for the upcoming variant.
function DateTile({ date }: { date: Date }) {
  const mon = date.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  const day = date.getDate();
  return (
    <div className="event-tile" aria-hidden>
      <span className="event-tile-mon">{mon}</span>
      <span className="event-tile-day">{day}</span>
    </div>
  );
}

export function EventCard({
  event,
  variant,
}: {
  event: EventForCard;
  variant: "upcoming" | "past";
}) {
  const organizer = event.organizer.displayName ?? "Someone";

  if (variant === "past") {
    return (
      <div className="event-row event-row-past">
        <span className="event-row-title">{event.title}</span>
        <span className="event-row-meta">
          {formatRange(event.startsAt)}
          {event.location ? ` · ${event.location}` : ""}
        </span>
      </div>
    );
  }

  return (
    <article className="event-card">
      <DateTile date={event.startsAt} />
      <div className="event-card-body">
        <h3 className="event-card-title">{event.title}</h3>
        <p className="event-card-when">
          {formatRange(event.startsAt, event.endsAt)}
          {event.location ? ` · ${event.location}` : ""}
        </p>
        {event.description && <p className="event-card-desc">{event.description}</p>}
        <p className="event-card-org">Hosted by {organizer}</p>
      </div>
    </article>
  );
}
