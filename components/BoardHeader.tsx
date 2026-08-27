// components/BoardHeader.tsx — presentational SERVER component.

export function BoardHeader({
  communitySlug,
  boardName,
  boardDescription,
  isPrivate,
}: {
  communitySlug: string;
  boardName: string;
  boardDescription: string | null;
  isPrivate: boolean;
}) {
  return (
    <header className="board-header">
      <a className="board-back" href={`/c/${communitySlug}`}>
        ← Boards
      </a>
      <div className="board-title-row">
        <h1 className="board-title">{boardName}</h1>
        {isPrivate && <span className="locale-chip board-lock">🔒 mods</span>}
      </div>
      {boardDescription && <p className="board-desc">{boardDescription}</p>}
    </header>
  );
}
