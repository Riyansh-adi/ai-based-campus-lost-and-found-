"use client";

import Link from "next/link";

interface ChatLaunchPanelProps {
  reportId: string;
  chatId: string | null | undefined;
  enabled: boolean;
}

export function ChatLaunchPanel({ reportId, chatId, enabled }: ChatLaunchPanelProps) {
  const href = chatId ? `/reports/${reportId}/chat?chatId=${encodeURIComponent(chatId)}` : "#";
  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-semibold text-slate-900">Secure chat</p>
      <p className="mt-1 text-xs text-slate-500">
        Once verified and approved, you can coordinate hand-off details in a private chat with the
        finder.
      </p>
      <Link
        href={href}
        aria-disabled={!enabled}
        className={`mt-3 inline-flex w-full items-center justify-center rounded-full px-4 py-2 text-sm font-semibold shadow-sm transition ${
          enabled
            ? "bg-brand text-white hover:bg-brand/90"
            : "cursor-not-allowed bg-slate-100 text-slate-400"
        }`}
      >
        {enabled ? "Open chat" : "Waiting for approval"}
      </Link>
    </div>
  );
}
