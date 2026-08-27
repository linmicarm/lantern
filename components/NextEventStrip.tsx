// components/NextEventStrip.tsx — presentational SERVER component.

function formatWhen(d: Date): string {
  // e.g. "Sat, Mar 8 · 2:00 PM" — locale-aware, no external date lib.
  const date = d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  return `${date} · ${time}`;
}

export function NextEventStrip({
  slug,
  title,
  startsAt,
  location,
}: {
  slug: string;
  title: string;
  startsAt: Date;
  location: string | null;
}) {
  return (
    <a className="event-strip" href={`/c/${slug}/events`}>
      <span className="event-strip-emoji" aria-hidden>
        📅
      </span>
      <span className="event-strip-body">
        <span className="event-strip-title">{title}</span>
        <span className="event-strip-meta">
          {formatWhen(startsAt)}
          {location ? ` · ${location}` : ""}
        </span>
      </span>
      <span className="event-strip-cta">See events →</span>
    </a>
  );
}
