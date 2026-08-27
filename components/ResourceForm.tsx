// components/ResourceForm.tsx
"use client";

import { useState } from "react";
import { useActionState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { ResourceFormState } from "@/app/c/[slug]/resources/actions";

const BUCKET = "resources";
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB cap, matched by a Storage policy

export function ResourceForm({
  action,
  communityId,
}: {
  action: (prev: ResourceFormState, formData: FormData) => Promise<ResourceFormState>;
  communityId: string;
}) {
  const [state, formAction] = useActionState<ResourceFormState, FormData>(action, {});
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  // After a successful upload we stash the resulting URL + path in hidden
  // fields so the server action receives them with the rest of the form.
  const [uploaded, setUploaded] = useState<{ url: string; path: string } | null>(null);

  async function handleUpload() {
    setUploadError(null);
    if (!file) {
      setUploadError("Choose a file first.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("Files must be 10 MB or smaller.");
      return;
    }

    setUploading(true);
    const supabase = createClient();

    // Path is namespaced under the community id — this is what the Storage
    // policy AND the server action both check, so a member can't write into
    // another community's folder.
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${communityId}/${Date.now()}-${safeName}`;

    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

    if (error) {
      setUploading(false);
      setUploadError(error.message);
      return;
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    setUploaded({ url: data.publicUrl, path });
    setUploading(false);
  }

  return (
    <form action={formAction} className="stack-form">
      <label className="field">
        <span className="field-label">Title</span>
        <input name="title" className="lantern-input" placeholder="e.g. Beginner's urushi guide (PDF)" maxLength={120} aria-label="Resource title" />
      </label>
      <label className="field">
        <span className="field-label">Description <span className="field-opt">(optional)</span></span>
        <textarea name="description" className="lantern-input" placeholder="What is it, and who's it for?" rows={2} aria-label="Resource description" />
      </label>

      <div className="field">
        <span className="field-label">File</span>
        <div className="upload-row">
          <input
            type="file"
            className="upload-input"
            onChange={(e) => { setFile(e.target.files?.[0] ?? null); setUploaded(null); }}
            aria-label="Choose file"
          />
          <button type="button" className="lantern-btn upload-btn" onClick={handleUpload} disabled={uploading || !file}>
            {uploading ? "Uploading…" : uploaded ? "Re-upload" : "Upload"}
          </button>
        </div>
        {uploadError && <p className="composer-error" role="alert">{uploadError}</p>}
        {uploaded && <p className="upload-ok">✓ File uploaded — ready to save.</p>}
      </div>

      {/* Hidden fields carry the Storage result into the server action. */}
      <input type="hidden" name="fileUrl" value={uploaded?.url ?? ""} />
      <input type="hidden" name="storagePath" value={uploaded?.path ?? ""} />

      {state.error && <p className="composer-error" role="alert">{state.error}</p>}
      {state.ok && <p className="upload-ok">✓ Resource shared.</p>}

      <div className="stack-form-actions">
        <button className="lantern-btn" type="submit" disabled={!uploaded}>
          Share resource
        </button>
      </div>
    </form>
  );
}
