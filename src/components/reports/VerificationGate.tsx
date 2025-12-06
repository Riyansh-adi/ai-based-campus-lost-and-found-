"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

interface VerificationGateProps {
  reportId: string;
  question: string;
  initiallyVerified?: boolean;
  initiallyApproved?: boolean;
}

export function VerificationGate({
  reportId,
  question,
  initiallyVerified = false,
  initiallyApproved = false,
}: VerificationGateProps) {
  const router = useRouter();
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">(
    initiallyVerified ? "success" : "idle"
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "submitting" || initiallyApproved) return;
    setStatus("submitting");
    setError(null);
    try {
      const response = await fetch(`/api/reports/${reportId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer }),
      });
      const payload = await response.json();
      if (!response.ok || !payload.verified) {
        setStatus("error");
        setError("That answer did not match. Please try again.");
        return;
      }
      setStatus("success");
      setAnswer("");
      router.refresh();
    } catch {
      setStatus("error");
      setError("Unable to verify right now. Try again in a moment.");
    }
  };

  return (
    <div className="rounded-3xl border border-indigo-100 bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-indigo-700">Verification required</p>
      <p className="mt-1 text-xs text-slate-500">
        Answer the finder&apos;s question to prove you&apos;re the rightful owner.
      </p>
      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <label className="text-xs font-medium uppercase tracking-wide text-slate-500">
          {question}
        </label>
        <input
          type="text"
          required
          value={answer}
          disabled={status === "submitting" || initiallyApproved}
          onChange={(event) => setAnswer(event.target.value)}
          className="w-full rounded-2xl border border-slate-200 px-4 py-2"
          placeholder="Type your answer"
        />
        {error && <p className="text-xs text-danger">{error}</p>}
        <button
          type="submit"
          disabled={status === "submitting" || initiallyApproved}
          className="w-full rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-70"
        >
          {status === "submitting" ? "Checking..." : "Submit answer"}
        </button>
        {status === "success" && !initiallyApproved && (
          <p className="text-xs text-emerald-600">
            Correct! Waiting for the finder to approve your request.
          </p>
        )}
        {initiallyApproved && (
          <p className="text-xs text-emerald-600">
            You have already been approved for this report.
          </p>
        )}
      </form>
    </div>
  );
}
