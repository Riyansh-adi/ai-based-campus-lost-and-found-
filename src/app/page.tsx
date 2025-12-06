import Link from "next/link";

const highlights = [
  {
    title: "AI-assisted tagging",
    detail: "Summaries, smart tags, and instant category suggestions for every report.",
  },
  {
    title: "Secure student access",
    detail: "University email verification, role-based dashboards, and audit-ready logs.",
  },
  {
    title: "Lost-found matchmaking",
    detail: "Compare descriptions, dates, and locations to surface high-confidence matches.",
  },
];

export default function Home() {
  return (
    <section className="min-h-screen bg-gradient-to-br from-gray-300 via-gray-200 to-gray-400 text-white">
      <div className="absolute inset-0 opacity-40" aria-hidden>
        <div className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-brand blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-blue-400 blur-3xl" />
      </div>
      <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-6 pb-24 pt-28 lg:flex-row lg:items-center lg:gap-16">
        <div className="flex-1 space-y-6">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-xs uppercase tracking-[0.3em] text-slate-200">
            Campus Lost &amp; Found
          </p>
          <h1 className="text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
            Bring lost items home faster with AI-powered matching.
          </h1>
          <p className="text-lg text-slate-200">
            Centralize lost and found workflows, verify student posts, and let AI surface
            confident matches before campus closes for the day.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/auth/sign-up"
              className="rounded-full bg-white px-6 py-3 font-semibold text-slate-900 shadow-lg shadow-blue-500/30"
            >
              Get started
            </Link>
            <Link
              href="/auth/sign-in"
              className="rounded-full border border-white/40 px-6 py-3 font-semibold text-white hover:bg-white/10"
            >
              I already have an account
            </Link>
          </div>
        </div>
        <div className="flex-1 space-y-4 rounded-3xl bg-white/5 p-6 backdrop-blur">
          <h2 className="text-sm uppercase tracking-[0.3em] text-slate-200">
            Why campuses choose us
          </h2>
          <div className="space-y-4">
            {highlights.map((item) => (
              <div key={item.title} className="rounded-2xl bg-white/5 p-4">
                <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                <p className="text-sm text-slate-200">{item.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
