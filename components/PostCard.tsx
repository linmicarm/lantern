// components/PostCard.tsx and BoardHeader — pure presentational SERVER
// components. No 'use client': they take data and render, nothing interactive.

const LOCALE_LABEL: Record<string, string> = {
  en: "EN",
  ja: "日本語",
  es: "ES",
  fr: "FR",
};

type PostForCard = {
  id: string;
  title: string;
  body: string;
  locale: string;
  createdAt: Date;
  author: { id: string; displayName: string | null; avatarUrl: string | null };
};

function timeAgo(date: Date): string {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

export function PostCard({ post }: { post: PostForCard }) {
  const name = post.author.displayName ?? "Someone";
  const initial = name.trim().charAt(0).toUpperCase() || "?";

  return (
    <article className="post-card">
      <div className="post-avatar" aria-hidden>
        {initial}
      </div>
      <div className="post-body">
        <div className="post-meta">
          <span className="post-author">{name}</span>
          <span className="locale-chip">{LOCALE_LABEL[post.locale] ?? post.locale.toUpperCase()}</span>
          <span className="post-time">{timeAgo(post.createdAt)}</span>
        </div>
        <h3 className="post-title">{post.title}</h3>
        <p className="post-text">{post.body}</p>
      </div>
    </article>
  );
}
