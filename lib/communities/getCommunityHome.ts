// lib/communities/getCommunityHome.ts
//
// Fetches everything the lobby needs in a bounded number of queries.
// The tricky part: each board card shows its LATEST post + a post COUNT.
// Done naively that's N+1 (a query per board). We avoid it below.

import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/auth/requireMembership";

export async function getCommunityHome(userId: string, slug: string) {
  // Resolve slug → community first. We authorize against its id.
  const community = await prisma.community.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      name: true,
      description: true,
      locales: true,
      visibility: true,
    },
  });
  if (!community) throw new Error("Community not found");

  // Gate: must be a member to see the lobby. Returns the viewer's role,
  // which the UI uses to decide what controls to show.
  const membership = await requireMembership(userId, community.id);
  const viewerRole = membership.role;

  // Which boards can this viewer see? Private boards are MOD+ only.
  // We compute the visibility filter here rather than fetching all and
  // filtering in JS, so private boards never leave the database for a
  // member who shouldn't see them.
  const canSeePrivate = viewerRole === "MOD" || viewerRole === "OWNER";

  const boards = await prisma.board.findMany({
    where: {
      communityId: community.id,
      ...(canSeePrivate ? {} : { isPrivate: false }),
    },
    orderBy: { position: "asc" },
    select: {
      id: true,
      name: true,
      description: true,
      isPrivate: true,
      // Post COUNT per board — done in-query via _count, no extra round trip.
      _count: { select: { posts: true } },
      // Latest post per board — take:1 on the ordered relation. Prisma issues
      // this efficiently; it's not a per-board round trip from our code.
      posts: {
        orderBy: { createdAt: "desc" },
        take: 1,
        select: {
          title: true,
          createdAt: true,
          locale: true,
          author: { select: { displayName: true } },
        },
      },
    },
  });

  // Member count for the community banner — one aggregate query.
  const memberCount = await prisma.membership.count({
    where: { communityId: community.id },
  });

  // The single next upcoming event (the lobby shows one; the events page
  // shows all). endsAt ?? startsAt logic lives on the events page; here we
  // just want the soonest thing that hasn't started.
  const nextEvent = await prisma.event.findFirst({
    where: { communityId: community.id, startsAt: { gte: new Date() } },
    orderBy: { startsAt: "asc" },
    select: { id: true, title: true, startsAt: true, location: true },
  });

  // Reshape boards so the component gets a flat `latestPost` instead of a
  // one-element array — cleaner prop shape for the card.
  const boardsForUi = boards.map((b) => ({
    id: b.id,
    name: b.name,
    description: b.description,
    isPrivate: b.isPrivate,
    postCount: b._count.posts,
    latestPost: b.posts[0]
      ? {
          title: b.posts[0].title,
          author: b.posts[0].author.displayName ?? "Someone",
          locale: b.posts[0].locale,
          createdAt: b.posts[0].createdAt,
        }
      : null,
  }));

  return {
    community,
    boards: boardsForUi,
    memberCount,
    nextEvent,
    viewerRole,
  };
}
