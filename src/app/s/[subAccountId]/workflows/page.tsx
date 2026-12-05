import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { Workflow } from "lucide-react";
import { requirePermission } from "@/server/rbac/guards";
import { hasPermission } from "@/server/rbac/permissions";
import { requireTenantContext } from "@/server/tenant/context";
import { getWorkflowsList } from "@/features/workflows/queries";
import { WorkflowCreateForm } from "@/features/workflows/workflow-create-form";

export const instant = false;

type PageProps = {
  params: Promise<{ subAccountId: string }>;
};

const statusStyles: Record<string, string> = {
  ACTIVE: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  DRAFT: "border-white/10 bg-white/5 text-blue-100/70",
  PAUSED: "border-amber-400/30 bg-amber-400/10 text-amber-300",
  ARCHIVED: "border-white/10 bg-white/5 text-blue-200/40",
};

export default async function WorkflowsPage({ params }: PageProps) {
  const { subAccountId } = await params;
  if (!z.string().uuid().safeParse(subAccountId).success) notFound();
  const context = await requireTenantContext(subAccountId);
  requirePermission(context, "workflows.read");

  const workflows = (await getWorkflowsList(subAccountId)) ?? [];
  const canManage = hasPermission(context.role, "workflows.manage");

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-300">Automation</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Workflows</h1>
          <p className="mt-2 text-sm leading-6 text-blue-100/60">
            Automate follow-ups, tasks, and messages when something happens in this workspace.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-300">
          {workflows.length} workflow{workflows.length === 1 ? "" : "s"}
        </span>
      </header>

      {canManage ? <WorkflowCreateForm subAccountId={subAccountId} /> : null}

      {workflows.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-[#0a1224] px-6 py-14 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-white/5 text-cyan-300/70">
            <Workflow size={22} aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm font-medium text-white">No workflows yet</p>
          <p className="mx-auto mt-1 max-w-sm text-xs leading-5 text-blue-200/50">
            {canManage
              ? "Create your first workflow above, then add a trigger and actions to it."
              : "Once an admin creates a workflow it will show up here."}
          </p>
        </div>
      ) : (
        <ul className="divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#0a1224]">
          {workflows.map((workflow) => {
            const statusClass = statusStyles[workflow.status] ?? statusStyles.DRAFT;
            return (
              <li key={workflow.id}>
                <Link
                  href={`/s/${subAccountId}/workflows/${workflow.id}`}
                  className="flex flex-wrap items-center gap-3 px-5 py-4 transition hover:bg-white/5"
                >
                  <span className="grid size-9 place-items-center rounded-xl bg-cyan-400/15 text-cyan-300">
                    <Workflow size={17} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-white">{workflow.name}</span>
                    {workflow.description ? (
                      <span className="mt-0.5 block truncate text-xs text-blue-200/50">
                        {workflow.description}
                      </span>
                    ) : null}
                  </span>
                  <span className="flex-1" />
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${statusClass}`}
                  >
                    {workflow.status}
                  </span>
                  <span className="text-xs text-blue-200/50">
                    {workflow.currentVersion ? `v${workflow.currentVersion.version} published` : "Not published"}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
