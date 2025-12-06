import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, Tag as TagIcon } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { ItemActions } from "@/components/reports/ItemActions";
import { VerificationGate } from "@/components/reports/VerificationGate";
import { PendingApprovalsPanel } from "@/components/reports/PendingApprovalsPanel";
import { ChatLaunchPanel } from "@/components/reports/ChatLaunchPanel";
import type { ItemRecord } from "@/types";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001/api").replace(/\/$/, "");

type FetchResult =
  | { kind: "success"; item: ItemRecord }
  | { kind: "not-found" }
  | { kind: "error"; message: string };

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const result = await fetchReport(id);
  if (result.kind === "not-found") {
    notFound();
  }
  if (result.kind === "error") {
    return <ErrorState message={result.message} />;
  }

  const item = result.item;
  const isOwner = item.owner?._id === user._id;
  const requiresVerification = item.type === "found" && Boolean(item.requiresVerification);
  const viewerState = item.viewerState;
  const showVerificationGate =
    requiresVerification && !isOwner && !viewerState?.verified && Boolean(item.verificationQuestion);
  const awaitingApproval =
    requiresVerification && !isOwner && viewerState?.verified && !viewerState?.approved;
  const chatReady = Boolean(viewerState?.approved && viewerState?.chatId);
  const typeClass = typeStyles[item.type] ?? "bg-slate-100 text-slate-600";
  const statusClass = statusStyles[item.status] ?? "bg-slate-100 text-slate-600";
  const postedOn = formatDate(item.createdAt ?? item.date);
  const eventDate = formatDate(item.date);
  const tags = buildTags(item);
  const images = (item.images ?? []).filter(Boolean);

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <BackLink />
        <ItemActions
          itemId={item._id}
          currentStatus={item.status}
          verified={item.verified}
          canVerify={user.role === "admin"}
          canResolve={isOwner || user.role === "admin"}
        />
      </div>

      <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-3 text-xs font-semibold uppercase tracking-wide">
              <span className={`rounded-full px-3 py-1 ${typeClass}`}>
                {item.type} report
              </span>
              <span className={`rounded-full px-3 py-1 capitalize ${statusClass}`}>
                Status: {item.status}
              </span>
              {postedOn && (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                  Posted {postedOn}
                </span>
              )}
            </div>
            <h1 className="text-3xl font-semibold text-slate-900">{item.title}</h1>
            <p className="text-base text-slate-600">{item.aiSummary ?? item.description}</p>
          </div>
        </div>
        {tags.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2 text-xs text-slate-500">
            {tags.map((tag) => (
              <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">
                <TagIcon className="h-3.5 w-3.5" /> {tag}
              </span>
            ))}
          </div>
        )}
      </article>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <article className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Full description</h2>
            <p className="mt-3 text-sm text-slate-600">{item.description}</p>
            {item.aiSummary && item.aiSummary !== item.description && (
              <div className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                <p className="text-xs uppercase tracking-wide text-slate-400">AI summary</p>
                <p className="mt-1">{item.aiSummary}</p>
              </div>
            )}
          </article>
          <article className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Report details</h2>
            <dl className="mt-4 grid gap-4 text-sm text-slate-600 md:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-400">Location</dt>
                <dd className="mt-1 inline-flex items-center gap-2 text-slate-700">
                  <MapPin className="h-4 w-4 text-slate-400" /> {item.location}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-400">Date posted</dt>
                <dd className="mt-1 inline-flex items-center gap-2 text-slate-700">
                  <CalendarDays className="h-4 w-4 text-slate-400" /> {postedOn ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-400">Event date</dt>
                <dd className="mt-1 inline-flex items-center gap-2 text-slate-700">
                  <CalendarDays className="h-4 w-4 text-slate-400" /> {eventDate ?? "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-slate-400">Status</dt>
                <dd className="mt-1 capitalize text-slate-700">{item.status}</dd>
              </div>
            </dl>
          </article>
        </div>
        <div className="space-y-6">
          {isOwner && viewerState?.pendingApprovals && viewerState.pendingApprovals.length > 0 && (
            <PendingApprovalsPanel reportId={item._id} pending={viewerState.pendingApprovals} />
          )}

          {!isOwner && showVerificationGate && item.verificationQuestion && (
            <VerificationGate
              reportId={item._id}
              question={item.verificationQuestion}
              initiallyVerified={Boolean(viewerState?.verified)}
              initiallyApproved={Boolean(viewerState?.approved)}
            />
          )}

          {!isOwner && awaitingApproval && (
            <article className="rounded-3xl border border-amber-100 bg-amber-50 p-5 text-sm text-amber-900">
              <p className="font-semibold">Awaiting finder approval</p>
              <p className="mt-1 text-amber-900/80">
                Thanks! The finder has been notified and must approve your request before chat opens.
              </p>
            </article>
          )}

          {!isOwner && item.type === "found" && (
            <ChatLaunchPanel
              reportId={item._id}
              chatId={viewerState?.chatId}
              enabled={chatReady}
            />
          )}

          <article className="rounded-3xl border border-slate-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-slate-900">Owner</h2>
            <p className="mt-2 text-sm font-medium text-slate-800">{item.owner?.name}</p>
            <p className="text-sm text-slate-500">{item.owner?.email}</p>
            <p className="text-xs text-slate-400">{item.owner?.universityName}</p>
          </article>
          {images.length > 0 ? (
            <article className="rounded-3xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-semibold text-slate-900">Uploaded images</h2>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {images.map((src) => (
                  <Image
                    key={src}
                    src={src}
                    alt="Report evidence"
                    width={320}
                    height={240}
                    className="h-32 w-full rounded-2xl object-cover"
                  />
                ))}
              </div>
            </article>
          ) : (
            <article className="rounded-3xl border border-dashed border-slate-200 bg-white p-6 text-center text-sm text-slate-400">
              No images were provided for this report.
            </article>
          )}
        </div>
      </div>
    </section>
  );
}

async function fetchReport(id: string): Promise<FetchResult> {
  const endpoint = `${API_BASE}/reports/${id}`;
  try {
    const response = await fetch(endpoint, {
      cache: "no-store",
      next: { revalidate: 0 },
      headers: { Accept: "application/json" },
    });
    if (response.status === 400) {
      const payload = await safeJson(response);
      return { kind: "error", message: payload?.message ?? "Invalid report request." };
    }
    if (response.status === 404) {
      return { kind: "not-found" };
    }
    if (!response.ok) {
      const payload = await safeJson(response);
      return {
        kind: "error",
        message: payload?.message ?? "Unable to load that report right now.",
      };
    }
    const data = (await response.json()) as { item: ItemRecord };
    return { kind: "success", item: data.item };
  } catch (error) {
    console.error("Report fetch failed", error);
    return { kind: "error", message: "Unexpected error while fetching this report." };
  }
}

function buildTags(item: ItemRecord) {
  const tags = item.aiTags && item.aiTags.length > 0 ? item.aiTags : item.category ? [item.category] : [];
  return Array.from(new Set(tags));
}

function formatDate(value?: string | Date | null) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

async function safeJson(response: Response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

function BackLink() {
  return (
    <Link
      href="/reports"
      className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-slate-300 hover:text-slate-900"
    >
      <ArrowLeft className="h-4 w-4" /> Back to reports
    </Link>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <section className="space-y-6">
      <BackLink />
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-rose-900">
        <p className="text-lg font-semibold">Unable to load report</p>
        <p className="mt-2 text-sm text-rose-900/80">{message}</p>
      </div>
    </section>
  );
}

const statusStyles: Record<string, string> = {
  open: "bg-amber-50 text-amber-700",
  matched: "bg-sky-50 text-sky-700",
  resolved: "bg-emerald-50 text-emerald-700",
};

const typeStyles: Record<string, string> = {
  lost: "bg-rose-50 text-rose-600",
  found: "bg-indigo-50 text-indigo-600",
};
