// app/c/[slug]/boards/[boardId]/posts/[postId]/page.tsx — SERVER COMPONENT.
// A single post on its own page, with the same edit/delete controls as the feed.

import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { getPost } from "@/lib/posts/getPost";
import { NoAccessError } from "@/lib/auth/access";
import { localeLabel } from "@/lib/i18n/locales";
import { PostActions } from "@/components/PostActions";
import { CommentForm } from "@/components/CommentForm";
import { CommentItem } from "@/components/CommentItem";
import { createCommentAction } from "./commentActions";

function timeAgo(date: Date): string {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  const { postId } = await params;
  const { prisma } = await import("@/lib/prisma");
  const post = await prisma.post.findUnique({ where: { id: postId }, select: { title: true } });
  return { title: post?.title ?? "Post" };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string; boardId: string; postId: string }>;
}) {
  const { slug, boardId, postId } = await params;
  const user = await requireUser();

  let data;
  try {
    data = await getPost(user.id, postId);
  } catch (e) {
    if (e instanceof NoAccessError) {
      return (
        <main className="board-blocked">
          <div className="board-blocked-card">
            <div className="board-blocked-emoji">🏮</div>
            <h1>You can't see this post</h1>
            <p>It lives in a space you're not part of.</p>
            <a className="board-blocked-link" href={`/c/${slug}`}>← Back to the community</a>
          </div>
        </main>
      );
    }
    if (e instanceof Error && e.message === "Post not found") notFound();
    throw e;
  }

  const { post, viewerId, viewerRole } = data;
  const name = post.author.displayName ?? "Someone";
  const initial = name.trim().charAt(0).toUpperCase();
  const isAuthor = viewerId === post.author.id;
  const isMod = viewerRole === "MOD" || viewerRole === "OWNER";
  const canComment = viewerRole !== null; // members (any role) can comment

  return (
    <main className="board-page">
      <div className="board-header">
        <a className="board-back" href={`/c/${slug}/boards/${boardId}`}>
          ← {post.board.name}
        </a>
      </div>

      <article className="post-card" style={{ borderBottom: "none" }}>
        <div className="post-avatar" aria-hidden>{initial}</div>
        <div className="post-body">
          <div className="post-meta">
            <span className="post-author">{name}</span>
            <span className="locale-chip">{localeLabel(post.locale)}</span>
            <span className="post-time">{timeAgo(post.createdAt)}</span>
          </div>
          <h1 className="post-title" style={{ fontSize: 24 }}>{post.title}</h1>
          <p className="post-text">{post.body}</p>
          {(isAuthor || isMod) && (
            <PostActions
              slug={slug}
              boardId={boardId}
              postId={post.id}
              initialTitle={post.title}
              initialBody={post.body}
              canEdit={isAuthor}
              canDelete={isAuthor || isMod}
            />
          )}
        </div>
      </article>

      <section className="comments">
        <h2 className="comments-title">
          {post.comments.length === 0
            ? "Comments"
            : `${post.comments.length} comment${post.comments.length === 1 ? "" : "s"}`}
        </h2>

        {canComment ? (
          <CommentForm action={createCommentAction.bind(null, slug, boardId, post.id)} />
        ) : (
          <p className="comments-guest">Join this community to comment.</p>
        )}

        <div className="comment-list">
          {post.comments.map((c: { id: string; body: string; createdAt: Date; author: { id: string; displayName: string | null } }) => (
            <CommentItem
              key={c.id}
              slug={slug}
              boardId={boardId}
              postId={post.id}
              comment={c}
              canDelete={viewerId === c.author.id || isMod}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
