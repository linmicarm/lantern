// app/c/[slug]/boards/[boardId]/page.tsx
//
// SERVER COMPONENT. Read gate via getBoardWithPosts:
//   - members see the composer,
//   - public-community guests read the board + get a "join to post" prompt,
//   - guests at a private board (or private community) hit the wall.

import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { getBoardWithPosts } from "@/lib/boards/getBoardWithPosts";
import { NoAccessError } from "@/lib/auth/access";
import { createPostAction } from "./actions";
import { Composer } from "@/components/Composer";
import { PostCard } from "@/components/PostCard";
import { BoardHeader } from "@/components/BoardHeader";
import { JoinBanner } from "@/components/JoinBanner";
import { joinCommunityAction } from "@/lib/communities/joinCommunity";


export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; boardId: string }>;
}) {
  const { boardId } = await params;
  const { prisma } = await import("@/lib/prisma");
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    select: { name: true, community: { select: { name: true } } },
  });
  if (!board) return { title: "Board" };
  return { title: `${board.name} — ${board.community.name}` };
}

export default async function BoardPage({
  params,
}: {
  params: Promise<{ slug: string; boardId: string }>;
}) {
  const { slug, boardId } = await params;
  const user = await requireUser();

  let data;
  try {
    data = await getBoardWithPosts(user.id, boardId);
  } catch (e) {
    if (e instanceof NoAccessError) {
      return <Blocked communitySlug={slug} />;
    }
    if (e instanceof Error && e.message === "Board not found") {
      notFound();
    }
    throw e;
  }

  const { board, posts, canPost, viewerId, viewerRole } = data;
  const boundCreatePost = createPostAction.bind(null, slug, boardId);

  return (
    <main className="board-page">
      <BoardHeader
        communitySlug={slug}
        boardName={board.name}
        boardDescription={board.description}
        isPrivate={board.isPrivate}
      />

      {canPost ? (
        <Composer action={boundCreatePost} />
      ) : (
        <JoinBanner slug={slug} action={joinCommunityAction.bind(null, slug)} />
      )}

      <section className="board-feed">
        {posts.length === 0 ? (
          <div className="board-empty">
            <div className="board-empty-emoji">🌱</div>
            <p>No posts yet — start the conversation.</p>
          </div>
        ) : (
          posts.map((p) => (
            <PostCard
              key={p.id}
              post={p}
              viewerId={viewerId}
              viewerRole={viewerRole}
              slug={slug}
              boardId={boardId}
            />
          ))
        )}
      </section>
    </main>
  );
}

function Blocked({ communitySlug }: { communitySlug: string }) {
  return (
    <main className="board-blocked">
      <div className="board-blocked-card">
        <div className="board-blocked-emoji">🏮</div>
        <h1>This board is private</h1>
        <p>It's limited to the community's moderators.</p>
        <a className="board-blocked-link" href={`/c/${communitySlug}`}>
          ← Back to the community
        </a>
      </div>
    </main>
  );
}
