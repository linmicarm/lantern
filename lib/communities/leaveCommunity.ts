// lib/communities/leaveCommunity.ts
"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { prisma } from "@/lib/prisma";

export type LeaveState = { error?: string; ok?: boolean };

// A member or mod leaves a community. Owners can't leave — the community would
// be left with no one able to manage it. An owner must delete the community
// (or, in a future version, transfer ownership) instead.
export async function leaveCommunityAction(
  slug: string,
  _prev: LeaveState,
  _formData: FormData
): Promise<LeaveState> {
  const user = await requireUser();

  const community = await prisma.community.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!community) return { error: "Community not found." };

  const membership = await prisma.membership.findUnique({
    where: { userId_communityId: { userId: user.id, communityId: community.id } },
    select: { role: true },
  });
  if (!membership) return { error: "You're not a member of this community." };

  if (membership.role === "OWNER") {
    return {
      error: "Owners can't leave. Delete the community from settings instead.",
    };
  }

  await prisma.membership.delete({
    where: { userId_communityId: { userId: user.id, communityId: community.id } },
  });

  revalidatePath(`/c/${slug}`);
  return { ok: true };
}
