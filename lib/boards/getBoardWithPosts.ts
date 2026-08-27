import { prisma } from "@/lib/prisma";
import { requireMembership } from "@/lib/auth/requireMembership";
export async function getBoardWithPosts(userId: string, boardId: string) {
  const board = await prisma.board.findUnique({
    where: { id: boardId },
    select: { id: true, name: true, description: true, isPrivate: true, communityId: true },
  });
  if (!board) throw new Error("Board not found");
  const membership = await requireMembership(userId, board.communityId, board.isPrivate ? "MOD" : "MEMBER");
  const posts = await prisma.post.findMany({
    where: { boardId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true, title: true, body: true, locale: true, createdAt: true,
      author: { select: { id: true, displayName: true, avatarUrl: true } },
    },
  });
  return { board, posts, viewerRole: membership.role };
}
