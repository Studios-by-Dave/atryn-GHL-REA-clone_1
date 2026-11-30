import { LoginForm } from "./login-form";

export const instant = false;

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string }>;
};

function getSafeCallbackUrl(callbackUrl: string | undefined): string {
  if (!callbackUrl?.startsWith("/") || callbackUrl.startsWith("//")) {
    return "/";
  }
  return callbackUrl;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { callbackUrl } = await searchParams;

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

      <section className="relative z-10 w-full max-w-md rounded-2xl border border-cyan-400/30 bg-[#0a1224]/80 p-8 shadow-[0_0_40px_rgba(34,211,238,0.15)] backdrop-blur">
        <div className="flex items-center gap-2">
          <span className="grid size-9 place-items-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-blue-600 to-cyan-400 text-sm font-bold text-white shadow-[0_0_16px_rgba(34,211,238,0.4)]">
            A
          </span>
          <p className="text-sm font-semibold tracking-[0.2em] text-cyan-300">ATRYN</p>
        </div>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-white">
          Sign in to your workspace
        </h1>
        <p className="mt-2 mb-6 text-sm leading-6 text-blue-100/70">
          Enter your email and we’ll send you a secure, one-time sign-in link.
        </p>
        <LoginForm callbackUrl={getSafeCallbackUrl(callbackUrl)} />
      </section>
    </main>
  );
}
