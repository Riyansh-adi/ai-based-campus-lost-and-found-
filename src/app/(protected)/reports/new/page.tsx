import { ReportForm } from "@/components/reports/ReportForm";

export default function NewReportPage() {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Document a lost or found item</p>
        <h1 className="text-3xl font-semibold text-slate-900">Create report</h1>
      </div>
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <ReportForm />
      </div>
    </section>
  );
}
