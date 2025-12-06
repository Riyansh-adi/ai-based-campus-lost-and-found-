import { AuthForm } from "@/components/auth/AuthForm";

export default function SignInPage() {
  return (
    <section className="flex min-h-screen items-center justify-center bg-gradient-to-b from-slate-100 via-slate-200 to-slate-500 px-4 py-12 text-slate-900">
      <div className="glass-panel w-full max-w-4xl bg-white/90 p-8 backdrop-blur-xl">
        <div className="grid gap-10 lg:grid-cols-2">
          <div className="rounded-3xl bg-gradient-to-br from-white to-slate-100/80 p-8 shadow-inner shadow-white/40 ring-1 ring-white/60">
            <p className="text-xs uppercase tracking-[0.3em] text-slate-500">
              Secure access
            </p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">
              Welcome back to campus lost &amp; found
            </h1>
            <p className="mt-4 text-sm text-slate-600">
              Sign in with your verified university credentials to manage your lost and found
              reports, track AI matches, and collaborate with admins.
            </p>
          </div>
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <AuthForm mode="sign-in" />
          </div>
        </div>
      </div>
    </section>
  );
}
