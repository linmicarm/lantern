// components/BoardForm.tsx
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { BoardFormState } from "@/app/c/[slug]/boards/new/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button className="lantern-btn" type="submit" disabled={pending}>
      {pending ? "Creating…" : "Create board"}
    </button>
  );
}

export function BoardForm({
  action,
}: {
  action: (prev: BoardFormState, formData: FormData) => Promise<BoardFormState>;
}) {
  const [state, formAction] = useActionState<BoardFormState, FormData>(action, {});

  return (
    <form action={formAction} className="stack-form">
      <label className="field">
        <span className="field-label">Board name</span>
        <input
          name="name"
          className="lantern-input"
          placeholder="e.g. Show & Tell"
          maxLength={60}
          aria-label="Board name"
        />
      </label>

      <label className="field">
        <span className="field-label">Description <span className="field-opt">(optional)</span></span>
        <textarea
          name="description"
          className="lantern-input"
          placeholder="What belongs on this board?"
          rows={2}
          aria-label="Board description"
        />
      </label>

      <label className="checkrow">
        <input type="checkbox" name="isPrivate" className="checkrow-box" />
        <span>
          <span className="checkrow-title">🔒 Moderators only</span>
          <span className="checkrow-note">
            Only mods and owners can see and post here. Good for coordination.
          </span>
        </span>
      </label>

      {state.error && (
        <p className="composer-error" role="alert">
          {state.error}
        </p>
      )}

      <div className="stack-form-actions">
        <SubmitButton />
      </div>
    </form>
  );
}
