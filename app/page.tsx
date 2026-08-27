// app/page.tsx — the front door. Public, no auth required. Note middleware
// does NOT protect "/" (only /c/, /settings, /new), so anon visitors land here.


export default function LandingPage() {
  return (
    <>
      <main className="landing">
        <section className="landing-hero">
          <div className="landing-lantern">🏮</div>
          <h1 className="landing-title">A smaller, warmer internet</h1>
          <p className="landing-sub">
            Lantern is a home for niche hobby groups and small creative
            communities — the intimate, cross-cultural spaces that big platforms
            never quite fit. Boards, events, and shared resources, in whatever
            language your people think in.
          </p>
          <div className="landing-cta">
            <a className="lantern-btn landing-cta-primary" href="/signup">Start a community</a>
            <a className="landing-cta-secondary" href="/explore">Explore communities →</a>
          </div>
        </section>

        <section className="landing-features">
          <div className="landing-feature">
            <span className="landing-feature-emoji">💬</span>
            <h3>Boards for real talk</h3>
            <p>Focused discussion rooms, public or moderators-only. Every post carries the language it was written in.</p>
          </div>
          <div className="landing-feature">
            <span className="landing-feature-emoji">📅</span>
            <h3>Events that gather people</h3>
            <p>Coordinate meetups and repair circles, online or in person, with a shared calendar.</p>
          </div>
          <div className="landing-feature">
            <span className="landing-feature-emoji">📎</span>
            <h3>Resources worth keeping</h3>
            <p>Share guides, references, and files so the community's knowledge stays in one place.</p>
          </div>
        </section>
      </main>
    </>
  );
}
