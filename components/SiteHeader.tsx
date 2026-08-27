// components/SiteHeader.tsx — SERVER component. Persistent nav on every page.
// Reads the session and shows the right controls. Signed-in users get a link
// to their profile (avatar) + sign out; signed-out get sign in / join.

import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { SignOutButton } from "@/components/SignOutButton";

export async function SiteHeader() {
  const user = await getCurrentUser();
  const initial = (user?.profile.displayName ?? user?.email ?? "?")
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <header className="site-header">
      <div className="site-header-inner">
        <a className="site-brand" href="/">
          <span className="site-lantern">L</span>
          <span className="site-wordmark">Lantern</span>
        </a>
        <nav className="site-nav">
          <a className="site-nav-link" href="/explore">Explore</a>
          {user ? (
            <>
              <a className="site-nav-link" href="/new">Start a community</a>
              <SignOutButton />
              <a className="site-avatar" href="/profile" aria-label="Your profile">
                {initial}
              </a>
            </>
          ) : (
            <>
              <a className="site-nav-link" href="/login">Sign in</a>
              <a className="site-nav-cta" href="/signup">Join</a>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
