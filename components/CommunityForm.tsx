// components/CommunityForm.tsx
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { CommunityFormState } from "@/app/new/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button className="lantern-btn" type="submit" disabled={pending}>
      {pending ? "Creating…" : "Create community"}
    </button>
  );
}

export function CommunityForm({
  action,
}: {
  action: (prev: CommunityFormState, formData: FormData) => Promise<CommunityFormState>;
}) {
  const [state, formAction] = useActionState<CommunityFormState, FormData>(action, {});
  return (
    <form action={formAction} className="stack-form">
      <label className="field">
        <span className="field-label">Community name</span>
        <input name="name" className="lantern-input" placeholder="e.g. Kintsugi Club" maxLength={80} aria-label="Community name" />
      </label>
      <label className="field">
        <span className="field-label">Address <span className="field-opt">(lantern.app/c/…)</span></span>
        <input name="slug" className="lantern-input" placeholder="kintsugi-club" maxLength={40} aria-label="Community address" />
      </label>
      <label className="field">
        <span className="field-label">Description <span className="field-opt">(optional)</span></span>
        <textarea name="description" className="lantern-input" placeholder="What's this community for?" rows={3} aria-label="Community description" />
      </label>
      {state.error && <p className="composer-error" role="alert">{state.error}</p>}
      <div className="stack-form-actions"><SubmitButton /></div>
    </form>
  );
}
