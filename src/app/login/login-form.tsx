"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";

type LoginFormProps = {
  callbackUrl: string;
};

export function LoginForm({ callbackUrl }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSending(true);
    try {
      await signIn("resend", { email, redirectTo: callbackUrl });
    } catch {
      setError("We couldn't send your sign-in link. Please try again.");
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex w-full flex-col gap-4">
      <label htmlFor="email" className="text-sm font-medium text-cyan-100/90">
        Work email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        autoComplete="email"
        required
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        className="rounded-lg border border-cyan-400/30 bg-[#060b18]/60 px-3 py-2 text-sm text-white placeholder:text-blue-200/40 outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20"
      />
      {error ? (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={sending}
        className="rounded-lg bg-gradient-to-r from-blue-600 to-cyan-400 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(34,211,238,0.35)] transition hover:from-blue-500 hover:to-cyan-300 disabled:cursor-wait disabled:opacity-60"
      >
        {sending ? "Sending link…" : "Email me a sign-in link"}
      </button>
      <p className="text-xs leading-5 text-blue-200/50">
        We’ll send a one-time link to your email address.
      </p>
    </form>
  );
}
