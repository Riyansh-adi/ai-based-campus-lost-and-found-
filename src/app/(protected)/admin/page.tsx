import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Item } from "@/models/Item";

export default async function AdminPage() {
  await requireAdmin();
  await connectDB();

  const pending = await Item.find({ verified: false }).sort({ createdAt: -1 }).limit(20).lean();

  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Moderate the campus board</p>
        <h1 className="text-3xl font-semibold text-slate-900">Admin console</h1>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-6 py-4">
          <p className="font-semibold text-slate-900">Reports pending verification</p>
        </div>
        <div className="divide-y divide-slate-100">
          {pending.length === 0 && (
            <p className="px-6 py-4 text-sm text-slate-500">All caught up 🎉</p>
          )}
          {pending.map((item) => (
            <Link
              key={item._id.toString()}
              href={`/reports/${encodeURIComponent(item._id.toString())}`}
              className="flex items-center justify-between px-6 py-4 hover:bg-slate-50"
            >
              <div>
                <p className="text-base font-semibold text-slate-900">{item.title}</p>
                <p className="text-sm text-slate-500">{item.category}</p>
              </div>
              <span className="text-xs uppercase tracking-wide text-slate-400">
                {new Date(item.createdAt!).toLocaleDateString()}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
