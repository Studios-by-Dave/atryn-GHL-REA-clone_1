"use client";

import { useActionState } from "react";
import { createWorkflowAction } from "./actions";
import { initialWorkflowState } from "./action-state";

export function WorkflowCreateForm({ subAccountId }: { subAccountId: string }) {
  const [state, action, pending] = useActionState(createWorkflowAction, initialWorkflowState);

  return (
    <form
      action={action}
      className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#0a1224] p-4 sm:flex-row sm:items-center"
    >
      <input type="hidden" name="subAccountId" value={subAccountId} />
      <input
        name="name"
        placeholder="Workflow name"
        required
        aria-label="Workflow name"
        className="min-h-10 w-full rounded-xl border border-white/10 bg-[#060b18] px-3 text-sm text-white placeholder:text-blue-200/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:max-w-sm"
      />
      <input
        name="description"
        placeholder="Description (optional)"
        aria-label="Workflow description"
        className="min-h-10 w-full rounded-xl border border-white/10 bg-[#060b18] px-3 text-sm text-white placeholder:text-blue-200/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:max-w-md"
      />
      <button
        type="submit"
        disabled={pending}
        className="min-h-10 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-400 px-4 text-sm font-semibold text-white shadow-[0_0_16px_rgba(34,211,238,0.3)] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Creating…" : "Create workflow"}
      </button>
      {state?.error ? (
        <span role="alert" className="text-sm text-red-400">
          {state.error}
        </span>
      ) : null}
    </form>
  );
}
