// components/PostForm.tsx
"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { PostPageFormState } from "@/app/c/[slug]/boards/[boardId]/new/actions";

const LOCALE_LABEL: Record<string, string> = {
  en: "English",
  ja: "日本語",
  es: "Español",
  fr: "Français",
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button className="lantern-btn" type="submit" disabled={pending}>
      {pending ? "Posting…" : "Post"}
    </button>
  );
}

export function PostForm({
  action,
  locales,
  defaultLocale,
}: {
  action: (prev: PostPageFormState, formData: FormData) => Promise<PostPageFormState>;
  locales: string[];
  defaultLocale: string;
}) {
  const [state, formAction] = useActionState<PostPageFormState, FormData>(action, {});

  // Ensure the author's own locale is offered even if the community list
  // somehow omits it, so nobody's stuck posting in a language they don't use.
  const options = Array.from(new Set([defaultLocale, ...locales]));

  return (
    <form action={formAction} className="stack-form">
      <label className="field">
        <span className="field-label">Title</span>
        <input
          name="title"
          className="lantern-input"
          placeholder="Give your post a title"
          maxLength={200}
          aria-label="Post title"
        />
      </label>

      <label className="field">
        <span className="field-label">Body</span>
        <textarea
          name="body"
          className="lantern-input postform-body"
          placeholder="Share something with the community…"
          rows={8}
          aria-label="Post body"
        />
      </label>

      <label className="field field-inline">
        <span className="field-label">Language</span>
        <select name="locale" defaultValue={defaultLocale} className="lantern-input postform-select">
          {options.map((l) => (
            <option key={l} value={l}>
              {LOCALE_LABEL[l] ?? l.toUpperCase()}
            </option>
          ))}
        </select>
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
