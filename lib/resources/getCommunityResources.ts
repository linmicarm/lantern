// lib/resources/getCommunityResources.ts
import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/auth/requireMembership";

export async function getCommunityResources(userId: string, slug: string) {
  const community = await prisma.community.findUnique({
    where: { slug },
    select: { id: true, name: true },
  });
  if (!community) throw new Error("Community not found");

  const membership = await requireMembership(userId, community.id);

  const resources = await prisma.resource.findMany({
    where: { communityId: community.id },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      description: true,
      fileUrl: true,
      createdAt: true,
      uploader: { select: { displayName: true } },
    },
  });

  return { community, resources, viewerRole: membership.role };
}
