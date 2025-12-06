"use client";

import useSWR from "swr";

type MatchPayload = {
  _id: string;
  confidence: number;
  status: "pending" | "notified" | "resolved";
  lostItem?: MatchItem | null;
  foundItem?: MatchItem | null;
};

type MatchItem = {
  _id: string;
  title: string;
  description: string;
  aiSummary?: string;
  date: string;
  location: string;
};

const fetcher = async (url: string): Promise<{ matches: MatchPayload[] }> => {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Failed to load matches");
  return res.json();
};

export function MatchesBoard({ isAdmin }: { isAdmin: boolean }) {
  const { data, error, isLoading, mutate } = useSWR<{ matches: MatchPayload[] }>("/api/matches", fetcher, {
    refreshInterval: 15000,
  });

  const handleResolve = async (matchId: string) => {
    const response = await fetch(`/api/matches/${matchId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "resolved" }),
    });
    if (response.ok) {
      mutate();
    }
  };

  if (isLoading) {
    return <p className="text-sm text-slate-500">Loading matches...</p>;
  }

  if (error) {
    return <p className="text-sm text-danger">Unable to load matches</p>;
  }

  const matches = data?.matches ?? [];

  if (matches.length === 0) {
    return <p className="text-sm text-slate-500">No matches yet. AI will update this list.</p>;
  }

  return (
    <div className="space-y-4">
      {matches.map((match) => {
        if (!match.lostItem || !match.foundItem) return null;
        return (
          <article key={match._id} className="rounded-3xl border border-slate-200 bg-white p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Confidence</p>
                <p className="text-2xl font-semibold text-slate-900">
                  {(match.confidence * 100).toFixed(0)}%
                </p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                {match.status}
              </span>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {[match.lostItem, match.foundItem].map((item, index) => (
                <div key={item._id} className="rounded-2xl border border-slate-100 p-4">
                  <p className="text-xs uppercase tracking-wide text-slate-400">
                    {index === 0 ? "Lost" : "Found"}
                  </p>
                  <p className="text-lg font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-2 line-clamp-3 text-sm text-slate-500">
                    {item.aiSummary ?? item.description}
                  </p>
                  <p className="mt-3 text-xs text-slate-400">
                    {new Date(item.date).toLocaleDateString()} · {item.location}
                  </p>
                </div>
              ))}
            </div>
            {isAdmin && match.status !== "resolved" && (
              <button
                type="button"
                onClick={() => handleResolve(match._id)}
                className="mt-6 rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white"
              >
                Mark resolved
              </button>
            )}
          </article>
        );
      })}
    </div>
  );
}
