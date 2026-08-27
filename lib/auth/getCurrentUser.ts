import { createClient } from "@/lib/supabase/server";
import { prisma } from "@/lib/prisma";
export async function getCurrentUser() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) return null;
  const profile = await prisma.user.findUnique({ where: { id: user.id } });
  if (!profile) return null;
  return { id: user.id, email: user.email!, profile };
}
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHENTICATED");
  return user;
}
