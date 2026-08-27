// app/not-found.tsx — shown for any unmatched route or notFound() call.
export default function NotFound() {
  return (
    <main className="board-blocked">
      <div className="board-blocked-card">
        <div className="board-blocked-emoji">🏮</div>
        <h1>Nothing here</h1>
        <p>This page has gone dark. It may have moved, or never existed.</p>
        <a className="board-blocked-link" href="/explore">← Explore communities</a>
      </div>
    </main>
  );
}
