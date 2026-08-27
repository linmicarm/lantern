// app/c/[slug]/resources/page.tsx — SERVER COMPONENT. Member-gated list of
// shared files, plus an inline upload form (ResourceForm handles the actual
// Storage upload in the browser).

import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { getCommunityResources } from "@/lib/resources/getCommunityResources";
import { MembershipError } from "@/lib/auth/requireMembership";
import { prisma } from "@/lib/prisma";
import { createResourceAction } from "./actions";
import { ResourceForm } from "@/components/ResourceForm";
import { ResourceCard } from "@/components/ResourceCard";

export default async function ResourcesPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser();

  let data;
  try {
    data = await getCommunityResources(user.id, slug);
  } catch (e) {
    if (e instanceof MembershipError) {
      return (
        <main className="board-blocked">
          <div className="board-blocked-card">
            <div className="board-blocked-emoji">🏮</div>
            <h1>Members only</h1>
            <p>Join the community to see and share resources.</p>
            <a className="board-blocked-link" href={`/c/${slug}`}>← Back</a>
          </div>
        </main>
      );
    }
    if (e instanceof Error && e.message === "Community not found") notFound();
    throw e;
  }

  const { community, resources } = data;

  // The form needs the community id to namespace the Storage path.
  const c = await prisma.community.findUnique({ where: { slug }, select: { id: true } });

  return (
    <main className="formpage">
      <a className="formpage-back" href={`/c/${slug}`}>← {community.name}</a>
      <h1 className="formpage-title">Resources</h1>
      <p className="formpage-sub">Guides, references, and files the community keeps in one place.</p>

      <ResourceForm action={createResourceAction.bind(null, slug)} communityId={c!.id} />

      <div className="resource-list">
        {resources.length === 0 ? (
          <div className="events-empty">No resources yet — share the first.</div>
        ) : (
          resources.map((r) => <ResourceCard key={r.id} resource={r} />)
        )}
      </div>
    </main>
  );
}
