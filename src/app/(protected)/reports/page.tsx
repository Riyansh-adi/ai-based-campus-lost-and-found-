import { ReportsExplorer } from "@/components/reports/ReportsExplorer";

export default function ReportsPage() {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Browse every lost & found submission</p>
        <h1 className="text-3xl font-semibold text-slate-900">Reports</h1>
      </div>
      <ReportsExplorer />
    </section>
  );
}
