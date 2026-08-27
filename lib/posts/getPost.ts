// lib/posts/getPost.ts
import { prisma } from "@/lib/prisma";
import { resolveAccess, NoAccessError } from "@/lib/auth/access";

export async function getPost(userId: string, postId: string) {
  const post = await prisma.post.findUnique({
    where: { id: postId },
    select: {
      id: true, title: true, body: true, locale: true, createdAt: true, updatedAt: true,
      author: { select: { id: true, displayName: true } },
      comments: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          body: true,
          createdAt: true,
          author: { select: { id: true, displayName: true } },
        },
      },
      board: {
        select: {
          id: true, name: true, isPrivate: true, communityId: true,
          community: { select: { id: true, slug: true, name: true, visibility: true } },
        },
      },
    },
  });
  if (!post) throw new Error("Post not found");

  // Same read gate as the board: public community's public boards are readable
  // by guests; private boards/communities are not.
  const access = await resolveAccess(userId, post.board.community);
  if (post.board.isPrivate) {
    const ok = access.kind === "member" && (access.role === "MOD" || access.role === "OWNER");
    if (!ok) throw new NoAccessError();
  }

  return {
    post,
    viewerId: userId,
    viewerRole: access.kind === "member" ? access.role : null,
  };
}
