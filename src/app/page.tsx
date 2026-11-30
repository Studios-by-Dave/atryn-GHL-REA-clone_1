import Link from "next/link";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "../../auth";
import { createOrganizationFromForm } from "@/server/actions/tenancy";
import { selectActiveSubAccount } from "@/server/tenant/active-sub-account";
import { listAccessibleSubAccounts } from "@/server/tenant/sub-accounts";

export const instant = false;

const activeSubAccountCookie = "atryn-active-sub-account";

export default async function HomePage() {
  await connection();
  const session = await auth();
  if (!session?.user?.id) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#060b18] px-6">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 50% at 50% 0%, rgba(34,211,238,0.18) 0%, transparent 60%), radial-gradient(40% 40% at 80% 100%, rgba(37,99,235,0.25) 0%, transparent 70%), radial-gradient(40% 40% at 10% 90%, rgba(59,130,246,0.15) 0%, transparent 70%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #22d3ee 1px, transparent 1px), linear-gradient(to bottom, #22d3ee 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div aria-hidden className="pointer-events-none absolute left-[12%] top-[18%] size-2 rounded-full bg-cyan-400 blur-[2px] opacity-70" />
        <div aria-hidden className="pointer-events-none absolute right-[16%] top-[28%] size-1.5 rounded-full bg-blue-400 blur-[2px] opacity-60" />
        <div aria-hidden className="pointer-events-none absolute left-[22%] bottom-[20%] size-2.5 rounded-full bg-cyan-300 blur-[2px] opacity-50" />
        <div aria-hidden className="pointer-events-none absolute right-[10%] bottom-[14%] size-1.5 rounded-full bg-blue-300 blur-[2px] opacity-60" />

        <section className="relative z-10 w-full max-w-2xl rounded-3xl border border-cyan-400/30 bg-[#0a1224]/80 p-8 shadow-[0_0_60px_rgba(34,211,238,0.15)] backdrop-blur sm:p-12">
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-blue-600 to-cyan-400 text-sm font-bold text-white shadow-[0_0_16px_rgba(34,211,238,0.4)]">
              A
            </span>
            <p className="text-sm font-bold tracking-[0.2em] text-cyan-300">ATRYN</p>
          </div>
          <h1 className="mt-5 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Grow your business, all in one place.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-8 text-blue-100/70">
            Capture leads, follow up with customers, and keep your team on the same page.
          </p>
          <Link
            href="/login"
            className="mt-8 inline-flex min-h-11 items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-cyan-400 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_20px_rgba(34,211,238,0.35)] transition hover:from-blue-500 hover:to-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
          >
            Sign in to Atryn
          </Link>
        </section>
      </main>
    );
  }

  const subAccounts = await listAccessibleSubAccounts(session.user.id);
  if (subAccounts.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#f6f7fb] px-6 py-12">
        <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
          <p className="text-sm font-bold tracking-[0.18em] text-indigo-600">ATRYN</p>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-950">
            Set up your workspace
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Create an organization and its first client workspace to get started.
          </p>
          <form action={createOrganizationFromForm} className="mt-8 grid gap-5">
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              Organization name
              <input
                name="organizationName"
                required
                minLength={2}
                maxLength={120}
                className="min-h-11 rounded-xl border border-slate-300 px-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            <label className="grid gap-2 text-sm font-medium text-slate-700">
              First client workspace
              <input
                name="subAccountName"
                required
                minLength={2}
                maxLength={120}
                className="min-h-11 rounded-xl border border-slate-300 px-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </label>
            <button
              type="submit"
              className="min-h-11 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              Create workspace
            </button>
          </form>
        </section>
      </main>
    );
  }

  const cookieStore = await cookies();
  const activeSubAccount = selectActiveSubAccount(
    subAccounts,
    cookieStore.get(activeSubAccountCookie)?.value,
  );
  if (!activeSubAccount) {
    throw new Error("An accessible workspace could not be selected.");
  }
  redirect(`/s/${activeSubAccount.id}/dashboard`);
}
