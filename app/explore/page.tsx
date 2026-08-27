// app/explore/page.tsx — public discovery. SERVER COMPONENT. No membership
// gate: shows PUBLIC communities to anyone. Middleware doesn't protect
// /explore, so signed-out visitors can browse.

import { SiteHeader } from "@/components/SiteHeader";
import { getPublicCommunities } from "@/lib/discovery/getPublicCommunities";

const LOCALE_LABEL: Record<string, string> = { en: "EN", ja: "日本語", es: "ES", fr: "FR" };

export default async function ExplorePage() {
  const communities = await getPublicCommunities();

  return (
    <>
      <SiteHeader />
      <main className="explore">
        <div className="explore-head">
          <h1 className="explore-title">Explore communities</h1>
          <a className="lantern-btn explore-new" href="/new">+ Start one</a>
        </div>

        {communities.length === 0 ? (
          <div className="events-empty">
            No public communities yet — <a href="/new">be the first to start one</a>.
          </div>
        ) : (
          <div className="explore-grid">
            {communities.map((c, i) => (
              <a key={c.slug} className={`explore-card explore-tint-${i % 6}`} href={`/c/${c.slug}`}>
                <h3 className="explore-card-name">{c.name}</h3>
                {c.description && <p className="explore-card-desc">{c.description}</p>}
                <div className="explore-card-foot">
                  <span className="locale-chip">👥 {c.memberCount}</span>
                  {c.locales.slice(0, 4).map((l: string) => (
                    <span key={l} className="locale-chip">{LOCALE_LABEL[l] ?? l.toUpperCase()}</span>
                  ))}
                </div>
              </a>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
