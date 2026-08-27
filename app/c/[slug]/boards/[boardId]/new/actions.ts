// app/c/[slug]/boards/[boardId]/new/actions.ts
"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { requireMembership } from "@/lib/auth/requireMembership";
import { prisma } from "@/lib/prisma";

export type PostPageFormState = { error?: string };

export async function createPostStandaloneAction(
  slug: string,
  boardId: string,
  _prev: PostPageFormState,
  formData: FormData
): Promise<PostPageFormState> {
  const user = await requireUser();

  const title = String(formData.get("title") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();
  // Author explicitly picks the language here; fall back to their profile
  // locale if somehow absent. This is what the inline composer defaulted
  // silently — the standalone form makes it a choice.
  const locale = String(formData.get("locale") ?? "").trim() || user.profile.locale;

  if (!title || !body) return { error: "A post needs both a title and a body." };
  if (title.length > 200) return { error: "Titles need to be 200 characters or fewer." };

  const board = await prisma.board.findUnique({
    where: { id: boardId },
    select: { communityId: true, isPrivate: true },
  });
  if (!board) return { error: "That board no longer exists." };

  try {
    await requireMembership(user.id, board.communityId, board.isPrivate ? "MOD" : "MEMBER");
  } catch {
    return { error: "You don't have permission to post here." };
  }

  await prisma.post.create({
    data: { title, body, locale, boardId, authorId: user.id },
  });

  redirect(`/c/${slug}/boards/${boardId}`);
}
