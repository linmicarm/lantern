import { prisma } from "@/lib/prisma";
import { resolveAccess, NoAccessError } from "@/lib/auth/access";

export async function getBoardWithPosts(userId: string, boardId: string) {
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    select: {
      id: true,
      name: true,
      description: true,
      isPrivate: true,
      communityId: true,
      community: { select: { id: true, visibility: true, slug: true } },
    },
  });
  if (!board) throw new Error("Board not found");

  // Read gate. A guest may read a PUBLIC community's public boards, but never
  // its private (MOD-only) boards, and never anything in a private community.
  const access = await resolveAccess(userId, board.community);

  if (board.isPrivate) {
    const allowed =
      access.kind === "member" && (access.role === "MOD" || access.role === "OWNER");
    if (!allowed) throw new NoAccessError();
  }

  const posts = await prisma.post.findMany({
    where: { boardId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      title: true,
      body: true,
      locale: true,
      createdAt: true,
      author: { select: { id: true, displayName: true, avatarUrl: true } },
      _count: { select: { comments: true } },
    },
  });

  return {
    board,
    posts,
    access,
    viewerRole: access.kind === "member" ? access.role : null,
    canPost: access.kind === "member",
    viewerId: userId,
  };
}
