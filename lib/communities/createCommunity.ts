// lib/communities/createCommunity.ts
// Creates a community, makes the creator OWNER, and seeds a default board —
// all in one transaction. Both-or-neither: no ownerless or empty community.

import { prisma } from "@/lib/prisma";
import { Prisma } from "@prisma/client";

export class SlugTakenError extends Error {
  constructor(public slug: string) {
    super(`The address "${slug}" is already taken.`);
    this.name = "SlugTakenError";
  }
}

type CreateCommunityInput = {
  name: string;
  slug: string;
  description?: string;
  defaultLocale?: string;
  locales?: string[];
};

export async function createCommunity(userId: string, input: CreateCommunityInput) {
  const defaultLocale = input.defaultLocale ?? "en";
  // The default locale is always part of the supported set.
  const locales = Array.from(new Set([defaultLocale, ...(input.locales ?? [])]));

  try {
    return await prisma.$transaction(async (tx) => {
      const community = await tx.community.create({
        data: {
          name: input.name,
          slug: input.slug,
          description: input.description,
          defaultLocale,
          locales,
        },
      });

      await tx.membership.create({
        data: { userId, communityId: community.id, role: "OWNER" },
      });

      // Seed a default board so the space isn't empty on first visit.
      await tx.board.create({
        data: {
          name: "General",
          description: "Introductions, announcements, and everything else.",
          communityId: community.id,
          position: 0,
        },
      });

      return community;
    });
  } catch (e) {
    // P2002 = unique violation; the only user-controlled unique field is slug.
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
      throw new SlugTakenError(input.slug);
    }
    throw e;
  }
}
