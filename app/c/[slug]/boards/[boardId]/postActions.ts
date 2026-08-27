// app/c/[slug]/boards/[boardId]/postActions.ts
"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { requireMembership } from "@/lib/auth/requireMembership";
import { prisma } from "@/lib/prisma";

export type PostEditState = { error?: string; ok?: boolean };

// Ownership rule for edit: only the author may edit their own post.
export async function editPostAction(
  slug: string,
  boardId: string,
  postId: string,
  _prev: PostEditState,
  formData: FormData
): Promise<PostEditState> {
  const user = await requireUser();

  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!title || !body) return { error: "A post needs a title and a body." };

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { authorId: true, boardId: true },
  });
  if (!post) return { error: "That post no longer exists." };

  // Only the author edits. (Mods can delete but not rewrite someone's words.)
  if (post.authorId !== user.id) {
    return { error: "You can only edit your own posts." };
  }

  await prisma.post.update({
    where: { id: postId },
    data: { title, body },
  });

  revalidatePath(`/c/${slug}/boards/${boardId}`);
  return { ok: true };
}

// Ownership rule for delete: the author OR a community MOD/OWNER may delete.
// (Moderation needs to remove others' posts; authors can remove their own.)
export async function deletePostAction(
  slug: string,
  boardId: string,
  postId: string
): Promise<PostEditState> {
  const user = await requireUser();

  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { authorId: true, board: { select: { communityId: true } } },
  });
  if (!post) return { error: "That post no longer exists." };

  const isAuthor = post.authorId === user.id;

  if (!isAuthor) {
    // Not the author — must be a MOD or OWNER of the community to delete.
    try {
      await requireMembership(user.id, post.board.communityId, "MOD");
    } catch {
      return { error: "You don't have permission to delete this post." };
    }
  }

  await prisma.post.delete({ where: { id: postId } });
  revalidatePath(`/c/${slug}/boards/${boardId}`);
  return { ok: true };
}
