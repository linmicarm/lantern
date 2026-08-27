"use client";
// app/error.tsx — catches unexpected runtime errors in the tree below root.
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="board-blocked">
      <div className="board-blocked-card">
        <div className="board-blocked-emoji">🏮</div>
        <h1>Something went wrong</h1>
        <p>The lantern flickered. Try again, or head back to safe ground.</p>
        <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
          <button className="lantern-btn" onClick={reset}>Try again</button>
          <a className="btn-ghost" href="/explore">Explore</a>
        </div>
      </div>
    </main>
  );
}
