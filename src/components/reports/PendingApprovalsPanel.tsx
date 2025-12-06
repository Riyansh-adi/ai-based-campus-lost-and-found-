"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { PendingApproval } from "@/types";

interface PendingApprovalsPanelProps {
  reportId: string;
  pending: PendingApproval[];
}

export function PendingApprovalsPanel({ reportId, pending }: PendingApprovalsPanelProps) {
  const router = useRouter();
  const [submittingId, setSubmittingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleApprove = async (requesterId: string) => {
    setSubmittingId(requesterId);
    setError(null);
    try {
      const response = await fetch(`/api/reports/${reportId}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ requesterId }),
      });
      if (!response.ok) {
        const payload = await response.json();
        throw new Error(payload.message ?? "Unable to approve requester");
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setSubmittingId(null);
    }
  };

  if (pending.length === 0) {
    return null;
  }

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-900">Pending verification approvals</p>
      <p className="mt-1 text-xs text-slate-500">
        Approve the students who answered your verification question correctly. This unlocks the
        secure chat.
      </p>
      <div className="mt-4 space-y-3">
        {pending.map((request) => (
          <div key={request.requestId} className="rounded-2xl border border-slate-100 p-3">
            <p className="text-sm font-semibold text-slate-900">{request.requester.name}</p>
            <p className="text-xs text-slate-500">{request.requester.email}</p>
            <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
              <span>
                Verified {request.verifiedAt
                  ? new Date(request.verifiedAt).toLocaleString()
                  : "Recently"}
              </span>
              <button
                type="button"
                disabled={submittingId === request.requester._id}
                onClick={() => handleApprove(request.requester._id)}
                className="rounded-full bg-emerald-600 px-4 py-1.5 font-semibold text-white disabled:opacity-60"
              >
                {submittingId === request.requester._id ? "Approving..." : "Approve"}
              </button>
            </div>
          </div>
        ))}
      </div>
      {error && <p className="mt-3 text-xs text-danger">{error}</p>}
    </div>
  );
}
