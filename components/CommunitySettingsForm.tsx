// components/CommunitySettingsForm.tsx
"use client";

import { useState } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { CommunityEditState } from "@/app/c/[slug]/settings/actions";

function SaveButton() {
  const { pending } = useFormStatus();
  return <button className="lantern-btn" type="submit" disabled={pending}>{pending ? "Saving…" : "Save changes"}</button>;
}
function DeleteButton() {
  const { pending } = useFormStatus();
  return <button className="btn-ghost btn-danger" type="submit" disabled={pending}>{pending ? "Deleting…" : "Delete community"}</button>;
}

export function CommunitySettingsForm({
  slug,
  initialName,
  initialDescription,
  editAction,
  deleteAction,
}: {
  slug: string;
  initialName: string;
  initialDescription: string;
  editAction: (prev: CommunityEditState, fd: FormData) => Promise<CommunityEditState>;
  deleteAction: (prev: CommunityEditState, fd: FormData) => Promise<CommunityEditState>;
}) {
  const [editState, editFormAction] = useActionState<CommunityEditState, FormData>(editAction, {});
  const [deleteState, deleteFormAction] = useActionState<CommunityEditState, FormData>(deleteAction, {});
  const [showDelete, setShowDelete] = useState(false);

  return (
    <>
      <form action={editFormAction} className="stack-form">
        <label className="field">
          <span className="field-label">Community name</span>
          <input name="name" className="lantern-input" defaultValue={initialName} maxLength={80} aria-label="Community name" />
        </label>
        <label className="field">
          <span className="field-label">Description <span className="field-opt">(optional)</span></span>
          <textarea name="description" className="lantern-input" defaultValue={initialDescription} rows={3} aria-label="Community description" />
        </label>
        {editState.error && <p className="composer-error">{editState.error}</p>}
        {editState.ok && <p className="upload-ok">✓ Saved.</p>}
        <div className="stack-form-actions"><SaveButton /></div>
      </form>

      <div className="danger-zone">
        <p className="danger-zone-title">Danger zone</p>
        <p className="danger-zone-note">
          Deleting this community removes all its boards, posts, events, and members. This can't be undone.
        </p>
        {!showDelete ? (
          <button className="btn-ghost btn-danger" onClick={() => setShowDelete(true)}>
            Delete this community…
          </button>
        ) : (
          <form action={deleteFormAction} className="stack-form" style={{ marginTop: 4 }}>
            <label className="field">
              <span className="field-label">
                Type <code>{slug}</code> to confirm
              </span>
              <input name="confirm" className="lantern-input" placeholder={slug} aria-label="Confirm slug" autoComplete="off" />
            </label>
            {deleteState.error && <p className="composer-error">{deleteState.error}</p>}
            <div className="stack-form-actions" style={{ gap: 10 }}>
              <button type="button" className="btn-ghost" onClick={() => setShowDelete(false)}>Cancel</button>
              <DeleteButton />
            </div>
          </form>
        )}
      </div>
    </>
  );
}
