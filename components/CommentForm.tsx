// components/CommentForm.tsx
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { CommentFormState } from "@/app/c/[slug]/boards/[boardId]/posts/[postId]/commentActions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button className="lantern-btn" type="submit" disabled={pending}>
      {pending ? "Posting…" : "Comment"}
    </button>
  );
}

export function CommentForm({
  action,
}: {
  action: (prev: CommentFormState, fd: FormData) => Promise<CommentFormState>;
}) {
  const [state, formAction] = useActionState<CommentFormState, FormData>(action, {});

  return (
    <form action={formAction} className="comment-form">
      <textarea
        name="body"
        className="lantern-input comment-input"
        placeholder="Add a comment…"
        rows={2}
        aria-label="Add a comment"
      />
      {state.error && <p className="composer-error">{state.error}</p>}
      <div className="comment-form-actions">
        <SubmitButton />
      </div>
    </form>
  );
}
