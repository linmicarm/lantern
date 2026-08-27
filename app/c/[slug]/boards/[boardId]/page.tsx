// app/c/[slug]/boards/[boardId]/page.tsx
//
// SERVER COMPONENT. This is the top of the proving chain:
//   session (verified)  →  requireMembership (authorized)  →  Prisma (data)  →  render
//
// A non-member never receives post data — getBoardWithPosts throws before any
// query returns, and the error boundary (below) turns that into a friendly page.
// No 'use client' here: this runs only on the server, so the DB and the guard
// never reach the browser.

import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { getBoardWithPosts } from "@/lib/boards/getBoardWithPosts";
import { MembershipError } from "@/lib/auth/requireMembership";
import { createPostAction } from "./actions";
import { Composer } from "@/components/Composer";
import { PostCard } from "@/components/PostCard";
import { BoardHeader } from "@/components/BoardHeader";

export default async function BoardPage({
  params,
}: {
  params: Promise<{ slug: string; boardId: string }>;
}) {
  const { slug, boardId } = await params;

  // 1. Verified identity. requireUser reads the Supabase session server-side
  //    and throws UNAUTHENTICATED if there's none (middleware already
  //    redirected anonymous users, but this is the real gate).
  const user = await requireUser();

  // 2. Authorized data. This call runs requireMembership internally, then
  //    queries. If the user isn't a member (or lacks the role for a private
  //    board) it throws MembershipError and we render the not-allowed state.
  let data;
  try {
    data = await getBoardWithPosts(user.id, boardId);
  } catch (e) {
    if (e instanceof MembershipError) {
      return <NotAMember communitySlug={slug} reason={e.code} />;
    }
    if (e instanceof Error && e.message === "Board not found") {
      notFound();
    }
    throw e; // anything unexpected bubbles to the nearest error boundary
  }

  const { board, posts, viewerRole } = data;

  // Bind slug + boardId into the server action so the client form only sends
  // the form fields, never the ids that drive authorization. The ids are
  // fixed here on the server and can't be tampered with from the browser.
  const boundCreatePost = createPostAction.bind(null, slug, boardId);

  return (
    <main className="board-page">
      <BoardHeader
        communitySlug={slug}
        boardName={board.name}
        boardDescription={board.description}
        isPrivate={board.isPrivate}
      />

      {/* Composer is a Client Component — it owns input state + pending UI.
          The action it calls is the server action bound above. */}
      <Composer action={boundCreatePost} />

      <section className="board-feed">
        {posts.length === 0 ? (
          <div className="board-empty">
            <div className="board-empty-emoji">🌱</div>
            <p>No posts yet — start the conversation.</p>
          </div>
        ) : (
          posts.map((p) => <PostCard key={p.id} post={p} />)
        )}
      </section>
    </main>
  );
}

// Rendered when requireMembership throws. Two shapes: not a member at all,
// or a member without the role a private board needs.
function NotAMember({
  communitySlug,
  reason,
}: {
  communitySlug: string;
  reason: MembershipError["code"];
}) {
  return (
    <main className="board-blocked">
      <div className="board-blocked-card">
        <div className="board-blocked-emoji">🏮</div>
        <h1>
          {reason === "NOT_A_MEMBER"
            ? "This room is members only"
            : "This board is for moderators"}
        </h1>
        <p>
          {reason === "NOT_A_MEMBER"
            ? "Join the community to read and post here."
            : "You're a member, but this board is limited to moderators."}
        </p>
        <a className="board-blocked-link" href={`/c/${communitySlug}`}>
          ← Back to the community
        </a>
      </div>
    </main>
  );
}
