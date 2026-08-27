// app/c/[slug]/boards/[boardId]/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { requireMembership } from "@/lib/auth/requireMembership";
import { prisma } from "@/lib/prisma";

export type PostFormState = { error?: string; ok?: boolean };

// Note the argument order: slug + boardId come FIRST because page.tsx binds
// them server-side (createPostAction.bind(null, slug, boardId)). The form only
// supplies prevState + formData. The ids that drive authorization never cross
// the client boundary.
export async function createPostAction(
  slug: string,
  boardId: string,
  _prevState: PostFormState,
  formData: FormData
): Promise<PostFormState> {
  const user = await requireUser();

  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  if (!title || !body) {
    return { error: "A post needs both a title and a body." };
  }
  if (title.length > 200) {
    return { error: "Titles need to be 200 characters or fewer." };
  }

  // Resolve the resource to its community server-side, THEN authorize against
  // that. Never trust a communityId from the client for the decision.
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    select: { communityId: true, isPrivate: true },
  });
  if (!board) return { error: "That board no longer exists." };

  // Private boards require MOD; public boards require MEMBER. The guard throws
  // if the check fails — catch it and return a friendly message instead of a
  // 500, since this is a user-facing form.
  try {
    await requireMembership(
      user.id,
      board.communityId,
      board.isPrivate ? "MOD" : "MEMBER"
    );
  } catch {
    return { error: "You don't have permission to post here." };
  }

  await prisma.post.create({
    data: {
      title,
      body,
      // Language defaults to the author's UI locale — the i18n groundwork.
      locale: user.profile.locale,
      boardId,
      authorId: user.id,
    },
  });

  // Refresh the server-rendered feed so the new post appears without a full
  // reload. Path matches this board's route.
  revalidatePath(`/c/${slug}/boards/${boardId}`);
  return { ok: true };
}
