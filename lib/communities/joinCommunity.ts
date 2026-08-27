// lib/communities/joinCommunity.ts
"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { prisma } from "@/lib/prisma";

export type JoinState = { error?: string; ok?: boolean };

// A signed-in user joins a PUBLIC community as a MEMBER. Private communities
// can't be self-joined (they need an invite flow, which is a documented v2).
export async function joinCommunityAction(
  slug: string,
  _prev: JoinState,
  _formData: FormData
): Promise<JoinState> {
  const user = await requireUser();

  const community = await prisma.community.findUnique({
    where: { slug },
    select: { id: true, visibility: true },
  });
  if (!community) return { error: "Community not found." };

  if (community.visibility !== "PUBLIC") {
    return { error: "This community is invite-only." };
  }

  // Idempotent: if they're already a member (double-click, race), do nothing.
  const existing = await prisma.membership.findUnique({
    where: { userId_communityId: { userId: user.id, communityId: community.id } },
    select: { role: true },
  });
  if (existing) {
    revalidatePath(`/c/${slug}`);
    return { ok: true };
  }

  await prisma.membership.create({
    data: { userId: user.id, communityId: community.id, role: "MEMBER" },
  });

  revalidatePath(`/c/${slug}`);
  return { ok: true };
}
