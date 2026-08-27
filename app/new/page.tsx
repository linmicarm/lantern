// app/new/page.tsx
// SERVER COMPONENT. Any authenticated user may create a community — the only
// gate is being signed in (requireUser). No membership check: you're making a
// new tenant, not entering an existing one.

import { requireUser } from "@/lib/auth/getCurrentUser";
import { createCommunityAction } from "./actions";
import { CommunityForm } from "@/components/CommunityForm";

export default async function NewCommunityPage() {
  await requireUser();
  return (
    <main className="formpage">
      <a className="formpage-back" href="/explore">← Explore</a>
      <h1 className="formpage-title">Start a community</h1>
      <p className="formpage-sub">
        A small, intentional home for your people. You'll be its first member
        and owner, and it starts with a General board ready to go.
      </p>
      <CommunityForm action={createCommunityAction} />
    </main>
  );
}
