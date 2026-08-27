// app/profile/page.tsx — SERVER COMPONENT. The signed-in user's own profile:
// identity + the communities they're part of. Reached from the header avatar.

import { requireUser } from "@/lib/auth/getCurrentUser";
import { getProfile } from "@/lib/profile/getProfile";

export default async function ProfilePage() {
  const user = await requireUser();
  const { user: profile, communities } = await getProfile(user.id);

  const name = profile.displayName ?? profile.email.split("@")[0];
  const initial = name.trim().charAt(0).toUpperCase();
  const joined = new Date(profile.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
  });

  return (
    <main className="profile">
      <div className="profile-head">
        <div className="profile-avatar">{initial}</div>
        <div>
          <h1 className="profile-name">{name}</h1>
          <p className="profile-meta">{profile.email} · joined {joined}</p>
        </div>
      </div>

      <h2 className="profile-section-title">Your communities</h2>
      {communities.length === 0 ? (
        <p className="profile-empty">
          You haven't joined any communities yet. <a href="/explore">Explore some →</a>
        </p>
      ) : (
        <div className="profile-communities">
          {communities.map((c) => (
            <a key={c.slug} className="profile-community" href={`/c/${c.slug}`}>
              <span className="profile-community-name">{c.name}</span>
              <span className="profile-community-role">{c.role.toLowerCase()}</span>
            </a>
          ))}
        </div>
      )}
    </main>
  );
}
