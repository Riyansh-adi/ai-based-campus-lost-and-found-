import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { getDashboardSnapshot } from "@/lib/analytics";

export default async function DashboardPage() {
  const user = await requireUser();
  const snapshot = await getDashboardSnapshot(user);

  const quickStats = [
    { label: "Open reports", value: snapshot.totals.open, accent: "bg-blue-100 text-blue-800" },
    {
      label: "Matched",
      value: snapshot.totals.matched,
      accent: "bg-purple-100 text-purple-800",
    },
    {
      label: "Resolved",
      value: snapshot.totals.resolved,
      accent: "bg-emerald-100 text-emerald-800",
    },
    { label: "Active matches", value: snapshot.activeMatches, accent: "bg-amber-100 text-amber-800" },
  ];

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">Good to see you again</p>
          <h1 className="text-3xl font-semibold text-slate-900">Dashboard</h1>
        </div>
        <Link
          href="/reports/new"
          className="rounded-full bg-brand px-5 py-2 font-semibold text-white shadow-sm"
        >
          Create report
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {quickStats.map((stat) => (
          <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">{stat.label}</p>
            <p className="mt-3 text-3xl font-semibold text-slate-900">{stat.value}</p>
            <span className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${stat.accent}`}>
              {stat.value === 0 ? "Needs attention" : "Up to date"}
            </span>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">Recent activity</h2>
            <Link href="/my-reports" className="text-sm font-semibold text-brand">
              View all
            </Link>
          </div>
          <div className="mt-6 space-y-5">
            {snapshot.recentItems.length === 0 && (
              <p className="text-sm text-slate-500">No reports yet. Create your first one!</p>
            )}
            {snapshot.recentItems.map((item) => (
              <div key={item._id} className="rounded-xl border border-slate-100 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm uppercase tracking-wide text-slate-400">{item.type}</p>
                    <p className="text-lg font-semibold text-slate-900">{item.title}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                    {item.status}
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-500">{item.aiSummary ?? item.description}</p>
                <p className="mt-2 text-xs text-slate-400">
                  Posted on {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "Unknown date"} at {item.location}
                </p>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">Match radar</h2>
          <p className="mt-2 text-sm text-slate-500">
            AI flagged {snapshot.activeMatches} potential matches across campus this week.
            Head to the matches tab to verify and resolve them faster.
          </p>
          <div className="mt-6 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 p-6 text-white">
            <p className="text-sm uppercase tracking-[0.3em] text-white/70">AI summary</p>
            <p className="mt-3 text-2xl font-semibold">
              {snapshot.activeMatches === 0
                ? "No pending matches"
                : "New matches awaiting review"}
            </p>
            <p className="mt-3 text-sm text-white/80">
              Keep reports verified to improve automatic matching confidence.
            </p>
            <Link href="/reports" className="mt-6 inline-flex items-center text-sm font-semibold">
              Go to reports →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
