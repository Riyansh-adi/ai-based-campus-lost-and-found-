import { requireUser } from "@/lib/auth";
import { MatchesBoard } from "@/components/matches/MatchesBoard";

export default async function MatchesPage() {
  const user = await requireUser();
  return (
    <section className="space-y-6">
      <div>
        <p className="text-sm text-slate-500">Suggested AI pairings</p>
        <h1 className="text-3xl font-semibold text-slate-900">Matches</h1>
      </div>
      <MatchesBoard isAdmin={user.role === "admin"} />
    </section>
  );
}
