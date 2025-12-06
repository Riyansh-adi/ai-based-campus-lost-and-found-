"use client";

import { useMemo, useState } from "react";
import useSWR from "swr";
import { ITEM_CATEGORIES } from "@/lib/constants";
import type { ItemRecord } from "@/types";
import Link from "next/link";

const fetcher = async (url: string) => {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error("Failed to load reports");
  }
  return (await res.json()) as { items: ItemRecord[] };
};

interface ReportsExplorerProps {
  mineOnly?: boolean;
}

export function ReportsExplorer({ mineOnly }: ReportsExplorerProps) {
  const [filters, setFilters] = useState({
    type: "all",
    status: "all",
    category: "all",
    search: "",
  });

  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (filters.type !== "all") params.set("type", filters.type);
    if (filters.status !== "all") params.set("status", filters.status);
    if (filters.category !== "all") params.set("category", filters.category);
    if (filters.search) params.set("search", filters.search);
    if (mineOnly) params.set("mine", "true");
    return params.toString();
  }, [filters, mineOnly]);

  const endpoint = query ? `/api/items?${query}` : "/api/items";
  const { data, error, isLoading } = useSWR(endpoint, fetcher, {
    keepPreviousData: true,
  });

  const items = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2">
          <label className="text-sm font-medium text-slate-600">Search</label>
          <input
            type="text"
            placeholder="Search by keywords"
            className="mt-1 w-full rounded-2xl border border-slate-200 px-4 py-2"
            value={filters.search}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, search: event.target.value }))
            }
          />
        </div>
        <div>
          <label className="text-sm font-medium text-slate-600">Type</label>
          <select
            className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
            value={filters.type}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, type: event.target.value }))
            }
          >
            <option value="all">All</option>
            <option value="lost">Lost</option>
            <option value="found">Found</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium text-slate-600">Status</label>
          <select
            className="mt-1 w-full rounded-2xl border border-slate-200 px-3 py-2"
            value={filters.status}
            onChange={(event) =>
              setFilters((prev) => ({ ...prev, status: event.target.value }))
            }
          >
            <option value="all">All</option>
            <option value="open">Open</option>
            <option value="matched">Matched</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {ITEM_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            className={`rounded-full border px-4 py-1 text-sm ${
              filters.category === category
                ? "border-brand bg-brand text-white"
                : "border-slate-200 text-slate-600"
            }`}
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                category: prev.category === category ? "all" : category,
              }))
            }
          >
            {category}
          </button>
        ))}
      </div>

      {error && <p className="text-sm text-danger">{error.message}</p>}

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {isLoading && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
            Loading reports...
          </div>
        )}
        {items.length === 0 && !isLoading && (
          <div className="rounded-2xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
            No reports found with these filters.
          </div>
        )}
        {items.map((item) => {
          const fallbackId = (item as { id?: string }).id;
          const reportId = item._id ?? fallbackId;
          const detailsHref = reportId ? `/reports/${encodeURIComponent(reportId)}` : "#";
          return (
            <article key={item._id ?? fallbackId ?? item.title} className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-wide text-slate-400">
              <span>{item.type}</span>
              <span>{item.status}</span>
            </div>
            <h3 className="mt-3 text-xl font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-2 line-clamp-3 text-sm text-slate-500">
              {item.aiSummary ?? item.description}
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Posted {new Date(item.createdAt).toLocaleDateString()} · {item.location}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-500">
              {(item.aiTags ?? []).slice(0, 3).map((tag) => (
                <span key={tag} className="rounded-full bg-slate-100 px-3 py-1">
                  {tag}
                </span>
              ))}
            </div>
              <Link
                href={detailsHref}
                aria-disabled={!reportId}
                className={`mt-4 inline-flex text-sm font-semibold ${
                  reportId ? "text-brand" : "text-slate-400"
                }`}
              >
                View details →
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
}
