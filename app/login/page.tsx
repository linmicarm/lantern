// app/login/page.tsx — SERVER COMPONENT.
// If already signed in, bounce to the destination instead of showing the form.

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { LoginForm } from "@/components/LoginForm";

export default async function LoginPage({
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
        <h1 className="auth-title">Welcome back</h1>
        <LoginForm next={dest} />
      </div>
    </main>
  );
}
