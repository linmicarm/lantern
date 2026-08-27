"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function SignOutButton() {
  const router = useRouter();
  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh(); // clear server-rendered session state
  }
  return (
    <button className="site-nav-link site-signout" onClick={signOut}>
      Sign out
    </button>
  );
}
