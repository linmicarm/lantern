// app/c/[slug]/settings/actions.ts
"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { requireMembership } from "@/lib/auth/requireMembership";
import { prisma } from "@/lib/prisma";

export type CommunityEditState = { error?: string; ok?: boolean };

// Edit community name/description — OWNER only.
export async function editCommunityAction(
  slug: string,
  _prev: CommunityEditState,
  formData: FormData
): Promise<CommunityEditState> {
  const user = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  if (!name) return { error: "The community needs a name." };

  const community = await prisma.community.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!community) return { error: "Community not found." };

  try {
    await requireMembership(user.id, community.id, "OWNER");
  } catch {
    return { error: "Only the owner can edit community settings." };
  }

  await prisma.community.update({
    where: { id: community.id },
    data: { name, description },
  });

  revalidatePath(`/c/${slug}`);
  return { ok: true };
}

// Delete a community — OWNER only, and only when they type the slug to confirm.
// Cascades to boards, posts, memberships, events, resources (schema onDelete).
export async function deleteCommunityAction(
  slug: string,
  _prev: CommunityEditState,
  formData: FormData
): Promise<CommunityEditState> {
  const user = await requireUser();

  const confirm = String(formData.get("confirm") ?? "").trim();
  if (confirm !== slug) {
    return { error: `Type "${slug}" exactly to confirm deletion.` };
  }

  const community = await prisma.community.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!community) return { error: "Community not found." };

  try {
    await requireMembership(user.id, community.id, "OWNER");
  } catch {
    return { error: "Only the owner can delete this community." };
  }

  await prisma.community.delete({ where: { id: community.id } });
  redirect("/explore");
}
