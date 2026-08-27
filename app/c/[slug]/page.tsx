// app/c/[slug]/page.tsx
//
// SERVER COMPONENT — the community lobby. Same chain as the board page:
// verified session → guard (inside getCommunityHome) → data → render.

import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { getCommunityHome } from "@/lib/communities/getCommunityHome";
import { MembershipError } from "@/lib/auth/requireMembership";
import { CommunityBanner } from "@/components/CommunityBanner";
import { NextEventStrip } from "@/components/NextEventStrip";
import { BoardCard } from "@/components/BoardCard";

export default async function CommunityHomePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser();

  let data;
  try {
    data = await getCommunityHome(user.id, slug);
  } catch (e) {
    if (e instanceof MembershipError) {
      return <NotAMember slug={slug} />;
    }
    if (e instanceof Error && e.message === "Community not found") {
      notFound();
    }
    throw e;
  }

  const { community, boards, memberCount, nextEvent, viewerRole } = data;
  const canManage = viewerRole === "MOD" || viewerRole === "OWNER";

  return (
    <main className="lobby">
      <CommunityBanner
        name={community.name}
        description={community.description}
        locales={community.locales}
        memberCount={memberCount}
        viewerRole={viewerRole}
      />

      {nextEvent && (
        <NextEventStrip
          slug={slug}
          title={nextEvent.title}
          startsAt={nextEvent.startsAt}
          location={nextEvent.location}
        />
      )}

      <div className="lobby-boards-head">
        <h2 className="lobby-h2">Boards</h2>
        {canManage && (
          <a className="lantern-btn lobby-newboard" href={`/c/${slug}/boards/new`}>
            + New board
          </a>
        )}
      </div>

      <div className="lobby-boards">
        {boards.map((b, i) => (
          <BoardCard key={b.id} slug={slug} board={b} index={i} />
        ))}
      </div>
    </main>
  );
}

function NotAMember({ slug }: { slug: string }) {
  return (
    <main className="board-blocked">
      <div className="board-blocked-card">
        <div className="board-blocked-emoji">🏮</div>
        <h1>This community is members only</h1>
        <p>Ask for an invite, or join if it's open, to see inside.</p>
        <a className="board-blocked-link" href="/explore">
          ← Explore communities
        </a>
      </div>
    </main>
  );
}
