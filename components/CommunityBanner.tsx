// components/CommunityBanner.tsx — presentational SERVER component.
import { localeLabel } from "@/lib/i18n/locales";
import { LeaveButton } from "@/components/LeaveButton";
import { leaveCommunityAction } from "@/lib/communities/leaveCommunity";
import type { Role } from "@prisma/client";


export function CommunityBanner({
  slug,
  name,
  description,
  locales,
  memberCount,
  viewerRole,
}: {
  slug: string;
  name: string;
  description: string | null;
  locales: string[];
  memberCount: number;
  viewerRole: Role | null;
}) {
  return (
    <section className="banner">
      <div className="banner-title-row">
        <h1 className="banner-title">{name}</h1>
        {viewerRole === "OWNER" && (
          <>
            <span className="locale-chip banner-badge">✦ owner</span>
            <a className="site-nav-link" href={`/c/${slug}/settings`} style={{ marginLeft: "auto", fontFamily: "var(--mono)", fontSize: 12 }}>Settings</a>
          </>
        )}
        {viewerRole === "MOD" && <span className="locale-chip banner-badge">✦ mod</span>}
        {(viewerRole === "MEMBER" || viewerRole === "MOD") && (
          <LeaveButton action={leaveCommunityAction.bind(null, slug)} />
        )}
      </div>
      {description && <p className="banner-desc">{description}</p>}
      <div className="banner-pills">
        <span className="locale-chip">👥 {memberCount} members</span>
        {locales.map((l) => (
          <span key={l} className="locale-chip">
            {localeLabel(l)}
          </span>
        ))}
      </div>
    </section>
  );
}
