import { ReportsExplorer } from "@/components/reports/ReportsExplorer";

export default function MyReportsPage() {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Only items you posted</p>
        <h1 className="text-3xl font-semibold text-slate-900">My reports</h1>
      </div>
      <ReportsExplorer mineOnly />
    </section>
  );
}
