// components/CommentItem.tsx
"use client";

import { deleteCommentAction } from "@/app/c/[slug]/boards/[boardId]/posts/[postId]/commentActions";

function timeAgo(date: Date): string {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export function CommentItem({
  slug,
  boardId,
  postId,
  comment,
  canDelete,
}: {
  slug: string;
  boardId: string;
  postId: string;
  comment: {
    id: string;
    body: string;
    createdAt: Date;
    author: { id: string; displayName: string | null };
  };
  canDelete: boolean;
}) {
  const name = comment.author.displayName ?? "Someone";
  const initial = name.trim().charAt(0).toUpperCase();

  async function onDelete() {
    await deleteCommentAction(slug, boardId, postId, comment.id);
  }

  return (
    <div className="comment">
      <div className="comment-avatar" aria-hidden>{initial}</div>
      <div className="comment-body">
        <div className="comment-meta">
          <span className="comment-author">{name}</span>
          <span className="comment-time">{timeAgo(comment.createdAt)}</span>
          {canDelete && (
            <button className="comment-del" onClick={onDelete} aria-label="Delete comment">
              Delete
            </button>
          )}
        </div>
        <p className="comment-text">{comment.body}</p>
      </div>
    </div>
  );
}
