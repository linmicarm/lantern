// lib/auth/access.ts
//
// The read/write access model:
//   READ  — allowed if the community is PUBLIC, or the viewer is a member.
//   WRITE — always requires membership (with a minimum role). Use the existing
//           requireMembership() guard for writes; this file is for reads.
//
// resolveAccess() returns the viewer's relationship to a community so a page
// can render appropriately: full content + composer for members, read-only
// content + a "join to post" prompt for public-community guests, and a hard
// block for guests at a private community.

import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";

export type Access =
  | { kind: "member"; role: Role; communityId: string }
  | { kind: "guest"; communityId: string }; // signed in, not a member, community is public

export class NoAccessError extends Error {
  constructor() {
    super("This community is private.");
    this.name = "NoAccessError";
  }
}

// Resolve what a viewer may do in a community, enforcing the public/private
// read rule. Throws NoAccessError only when a guest hits a PRIVATE community.
export async function resolveAccess(
  userId: string,
  community: { id: string; visibility: "PUBLIC" | "PRIVATE" }
): Promise<Access> {
  const membership = await prisma.membership.findUnique({
    where: { userId_communityId: { userId, communityId: community.id } },
    select: { role: true },
  });

  if (membership) {
    return { kind: "member", role: membership.role, communityId: community.id };
  }

  // Not a member. Public communities are readable by any signed-in user;
  // private ones are not.
  if (community.visibility === "PUBLIC") {
    return { kind: "guest", communityId: community.id };
  }

  throw new NoAccessError();
}

// Convenience: is this access level allowed to see MOD-only (private) boards?
export function canSeePrivateBoards(access: Access): boolean {
  return access.kind === "member" && (access.role === "MOD" || access.role === "OWNER");
}
