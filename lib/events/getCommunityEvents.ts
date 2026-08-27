// lib/events/getCommunityEvents.ts
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/auth/requireMembership";

export async function getCommunityEvents(userId: string, slug: string) {
  const community = await prisma.community.findUnique({
    where: { slug },
    select: { id: true, name: true },
  });
  if (!community) throw new Error("Community not found");

  const membership = await requireMembership(userId, community.id);

  const now = new Date();

  // Upcoming: soonest first (the next thing to happen is at the top).
  const upcoming = await prisma.event.findMany({
    where: { communityId: community.id, startsAt: { gte: now } },
    orderBy: { startsAt: "asc" },
    select: {
      id: true,
      title: true,
      description: true,
      startsAt: true,
      endsAt: true,
      location: true,
      organizer: { select: { displayName: true } },
    },
  });

  // Past: most recent first (last week's before last month's).
  const past = await prisma.event.findMany({
    where: { communityId: community.id, startsAt: { lt: now } },
    orderBy: { startsAt: "desc" },
    take: 10, // don't drag the whole history; recent past is enough
    select: {
      id: true,
      title: true,
      startsAt: true,
      location: true,
      organizer: { select: { displayName: true } },
    },
  });

  return { community, upcoming, past, viewerRole: membership.role };
}
