// components/BoardCard.tsx — presentational SERVER component.
// The "door": a board as a tinted card with a peek at its latest activity.

const LOCALE_LABEL: Record<string, string> = { en: "EN", ja: "日本語", es: "ES", fr: "FR" };

// Cycled tints so the lobby reads as a row of distinct doors. Named classes
// (tint-0..5) rather than inline style, so theming stays in the CSS.
const TINT_COUNT = 6;

type BoardForCard = {
  id: string;
  name: string;
  description: string | null;
  isPrivate: boolean;
  postCount: number;
  latestPost: { title: string; author: string; locale: string; createdAt: Date } | null;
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

export function BoardCard({
  slug,
  board,
  index,
}: {
  slug: string;
  board: BoardForCard;
  index: number;
}) {
  const tint = index % TINT_COUNT;
  return (
    <a className={`door door-tint-${tint}`} href={`/c/${slug}/boards/${board.id}`}>
      <div className="door-head">
        <h3 className="door-name">{board.name}</h3>
        {board.isPrivate && <span className="locale-chip door-lock">🔒 mods</span>}
        <span className="door-count">{board.postCount} posts</span>
      </div>
      {board.description && <p className="door-desc">{board.description}</p>}

      {board.latestPost ? (
        <div className="door-peek">
          <span className="door-peek-title">{board.latestPost.title}</span>
          <span className="door-peek-meta">
            <span className="locale-chip">
              {LOCALE_LABEL[board.latestPost.locale] ?? board.latestPost.locale.toUpperCase()}
            </span>
            <span className="door-peek-time">{timeAgo(board.latestPost.createdAt)}</span>
          </span>
        </div>
      ) : (
        <div className="door-peek door-peek-empty">No posts yet — be the first.</div>
      )}
    </a>
  );
}
