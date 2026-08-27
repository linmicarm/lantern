// app/new/actions.ts
"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/getCurrentUser";
import { createCommunity, SlugTakenError } from "@/lib/communities/createCommunity";
import { normalizeSlug, validateSlug } from "@/lib/communities/slug";

export type CommunityFormState = { error?: string };

export async function createCommunityAction(
  _prev: CommunityFormState,
  formData: FormData
): Promise<CommunityFormState> {
  const user = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const slug = normalizeSlug(String(formData.get("slug") ?? ""));
  const description = String(formData.get("description") ?? "").trim() || undefined;

  if (!name) return { error: "Please give your community a name." };
  const slugError = validateSlug(slug);
  if (slugError) return { error: slugError };

  let community;
  try {
    community = await createCommunity(user.id, { name, slug, description });
  } catch (e) {
    if (e instanceof SlugTakenError) return { error: e.message };
    throw e;
  }
  redirect(`/c/${community.slug}`);
}
