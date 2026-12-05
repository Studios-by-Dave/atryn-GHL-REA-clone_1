import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bolt, Play, Plus, Zap } from "lucide-react";
import { z } from "zod";
import { requirePermission } from "@/server/rbac/guards";
import { hasPermission } from "@/server/rbac/permissions";
import { requireTenantContext } from "@/server/tenant/context";
import { findWorkflow, listWorkflowRuns } from "@/server/services/workflows";
import {
  addActionAction,
  addTriggerAction,
  createVersionAction,
  publishVersionAction,
} from "@/features/workflows/actions";

export const instant = false;

const triggerTypes = [
  "FORM_SUBMITTED",
  "CONTACT_CREATED",
  "TAG_ADDED",
  "APPOINTMENT_BOOKED",
  "APPOINTMENT_STATUS_CHANGED",
  "OPPORTUNITY_STAGE_CHANGED",
  "INBOUND_SMS",
  "INBOUND_EMAIL",
] as const;

const actionTypes = [
  "WAIT",
  "CONDITION",
  "SEND_EMAIL",
  "SEND_SMS",
  "ADD_TAG",
  "REMOVE_TAG",
  "UPDATE_CONTACT_FIELD",
  "CREATE_TASK",
  "MOVE_OPPORTUNITY",
  "NOTIFY_USER",
  "WEBHOOK",
] as const;

type PageProps = {
  params: Promise<{ subAccountId: string; workflowId: string }>;
};

function formatLabel(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

const runStatusStyles: Record<string, string> = {
  COMPLETED: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  RUNNING: "border-cyan-400/30 bg-cyan-400/10 text-cyan-300",
  PENDING: "border-white/10 bg-white/5 text-blue-100/70",
  WAITING: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  FAILED: "border-red-400/30 bg-red-400/10 text-red-300",
  CANCELLED: "border-white/10 bg-white/5 text-blue-200/40",
};

export default async function WorkflowDetailPage({ params }: PageProps) {
  const { subAccountId, workflowId } = await params;
  if (!z.string().uuid().safeParse(subAccountId).success) notFound();
  if (!z.string().uuid().safeParse(workflowId).success) notFound();
  const context = await requireTenantContext(subAccountId);
  requirePermission(context, "workflows.read");

  const workflow = await findWorkflow(context, workflowId);
  if (!workflow) notFound();
  const runs = (await listWorkflowRuns(context, workflowId)) ?? [];
  const canManage = hasPermission(context.role, "workflows.manage");

  return (
    <div className="space-y-6">
      <Link
        href={`/s/${subAccountId}/workflows`}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-200/60 transition hover:text-white"
      >
        <ArrowLeft size={15} aria-hidden="true" />
        Back to workflows
      </Link>

      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-300">Automation</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">{workflow.name}</h1>
          {workflow.description ? (
            <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100/60">{workflow.description}</p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-300">
            {workflow.status}
          </span>
          {canManage ? (
            <form action={createVersionAction}>
              <input type="hidden" name="subAccountId" value={subAccountId} />
              <input type="hidden" name="workflowId" value={workflowId} />
              <button
                type="submit"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 text-sm font-semibold text-blue-100 transition hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                <Plus size={15} aria-hidden="true" />
                New version
              </button>
            </form>
          ) : null}
        </div>
      </header>

      {workflow.versions.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0a1224] px-6 py-12 text-center text-sm text-blue-200/50">
          No versions yet. Create a version, add a trigger and actions, then publish it.
        </div>
      ) : (
        <section aria-label="Versions" className="space-y-4">
          {workflow.versions.map((version) => (
            <article
              key={version.id}
              className="rounded-2xl border border-white/10 bg-[#0a1224] p-5 shadow-[0_0_30px_-15px_rgba(34,211,238,0.4)]"
            >
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-semibold text-white">Version {version.version}</h2>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                    version.status === "PUBLISHED"
                      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                      : "border-white/10 bg-white/5 text-blue-100/70"
                  }`}
                >
                  {version.status}
                </span>
                {workflow.currentVersionId === version.id ? (
                  <span className="text-xs font-medium text-cyan-300">Live version</span>
                ) : null}
                <span className="flex-1" />
                {canManage && version.status !== "PUBLISHED" ? (
                  <form action={publishVersionAction}>
                    <input type="hidden" name="subAccountId" value={subAccountId} />
                    <input type="hidden" name="workflowId" value={workflowId} />
                    <input type="hidden" name="versionId" value={version.id} />
                    <button
                      type="submit"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-400 px-3 text-sm font-semibold text-white transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
                    >
                      <Play size={14} aria-hidden="true" />
                      Publish
                    </button>
                  </form>
                ) : null}
              </div>

              <div className="mt-4 grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl border border-white/10 bg-[#060b18] p-4">
                  <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-cyan-300/70">
                    <Zap size={14} aria-hidden="true" />
                    Triggers
                  </h3>
                  {version.triggers.length === 0 ? (
                    <p className="mt-2 text-xs text-blue-200/40">No triggers yet.</p>
                  ) : (
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {version.triggers.map((trigger) => (
                        <li
                          key={trigger.id}
                          className="rounded-lg border border-cyan-400/20 bg-cyan-400/10 px-2.5 py-1 text-xs font-medium text-cyan-200"
                        >
                          {formatLabel(trigger.type)}
                        </li>
                      ))}
                    </ul>
                  )}
                  {canManage ? (
                    <form action={addTriggerAction} className="mt-3 flex gap-2">
                      <input type="hidden" name="subAccountId" value={subAccountId} />
                      <input type="hidden" name="versionId" value={version.id} />
                      <select
                        name="type"
                        required
                        aria-label="Trigger type"
                        defaultValue=""
                        className="min-h-9 min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0a1224] px-2 text-xs text-white"
                      >
                        <option value="" disabled>
                          Add trigger…
                        </option>
                        {triggerTypes.map((type) => (
                          <option key={type} value={type}>
                            {formatLabel(type)}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="min-h-9 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-semibold text-blue-100 hover:bg-white/10"
                      >
                        Add
                      </button>
                    </form>
                  ) : null}
                </div>

                <div className="rounded-xl border border-white/10 bg-[#060b18] p-4">
                  <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-cyan-300/70">
                    <Bolt size={14} aria-hidden="true" />
                    Actions
                  </h3>
                  {version.actions.length === 0 ? (
                    <p className="mt-2 text-xs text-blue-200/40">No actions yet.</p>
                  ) : (
                    <ol className="mt-2 space-y-1.5">
                      {version.actions.map((action) => (
                        <li key={action.id} className="flex items-center gap-2 text-xs text-blue-100/80">
                          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/5 text-[10px] font-semibold text-cyan-300">
                            {action.position}
                          </span>
                          {formatLabel(action.type)}
                        </li>
                      ))}
                    </ol>
                  )}
                  {canManage ? (
                    <form action={addActionAction} className="mt-3 flex gap-2">
                      <input type="hidden" name="subAccountId" value={subAccountId} />
                      <input type="hidden" name="versionId" value={version.id} />
                      <select
                        name="type"
                        required
                        aria-label="Action type"
                        defaultValue=""
                        className="min-h-9 min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0a1224] px-2 text-xs text-white"
                      >
                        <option value="" disabled>
                          Add action…
                        </option>
                        {actionTypes.map((type) => (
                          <option key={type} value={type}>
                            {formatLabel(type)}
                          </option>
                        ))}
                      </select>
                      <button
                        type="submit"
                        className="min-h-9 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-semibold text-blue-100 hover:bg-white/10"
                      >
                        Add
                      </button>
                    </form>
                  ) : null}
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      <section aria-label="Runs">
        <h2 className="text-xl font-semibold text-white">Runs</h2>
        <div className="mt-3 overflow-hidden rounded-2xl border border-white/10 bg-[#0a1224]">
          {runs.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-blue-200/50">No runs yet.</p>
          ) : (
            <ul className="divide-y divide-white/10">
              {runs.map((run) => {
                const statusClass = runStatusStyles[run.status] ?? runStatusStyles.PENDING;
                return (
                  <li key={run.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${statusClass}`}
                      >
                        {run.status}
                      </span>
                      {run.isTestRun ? (
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-blue-300">
                          Test run
                        </span>
                      ) : null}
                      <span className="flex-1" />
                      <span className="text-xs text-blue-200/50">
                        {new Date(run.startedAt).toLocaleString()}
                      </span>
                    </div>
                    {run.error ? (
                      <p className="mt-2 rounded-lg border border-red-400/20 bg-red-400/10 px-3 py-2 text-sm text-red-300">
                        {run.error}
                      </p>
                    ) : null}
                    {run.steps.length > 0 ? (
                      <ul className="mt-3 space-y-1">
                        {run.steps.map((step) => (
                          <li key={step.id} className="flex flex-wrap items-center gap-2 text-xs text-blue-100/70">
                            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/5 text-[10px] font-semibold text-cyan-300">
                              {step.position}
                            </span>
                            <span>{step.actionType ? formatLabel(step.actionType) : "Trigger"}</span>
                            <span className="text-blue-200/40">— {step.status}</span>
                            {step.durationMs != null ? (
                              <span className="text-blue-200/40">({step.durationMs}ms)</span>
                            ) : null}
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
