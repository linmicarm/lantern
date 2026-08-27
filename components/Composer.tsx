// components/Composer.tsx
"use client";

// The ONE client component on this page. It owns input state and pending UI.
// Everything else stays server-rendered. useActionState wires a server action
// to a form and gives us { error, ok } back plus a pending flag — no manual
// fetch, no useState for submission status.

import { useActionState, useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import type { PostFormState } from "@/app/c/[slug]/boards/[boardId]/actions";

function PostButton() {
  // useFormStatus reads the parent form's pending state. Must be a child of
  // the form, hence a separate component.
  const { pending } = useFormStatus();
  return (
    <button className="lantern-btn composer-submit" type="submit" disabled={pending}>
      {pending ? "Posting…" : "Post"}
    </button>
  );
}

export function Composer({
  action,
}: {
  action: (prev: PostFormState, formData: FormData) => Promise<PostFormState>;
}) {
  const [state, formAction] = useActionState<PostFormState, FormData>(action, {});
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the fields after a successful post.
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state.ok]);

  return (
    <form ref={formRef} action={formAction} className="composer">
      <input
        name="title"
        className="lantern-input composer-title"
        placeholder="Give your post a title"
        maxLength={200}
        aria-label="Post title"
      />
      <textarea
        name="body"
        className="lantern-input composer-body"
        placeholder="Share something with the community…"
        rows={3}
        aria-label="Post body"
      />
      {state.error && (
        <p className="composer-error" role="alert">
          {state.error}
        </p>
      )}
      <div className="composer-actions">
        <PostButton />
      </div>
    </form>
  );
}
