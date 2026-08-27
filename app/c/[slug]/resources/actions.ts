// app/c/[slug]/resources/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { requireMembership } from "@/lib/auth/requireMembership";
import { prisma } from "@/lib/prisma";

export type ResourceFormState = { error?: string; ok?: boolean };

// NOTE ON THE SPLIT:
// The actual FILE UPLOAD happens in the browser (ResourceForm), sending bytes
// straight to Supabase Storage with the user's authenticated client. By the
// time this server action runs, the file already lives in Storage and we're
// handed its path + public URL. This action's job is only to (a) authorize and
// (b) record the Resource row in Postgres. We never stream file bytes through
// the Next.js server — that's slower and hits serverless body-size limits.
export async function createResourceAction(
  slug: string,
  _prev: ResourceFormState,
  formData: FormData
): Promise<ResourceFormState> {
  const user = await requireUser();

  const title = String(formData.get("title") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim() || null;
  const fileUrl = String(formData.get("fileUrl") ?? "").trim();
  const storagePath = String(formData.get("storagePath") ?? "").trim();

  if (!title) return { error: "Give the resource a title." };
  if (!fileUrl || !storagePath) {
    return { error: "Upload a file before saving." };
  }

  // Defense in depth: the storage path must live under this community's folder.
  // The browser sets it, so we re-check the prefix here rather than trusting it.
  const community = await prisma.community.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!community) return { error: "Community not found." };

  if (!storagePath.startsWith(`${community.id}/`)) {
    return { error: "That file doesn't belong to this community." };
  }

  try {
    await requireMembership(user.id, community.id);
  } catch {
    return { error: "Only members can share resources here." };
  }

  await prisma.resource.create({
    data: {
      title,
      description,
      fileUrl,
      communityId: community.id,
      uploaderId: user.id,
    },
  });

  revalidatePath(`/c/${slug}/resources`);
  return { ok: true };
}
