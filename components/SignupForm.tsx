// components/SignupForm.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function SignupForm({ next }: { next: string }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);

  async function handleSubmit() {
    setError(null);

    if (!email || !password) {
      setError("Email and password are both required.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setPending(true);
    const supabase = createClient();

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // display_name flows into the DB trigger, which reads
        // raw_user_meta_data->>'display_name' to seed the Prisma User row.
        data: { display_name: displayName.trim() || undefined },
        emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
      },
    });

    setPending(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    // If email confirmation is ON, there's no session yet — the user must
    // click the emailed link. If it's OFF, a session exists immediately and
    // we can go straight in.
    if (data.session) {
      router.push(next);
      router.refresh();
    } else {
      setNeedsConfirm(true);
    }
  }

  if (needsConfirm) {
    return (
      <div className="auth-confirm">
        <div className="auth-confirm-emoji">📬</div>
        <h2>Check your email</h2>
        <p>
          We sent a confirmation link to <strong>{email}</strong>. Click it to
          finish creating your account.
        </p>
      </div>
    );
  }

  return (
    <div className="stack-form">
      <label className="field">
        <span className="field-label">Display name <span className="field-opt">(optional)</span></span>
        <input
          className="lantern-input"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          placeholder="How should people see you?"
          aria-label="Display name"
        />
      </label>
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
          placeholder="At least 8 characters"
          aria-label="Password"
        />
      </label>

      {error && <p className="composer-error" role="alert">{error}</p>}

      <div className="stack-form-actions auth-actions">
        <button className="lantern-btn" onClick={handleSubmit} disabled={pending}>
          {pending ? "Creating…" : "Create account"}
        </button>
      </div>

      <p className="auth-switch">
        Already have an account? <a href="/login">Sign in</a>
      </p>
    </div>
  );
}
