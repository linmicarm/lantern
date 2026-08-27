// app/c/[slug]/boards/new/actions.ts
"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { requireMembership } from "@/lib/auth/requireMembership";
import { prisma } from "@/lib/prisma";

export type BoardFormState = { error?: string };

export async function createBoardAction(
  slug: string,
  _prev: BoardFormState,
  formData: FormData
): Promise<BoardFormState> {
  const user = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const isPrivate = formData.get("isPrivate") === "on";

  if (!name) return { error: "Give the board a name." };
  if (name.length > 60) return { error: "Board names need to be 60 characters or fewer." };

  // Resolve slug → community, then require MOD or higher to create a board.
  const community = await prisma.community.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!community) return { error: "Community not found." };

  try {
    await requireMembership(user.id, community.id, "MOD");
  } catch {
    return { error: "Only moderators can create boards." };
  }

  // New board goes to the end: find the current max position and add one.
  // aggregate avoids pulling every board just to read a number.
  const last = await prisma.board.aggregate({
    where: { communityId: community.id },
    _max: { position: true },
  });
  const position = (last._max.position ?? -1) + 1;

  const board = await prisma.board.create({
    data: {
      name,
      description,
      isPrivate,
      position,
      communityId: community.id,
    },
    select: { id: true },
  });

  // redirect() throws internally, so it must sit OUTSIDE any try/catch that
  // would swallow it. Straight to the freshly created board.
  redirect(`/c/${slug}/boards/${board.id}`);
}
