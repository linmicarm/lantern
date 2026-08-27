// app/c/[slug]/boards/new/page.tsx
// SERVER COMPONENT. Gates MOD+ before even showing the form, so a plain
// member never sees a form they can't submit. The action re-checks on submit
// (never trust the page-level gate alone), but this avoids a pointless render.

import { requireUser } from "@/lib/auth/getCurrentUser";
import { requireMembership } from "@/lib/auth/requireMembership";
import { prisma } from "@/lib/prisma";
import { createBoardAction } from "./actions";
import { BoardForm } from "@/components/BoardForm";

export default async function NewBoardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser();

  const community = await prisma.community.findUnique({
    where: { slug },
    select: { id: true, name: true },
  });

  if (!community) {
    return <Blocked slug={slug} kind="missing" />;
  }

  try {
    await requireMembership(user.id, community.id, "MOD");
  } catch {
    return <Blocked slug={slug} kind="forbidden" />;
  }

  const action = createBoardAction.bind(null, slug);

  return (
    <main className="formpage">
      <a className="formpage-back" href={`/c/${slug}`}>
        ← {community.name}
      </a>
      <h1 className="formpage-title">New board</h1>
      <p className="formpage-sub">
        A board is a room for one kind of conversation — introductions,
        show &amp; tell, sourcing, whatever your community needs.
      </p>
      <BoardForm action={action} />
    </main>
  );
}

function Blocked({ slug, kind }: { slug: string; kind: "missing" | "forbidden" }) {
  return (
    <main className="board-blocked">
      <div className="board-blocked-card">
        <div className="board-blocked-emoji">🏮</div>
        <h1>{kind === "missing" ? "Community not found" : "Moderators only"}</h1>
        <p>
          {kind === "missing"
            ? "This community doesn't exist or was removed."
            : "Only moderators and owners can create new boards here."}
        </p>
        <a className="board-blocked-link" href={`/c/${slug}`}>
          ← Back to the community
        </a>
      </div>
    </main>
  );
}
