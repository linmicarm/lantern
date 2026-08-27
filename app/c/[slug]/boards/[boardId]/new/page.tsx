// app/c/[slug]/boards/[boardId]/new/page.tsx
// SERVER COMPONENT. Standalone full-page post composer. Gates membership
// (MOD for private boards) before rendering, and passes the community's
// supported languages so the author can tag the post's locale.

import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { requireMembership, MembershipError } from "@/lib/auth/requireMembership";
import { prisma } from "@/lib/prisma";
import { createPostStandaloneAction } from "./actions";
import { PostForm } from "@/components/PostForm";

export default async function NewPostPage({
  params,
}: {
  params: Promise<{ slug: string; boardId: string }>;
}) {
  const { slug, boardId } = await params;
  const user = await requireUser();

  const board = await prisma.board.findUnique({
    where: { id: boardId },
    select: {
      id: true,
      name: true,
      isPrivate: true,
      communityId: true,
      community: { select: { locales: true, defaultLocale: true } },
    },
  });
  if (!board) notFound();

  try {
    await requireMembership(user.id, board.communityId, board.isPrivate ? "MOD" : "MEMBER");
  } catch (e) {
    if (e instanceof MembershipError) {
      return (
        <main className="board-blocked">
          <div className="board-blocked-card">
            <div className="board-blocked-emoji">🏮</div>
            <h1>You can't post here</h1>
            <p>This board is limited to members with the right role.</p>
            <a className="board-blocked-link" href={`/c/${slug}`}>← Back</a>
          </div>
        </main>
      );
    }
    throw e;
  }

  const action = createPostStandaloneAction.bind(null, slug, boardId);

  return (
    <main className="formpage">
      <a className="formpage-back" href={`/c/${slug}/boards/${boardId}`}>
        ← {board.name}
      </a>
      <h1 className="formpage-title">New post</h1>
      <PostForm
        action={action}
        locales={board.community.locales}
        defaultLocale={user.profile.locale}
      />
    </main>
  );
}
