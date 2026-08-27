// app/signup/page.tsx — SERVER COMPONENT.

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { SignupForm } from "@/components/SignupForm";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const dest = next && next.startsWith("/") ? next : "/explore";

  const user = await getCurrentUser();
  if (user) redirect(dest);

  return (
    <main className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <span className="auth-lantern">🏮</span>
          <span className="auth-wordmark">Lantern</span>
        </div>
        <h1 className="auth-title">Make a home for your people</h1>
        <SignupForm next={dest} />
      </div>
    </main>
  );
}
