// components/PostActions.tsx
"use client";

// Edit/delete controls for a single post. Rendered only when the viewer may
// act (own post, or mod for delete). Edit expands an inline form; delete
// confirms then calls the server action.

import { useState } from "react";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import {
  editPostAction,
  deletePostAction,
  type PostEditState,
} from "@/app/c/[slug]/boards/[boardId]/postActions";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button className="lantern-btn" type="submit" disabled={pending}>
      {pending ? "Saving…" : "Save"}
    </button>
  );
}

export function PostActions({
  slug,
  boardId,
  postId,
  initialTitle,
  initialBody,
  canEdit,
  canDelete,
}: {
  slug: string;
  boardId: string;
  postId: string;
  initialTitle: string;
  initialBody: string;
  canEdit: boolean;
  canDelete: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const editBound = editPostAction.bind(null, slug, boardId, postId);
  const [editState, editFormAction] = useActionState<PostEditState, FormData>(
    async (prev, fd) => {
      const res = await editBound(prev, fd);
      if (res.ok) setEditing(false);
      return res;
    },
    {}
  );

  async function confirmDelete() {
    await deletePostAction(slug, boardId, postId);
    // Server revalidates the path; the post will disappear on refresh.
  }

  if (editing) {
    return (
      <form action={editFormAction} className="composer" style={{ marginTop: 10 }}>
        <input
          name="title"
          className="lantern-input composer-title"
          defaultValue={initialTitle}
          maxLength={200}
          aria-label="Edit title"
        />
        <textarea
          name="body"
          className="lantern-input composer-body"
          defaultValue={initialBody}
          rows={3}
          aria-label="Edit body"
        />
        {editState.error && <p className="composer-error">{editState.error}</p>}
        <div className="composer-actions" style={{ gap: 10 }}>
          <button type="button" className="btn-ghost" onClick={() => setEditing(false)}>
            Cancel
          </button>
          <SaveButton />
        </div>
      </form>
    );
  }

  return (
    <div className="post-actions">
      {canEdit && (
        <button className="post-action" onClick={() => setEditing(true)}>
          Edit
        </button>
      )}
      {canDelete &&
        (deleting ? (
          <>
            <span className="post-action">Delete this post?</span>
            <button className="post-action del" onClick={confirmDelete}>
              Yes, delete
            </button>
            <button className="post-action" onClick={() => setDeleting(false)}>
              Cancel
            </button>
          </>
        ) : (
          <button className="post-action del" onClick={() => setDeleting(true)}>
            Delete
          </button>
        ))}
    </div>
  );
}
