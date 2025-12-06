import { AuthForm } from "@/components/auth/AuthForm";

export default function SignUpPage() {
  return (
    <section className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-100 via-slate-200 to-slate-500 text-slate-900 px-4 py-12">
      <div className="glass-panel w-full max-w-4xl bg-white p-10 backdrop-blur-xl">

        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-3xl bg-gradient-to-br from-white to-slate-100/80 p-8 shadow-inner shadow-white/40 ring-1 ring-white/60">
            <p className="text-xs uppercase tracking-[0.3em] text-brand">Create account</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">
              Join your campus lost &amp; found network
            </h1>
            <p className="mt-4 text-sm text-slate-600">
              Use your university-issued email to unlock the AI-assisted lost &amp; found portal,
              submit reports in seconds, and receive instant match notifications.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <AuthForm mode="sign-up" />
          </div>
        </div>
      </div>
    </section>
  );
}
