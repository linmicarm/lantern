import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { getCommunityHome } from "@/lib/communities/getCommunityHome";
import { NoAccessError } from "@/lib/auth/access";
import { CommunityBanner } from "@/components/CommunityBanner";
import { NextEventStrip } from "@/components/NextEventStrip";
import { BoardCard } from "@/components/BoardCard";
import { JoinBanner } from "@/components/JoinBanner";
import { joinCommunityAction } from "@/lib/communities/joinCommunity";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { prisma } = await import("@/lib/prisma");
  const community = await prisma.community.findUnique({
    where: { slug },
    select: { name: true, description: true },
  });
  if (!community) return { title: "Community" };
  return {
    title: community.name,
    description: community.description ?? undefined,
    openGraph: { title: `${community.name} · Lantern`, description: community.description ?? undefined },
  };
}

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
    if (e instanceof NoAccessError) {
      return <PrivateWall slug={slug} />;
    }
    if (e instanceof Error && e.message === "Community not found") {
      notFound();
    }
    throw e;
  }

  const { community, boards, memberCount, nextEvent, access, viewerRole } = data;
  const canManage = viewerRole === "MOD" || viewerRole === "OWNER";
  const isGuest = access.kind === "guest";

  return (
    <main className="lobby">
      <CommunityBanner
        slug={slug}
        name={community.name}
        description={community.description}
        locales={community.locales}
        memberCount={memberCount}
        viewerRole={viewerRole}
      />

      {isGuest && (
        <JoinBanner slug={slug} action={joinCommunityAction.bind(null, slug)} />
      )}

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

function PrivateWall({ slug }: { slug: string }) {
  return (
    <main className="board-blocked">
      <div className="board-blocked-card">
        <div className="board-blocked-emoji">🏮</div>
        <h1>This community is private</h1>
        <p>You'll need an invite to see inside.</p>
        <a className="board-blocked-link" href="/explore">
          ← Explore communities
        </a>
      </div>
    </main>
  );
}
