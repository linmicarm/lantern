// components/LoginForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function handleSubmit() {
    setError(null);
    if (!email || !password) {
      setError("Enter your email and password.");
      return;
    }

    setPending(true);
    const supabase = createClient();
    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setPending(false);

    if (signInError) {
      // Supabase returns a generic "Invalid login credentials" — keep it as-is
      // rather than revealing whether the email exists.
      setError(signInError.message);
      return;
    }

    router.push(next);
    router.refresh(); // re-run server components now that a session exists
  }

  return (
    <div className="stack-form">
      <label className="field">
        <span className="field-label">Email</span>
        <input
          className="lantern-input"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          aria-label="Email"
        />
      </label>
      <label className="field">
        <span className="field-label">Password</span>
        <input
          className="lantern-input"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Your password"
          aria-label="Password"
        />
      </label>

      {error && <p className="composer-error" role="alert">{error}</p>}

      <div className="stack-form-actions auth-actions">
        <button className="lantern-btn" onClick={handleSubmit} disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </div>

      <p className="auth-switch">
        New here? <a href="/signup">Create an account</a>
      </p>
    </div>
  );
}
