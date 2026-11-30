import { ArrowUpRight, ContactRound, UsersRound, Workflow } from "lucide-react";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requirePermission } from "@/server/rbac/guards";
import { requireTenantContext } from "@/server/tenant/context";
import { prisma } from "@/server/db/client";

export const instant = false;

type DashboardPageProps = {
  params: Promise<{ subAccountId: string }>;
};

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { subAccountId } = await params;
  if (!z.string().uuid().safeParse(subAccountId).success) {
    notFound();
  }
  const context = await requireTenantContext(subAccountId);
  requirePermission(context, "contacts.read");
  requirePermission(context, "opportunities.read");

  const opportunityWhere = {
    subAccountId,
    status: "OPEN" as const,
    ...(context.role === "CLIENT_USER" ? { assignedUserId: context.userId } : {}),
  };
  const [contactCount, opportunityCount] = await Promise.all([
    prisma.contact.count({ where: { subAccountId, status: "ACTIVE" } }),
    prisma.opportunity.count({ where: opportunityWhere }),
  ]);

  const cards = [
    {
      label: "Active contacts",
      value: contactCount,
      caption: contactCount === 0 ? "Your contact list is ready to build." : "Across this workspace",
      icon: ContactRound,
      tint: "bg-cyan-400/15 text-cyan-300",
    },
    {
      label: "Open opportunities",
      value: opportunityCount,
      caption:
        context.role === "CLIENT_USER"
          ? "Assigned to you"
          : "Currently in progress",
      icon: Workflow,
      tint: "bg-blue-500/20 text-blue-300",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-cyan-300">Workspace overview</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">
            Good to see you
          </h1>
          <p className="mt-2 text-sm leading-6 text-blue-100/60">
            Here’s a snapshot of what’s happening in this workspace.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 text-xs font-semibold text-cyan-300">
          <span className="size-1.5 rounded-full bg-cyan-400" />
          Workspace active
        </span>
      </section>

      <section aria-label="Workspace metrics" className="grid gap-4 sm:grid-cols-2">
        {cards.map(({ label, value, caption, icon: Icon, tint }) => (
          <article
            key={label}
            className="rounded-2xl border border-white/10 bg-[#0a1224] p-5 shadow-[0_0_30px_-15px_rgba(34,211,238,0.4)] sm:p-6"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm font-medium text-blue-100/70">{label}</p>
                <p className="mt-3 text-3xl font-semibold tracking-tight text-white">{value}</p>
              </div>
              <span className={`grid size-10 place-items-center rounded-xl ${tint}`}>
                <Icon size={19} aria-hidden="true" />
              </span>
            </div>
            <p className="mt-4 text-xs text-blue-200/50">{caption}</p>
          </article>
        ))}
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.4fr_1fr]">
        <article className="rounded-2xl border border-white/10 bg-[#0a1224] p-6 shadow-[0_0_30px_-15px_rgba(34,211,238,0.4)]">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-white">Get started</h2>
              <p className="mt-1 text-sm text-blue-200/50">Your workspace foundation is ready.</p>
            </div>
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-cyan-300">
              Next steps
            </span>
          </div>
          <div className="mt-6 divide-y divide-white/10">
            {[
              ["Invite your team", "Bring your teammates into this workspace."],
              ["Add your contacts", "Keep your customer details in one place."],
              ["Set up your pipeline", "Track opportunities from first touch to close."],
            ].map(([title, description], index) => (
              <div key={title} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-cyan-400/15 text-xs font-semibold text-cyan-300">
                  {index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-medium text-white">{title}</h3>
                  <p className="mt-1 text-xs leading-5 text-blue-200/50">{description}</p>
                </div>
                <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 text-white/20" />
              </div>
            ))}
          </div>
        </article>

        <article className="flex min-h-60 flex-col rounded-2xl border border-white/10 bg-[#0a1224] p-6 shadow-[0_0_30px_-15px_rgba(34,211,238,0.4)]">
          <h2 className="font-semibold text-white">Recent activity</h2>
          <p className="mt-1 text-sm text-blue-200/50">Updates from this workspace will appear here.</p>
          <div className="flex flex-1 flex-col items-center justify-center py-8 text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-white/5 text-cyan-300/70">
              <UsersRound size={21} aria-hidden="true" />
            </span>
            <p className="mt-3 text-sm font-medium text-blue-100">Nothing new just yet</p>
            <p className="mt-1 max-w-xs text-xs leading-5 text-blue-200/50">
              New contacts and opportunity updates will show up here.
            </p>
          </div>
        </article>
      </section>

      {/* Dark feature showcase (design slice 1) */}
      <section className="rounded-[22px] border border-cyan-400/40 shadow-[0_0_40px_-10px_rgba(34,211,238,0.35)] overflow-hidden">
        <div className="bg-gradient-to-r from-[#0b1f3a] to-[#123a6b] px-8 py-6 flex items-center gap-4 border-b border-cyan-400/20">
          <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="w-6 h-6 text-white"
            >
              <path d="M4 17l6-6 4 4 6-8" />
              <path d="M16 7h4v4" />
            </svg>
          </div>
          <span className="text-[32px] font-extrabold tracking-tight text-white">Atryn</span>
        </div>
        <div className="bg-[#0b1f3a] px-8 py-10 text-center text-cyan-200/60">
          (feature rows coming next)
        </div>
      </section>
    </div>
  );
}
