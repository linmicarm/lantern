// components/PostCard.tsx — presentational SERVER component. Renders a post,
// and (when the viewer may act) an interactive PostActions block for edit/delete.

import { localeLabel } from "@/lib/i18n/locales";
import { PostActions } from "@/components/PostActions";

type PostForCard = {
  id: string;
  title: string;
  body: string;
  locale: string;
  createdAt: Date;
  author: { id: string; displayName: string | null; avatarUrl: string | null };
  _count?: { comments: number };
};

function timeAgo(date: Date): string {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function PostCard({
  post,
  viewerId,
  viewerRole,
  slug,
  boardId,
}: {
  post: PostForCard;
  viewerId?: string;
  viewerRole?: "OWNER" | "MOD" | "MEMBER" | null;
  slug?: string;
  boardId?: string;
}) {
  const name = post.author.displayName ?? "Someone";
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  const isAuthor = !!viewerId && viewerId === post.author.id;
  const isMod = viewerRole === "MOD" || viewerRole === "OWNER";
  // Author may edit their own; author or a mod may delete.
  const canEdit = isAuthor;
  const canDelete = isAuthor || isMod;
  const showActions = !!slug && !!boardId && (canEdit || canDelete);

  return (
    <article className="post-card">
      <div className="post-avatar" aria-hidden>
        {initial}
      </div>
      <div className="post-body">
        <div className="post-meta">
          <span className="post-author">{name}</span>
          <span className="locale-chip">{localeLabel(post.locale)}</span>
          <span className="post-time">{timeAgo(post.createdAt)}</span>
        </div>
        {slug && boardId ? (
          <a className="post-title-link" href={`/c/${slug}/boards/${boardId}/posts/${post.id}`}>
            <h3 className="post-title">{post.title}</h3>
          </a>
        ) : (
          <h3 className="post-title">{post.title}</h3>
        )}
        <p className="post-text">{post.body}</p>
        {slug && boardId && (
          <a
            className="post-comment-count"
            href={`/c/${slug}/boards/${boardId}/posts/${post.id}`}
          >
            {post._count && post._count.comments > 0
              ? `${post._count.comments} comment${post._count.comments === 1 ? "" : "s"}`
              : "Comment"}
          </a>
        )}
        {showActions && (
          <PostActions
            slug={slug!}
            boardId={boardId!}
            postId={post.id}
            initialTitle={post.title}
            initialBody={post.body}
            canEdit={canEdit}
            canDelete={canDelete}
          />
        )}
      </div>
    </article>
  );
}
