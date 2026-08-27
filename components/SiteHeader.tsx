// components/SiteHeader.tsx — SERVER component that reads the session and
// shows the right controls. The sign-out button itself is a tiny client
// component (below) because it calls supabase in the browser.

import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { SignOutButton } from "@/components/SignOutButton";

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="site-brand" href="/">
          <span className="site-lantern">🏮</span>
          <span className="site-wordmark">Lantern</span>
        </a>
        <nav className="site-nav">
          <a className="site-nav-link" href="/explore">Explore</a>
          {user ? (
            <>
              <a className="site-nav-link" href="/new">Start a community</a>
              <SignOutButton />
            </>
          ) : (
            <>
              <a className="site-nav-link" href="/login">Sign in</a>
              <a className="lantern-btn site-nav-cta" href="/signup">Join</a>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
