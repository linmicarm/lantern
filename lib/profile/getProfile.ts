// lib/profile/getProfile.ts
import { prisma } from "@/lib/prisma";

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, displayName: true, locale: true, createdAt: true },
  });
  if (!user) throw new Error("Profile not found");

  // Communities this user belongs to, with their role in each.
  const memberships = await prisma.membership.findMany({
    where: { userId },
    orderBy: { joinedAt: "desc" },
    select: {
      role: true,
      community: { select: { slug: true, name: true } },
    },
  });

  return {
    user,
    communities: memberships.map((m) => ({
      slug: m.community.slug,
      name: m.community.name,
      role: m.role,
    })),
  };
}
