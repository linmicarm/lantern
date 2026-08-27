// components/JoinBanner.tsx
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { JoinState } from "@/lib/communities/joinCommunity";

function JoinButton() {
  const { pending } = useFormStatus();
  return (
    <button className="lantern-btn join-banner-btn" type="submit" disabled={pending}>
      {pending ? "Joining…" : "Join"}
    </button>
  );
}

export function JoinBanner({
  action,
}: {
  slug: string;
  action: (prev: JoinState, formData: FormData) => Promise<JoinState>;
}) {
  const [state, formAction] = useActionState<JoinState, FormData>(action, {});

  return (
    <form action={formAction} className="join-banner">
      <span className="join-banner-text">
        You're browsing as a guest. Join to post and take part.
      </span>
      {state.error ? (
        <span className="join-banner-error">{state.error}</span>
      ) : (
        <JoinButton />
      )}
    </form>
  );
}
