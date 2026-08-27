// app/c/[slug]/events/page.tsx
// SERVER COMPONENT. A read surface like the lobby: gated by membership,
// renders upcoming + past. Any member may create an event, so the "New event"
// control shows for everyone (unlike boards, which are MOD-gated).

import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { getCommunityEvents } from "@/lib/events/getCommunityEvents";
import { NoAccessError } from "@/lib/auth/access";
import { EventCard } from "@/components/EventCard";

export default async function EventsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser();

  let data;
  try {
    data = await getCommunityEvents(user.id, slug);
  } catch (e) {
    if (e instanceof NoAccessError) {
      return (
        <main className="board-blocked">
          <div className="board-blocked-card">
            <div className="board-blocked-emoji">🏮</div>
            <h1>Members only</h1>
            <p>Join the community to see its events.</p>
            <a className="board-blocked-link" href={`/c/${slug}`}>← Back</a>
          </div>
        </main>
      );
    }
    if (e instanceof Error && e.message === "Community not found") notFound();
    throw e;
  }

  const { community, upcoming, past, canCreate } = data;

  return (
    <main className="events">
      <a className="formpage-back" href={`/c/${slug}`}>← {community.name}</a>
      <div className="events-head">
        <h1 className="events-title">Events</h1>
        {canCreate && (
          <a className="lantern-btn events-new" href={`/c/${slug}/events/new`}>
            + New event
          </a>
        )}
      </div>

      <section className="events-section">
        <h2 className="events-subhead">Upcoming</h2>
        {upcoming.length === 0 ? (
          <div className="events-empty">Nothing on the calendar yet.</div>
        ) : (
          <div className="events-list">
            {upcoming.map((e) => (
              <EventCard key={e.id} event={e} variant="upcoming" />
            ))}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section className="events-section">
          <h2 className="events-subhead events-subhead-past">Past</h2>
          <div className="events-list">
            {past.map((e) => (
              <EventCard key={e.id} event={e} variant="past" />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
