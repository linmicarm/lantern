// lib/discovery/getPublicCommunities.ts
// The first query that is NOT membership-gated. Discovery shows PUBLIC
// communities to anyone (even signed-out visitors). Visibility is the gate
// here, not membership — private communities never appear.

import { prisma } from "@/lib/prisma";

export async function getPublicCommunities() {
  const communities = await prisma.community.findMany({
    where: { visibility: "PUBLIC" },
    orderBy: { createdAt: "desc" },
    select: {
      slug: true,
      name: true,
      description: true,
      locales: true,
      // Member count as a signal of activity, computed in-query.
      _count: { select: { memberships: true } },
    },
  });

  return communities.map((c) => ({
    slug: c.slug,
    name: c.name,
    description: c.description,
    locales: c.locales,
    memberCount: c._count.memberships,
  }));
}
