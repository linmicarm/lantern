// lib/events/getCommunityEvents.ts
import { prisma } from "@/lib/prisma";
import { resolveAccess } from "@/lib/auth/access";

export async function getCommunityEvents(userId: string, slug: string) {
  const community = await prisma.community.findUnique({
    where: { slug },
    select: { id: true, name: true, visibility: true },
  });
  if (!community) throw new Error("Community not found");

  const access = await resolveAccess(userId, community);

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

  return { community, upcoming, past, viewerRole: access.kind === "member" ? access.role : null, canCreate: access.kind === "member" };
}
