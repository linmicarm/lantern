// app/c/[slug]/settings/page.tsx — SERVER COMPONENT. Owner-only community
// settings: edit name/description, and a danger zone to delete.

import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { requireMembership, MembershipError } from "@/lib/auth/requireMembership";
import { prisma } from "@/lib/prisma";
import { editCommunityAction, deleteCommunityAction } from "./actions";
import { CommunitySettingsForm } from "@/components/CommunitySettingsForm";

export default async function CommunitySettingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser();

  const community = await prisma.community.findUnique({
    where: { slug },
    select: { id: true, name: true, description: true },
  });
  if (!community) notFound();

  try {
    await requireMembership(user.id, community.id, "OWNER");
  } catch (e) {
    if (e instanceof MembershipError) {
      return (
        <main className="board-blocked">
          <div className="board-blocked-card">
            <div className="board-blocked-emoji">🏮</div>
            <h1>Owner only</h1>
            <p>Only the community's owner can change these settings.</p>
            <a className="board-blocked-link" href={`/c/${slug}`}>← Back to the community</a>
          </div>
        </main>
      );
    }
    throw e;
  }

  return (
    <main className="formpage">
      <a className="formpage-back" href={`/c/${slug}`}>← {community.name}</a>
      <h1 className="formpage-title">Community settings</h1>
      <CommunitySettingsForm
        slug={slug}
        initialName={community.name}
        initialDescription={community.description ?? ""}
        editAction={editCommunityAction.bind(null, slug)}
        deleteAction={deleteCommunityAction.bind(null, slug)}
      />
    </main>
  );
}
