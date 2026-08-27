// app/c/[slug]/boards/[boardId]/posts/[postId]/commentActions.ts
"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { requireMembership } from "@/lib/auth/requireMembership";
import { prisma } from "@/lib/prisma";

export type CommentFormState = { error?: string; ok?: boolean };

// Post a comment. Writing requires membership (same rule as posting): you must
// belong to the community. Private boards require MOD, like posts do.
export async function createCommentAction(
  slug: string,
  boardId: string,
  postId: string,
  _prev: CommentFormState,
  formData: FormData
): Promise<CommentFormState> {
  const user = await requireUser();

  const body = String(formData.get("body") ?? "").trim();
  if (!body) return { error: "Write something first." };
  if (body.length > 4000) return { error: "That comment is too long." };

  // Resolve the post → board → community, and authorize against that.
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: { board: { select: { communityId: true, isPrivate: true } } },
  });
  if (!post) return { error: "That post no longer exists." };

  try {
    await requireMembership(
      user.id,
      post.board.communityId,
      post.board.isPrivate ? "MOD" : "MEMBER"
    );
  } catch {
    return { error: "Join the community to comment." };
  }

  await prisma.comment.create({
    data: { body, postId, authorId: user.id },
  });

  revalidatePath(`/c/${slug}/boards/${boardId}/posts/${postId}`);
  return { ok: true };
}

// Delete a comment. Author OR a community MOD/OWNER may delete (same as posts).
export async function deleteCommentAction(
  slug: string,
  boardId: string,
  postId: string,
  commentId: string
): Promise<CommentFormState> {
  const user = await requireUser();

  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
    select: {
      authorId: true,
      post: { select: { board: { select: { communityId: true } } } },
    },
  });
  if (!comment) return { error: "That comment is already gone." };

  const isAuthor = comment.authorId === user.id;
  if (!isAuthor) {
    try {
      await requireMembership(user.id, comment.post.board.communityId, "MOD");
    } catch {
      return { error: "You can't delete this comment." };
    }
  }

  await prisma.comment.delete({ where: { id: commentId } });
  revalidatePath(`/c/${slug}/boards/${boardId}/posts/${postId}`);
  return { ok: true };
}
