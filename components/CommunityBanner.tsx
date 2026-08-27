// components/CommunityBanner.tsx — presentational SERVER component.
import type { Role } from "@prisma/client";

const LOCALE_LABEL: Record<string, string> = { en: "EN", ja: "日本語", es: "ES", fr: "FR" };

export function CommunityBanner({
  name,
  description,
  locales,
  memberCount,
  viewerRole,
}: {
  name: string;
  description: string | null;
  locales: string[];
  memberCount: number;
  viewerRole: Role;
}) {
  return (
    <section className="banner">
      <div className="banner-title-row">
        <h1 className="banner-title">{name}</h1>
        {viewerRole === "OWNER" && <span className="locale-chip banner-badge">✦ owner</span>}
        {viewerRole === "MOD" && <span className="locale-chip banner-badge">✦ mod</span>}
      </div>
      {description && <p className="banner-desc">{description}</p>}
      <div className="banner-pills">
        <span className="locale-chip">👥 {memberCount} members</span>
        {locales.map((l) => (
          <span key={l} className="locale-chip">
            {LOCALE_LABEL[l] ?? l.toUpperCase()}
          </span>
        ))}
      </div>
    </section>
  );
}
