"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface ItemActionsProps {
  itemId: string;
  currentStatus: "open" | "matched" | "resolved";
  verified: boolean;
  canVerify: boolean;
  canResolve: boolean;
}

export function ItemActions({
  itemId,
  currentStatus,
  verified,
  canVerify,
  canResolve,
}: ItemActionsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleUpdate = async (payload: Record<string, unknown>) => {
    setLoading(true);
    setError(null);
    const response = await fetch(`/api/items/${itemId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const data = await response.json();
      setError(data.message ?? "Unable to update");
    } else {
      router.refresh();
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      {canVerify && !verified && (
        <button
          type="button"
          onClick={() => handleUpdate({ verified: true })}
          disabled={loading}
          className="rounded-full border border-emerald-500 px-4 py-2 font-semibold text-emerald-600"
        >
          Verify report
        </button>
      )}
      {canResolve && currentStatus !== "resolved" && (
        <button
          type="button"
          onClick={() => handleUpdate({ status: "resolved" })}
          disabled={loading}
          className="rounded-full bg-brand px-4 py-2 font-semibold text-white"
        >
          Mark as resolved
        </button>
      )}
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
