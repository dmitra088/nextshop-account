"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient, authErrorMessage } from "@dmitra088/nextshop-web-kit/auth/client";

type ProfileFormProps = { name: string; email: string };

/**
 * Name and email. The name is saved from the browser with Better Auth's updateUser (every Better Auth mutation runs
 * client-side, so it carries the Origin auth-service checks), then the page refreshes so the header greets the new name.
 * The email can't be changed here.
 */
export default function ProfileForm({ name, email }: ProfileFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const [error, setError] = useState<string | null>(null);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("name") ?? "").trim();
    if (!value) {
      setError("Enter your name.");
      return;
    }

    setStatus("saving");
    setError(null);
    let failure: { code?: string; message?: string } | null;
    try {
      ({ error: failure } = await authClient.updateUser({ name: value }));
    } catch {
      failure = {}; // Network failure: authErrorMessage falls back to "Something went wrong."
    }
    if (failure) {
      setStatus("idle");
      setError(authErrorMessage(failure));
      return;
    }
    setStatus("saved");
    router.refresh();
  }

  return (
    <>
      {status === "saved" && (
        <p role="status" className="bg-accent-soft text-accent-strong mb-6 max-w-[480px] rounded-md p-3 text-[14px]">
          Profile updated.
        </p>
      )}

      <form onSubmit={save} className="flex max-w-[480px] flex-col gap-4">
        <div>
          <label htmlFor="profile-name" className="field-label">
            Name
          </label>
          <input
            id="profile-name"
            name="name"
            defaultValue={name}
            required
            maxLength={100}
            autoComplete="name"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "profile-error" : undefined}
            className="input min-h-11"
          />
        </div>
        <div>
          <label htmlFor="profile-email" className="field-label">
            Email
          </label>
          <input
            id="profile-email"
            defaultValue={email}
            readOnly
            aria-describedby="profile-email-note"
            className="input bg-canvas text-muted min-h-11"
          />
          <p id="profile-email-note" className="text-subtle mt-1.5 text-[12px]">
            Contact support to change the email on your account.
          </p>
        </div>
        {error && (
          <p
            id="profile-error"
            role="alert"
            className="bg-deal-soft text-deal rounded px-3.5 py-3 text-[13px] leading-normal"
          >
            {error}
          </p>
        )}
        <button type="submit" disabled={status === "saving"} className="btn btn-primary self-start disabled:opacity-70">
          {status === "saving" ? "Saving…" : "Save changes"}
        </button>
      </form>
    </>
  );
}
