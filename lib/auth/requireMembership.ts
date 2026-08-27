import { prisma } from "@/lib/prisma";
import { Role } from "@prisma/client";
const ROLE_RANK: Record<Role, number> = { MEMBER: 0, MOD: 1, OWNER: 2 };
export class MembershipError extends Error {
  constructor(public code: "NOT_A_MEMBER" | "INSUFFICIENT_ROLE", message: string) {
    super(message);
    this.name = "MembershipError";
  }
}
export async function requireMembership(userId: string, communityId: string, minRole: Role = "MEMBER") {
  const membership = await prisma.membership.findUnique({
    where: { userId_communityId: { userId, communityId } },
    select: { role: true, communityId: true, userId: true },
  });
  if (!membership) throw new MembershipError("NOT_A_MEMBER", "You are not a member of this community.");
  if (ROLE_RANK[membership.role] < ROLE_RANK[minRole])
    throw new MembershipError("INSUFFICIENT_ROLE", `This action requires ${minRole} or higher.`);
  return membership;
}
