// components/LeaveButton.tsx
"use client";

import { useState } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { LeaveState } from "@/lib/communities/leaveCommunity";

function ConfirmLeave() {
  const { pending } = useFormStatus();
  return (
    <button className="site-nav-link" type="submit" disabled={pending}
      style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--danger)" }}>
      {pending ? "Leaving…" : "Yes, leave"}
    </button>
  );
}

export function LeaveButton({
  action,
}: {
  action: (prev: LeaveState, formData: FormData) => Promise<LeaveState>;
}) {
  const [state, formAction] = useActionState<LeaveState, FormData>(action, {});
  const [confirming, setConfirming] = useState(false);

  if (state.error) {
    return (
      <span style={{ marginLeft: "auto", fontFamily: "var(--mono)", fontSize: 12, color: "var(--danger)" }}>
        {state.error}
      </span>
    );
  }

  if (!confirming) {
    return (
      <button className="site-nav-link" onClick={() => setConfirming(true)}
        style={{ marginLeft: "auto", fontFamily: "var(--mono)", fontSize: 12 }}>
        Leave
      </button>
    );
  }

  return (
    <form action={formAction} style={{ marginLeft: "auto", display: "flex", gap: 10, alignItems: "center" }}>
      <span style={{ fontFamily: "var(--mono)", fontSize: 12, color: "var(--ink-mute)" }}>Leave this community?</span>
      <ConfirmLeave />
      <button type="button" className="site-nav-link" onClick={() => setConfirming(false)}
        style={{ fontFamily: "var(--mono)", fontSize: 12 }}>
        Cancel
      </button>
    </form>
  );
}
