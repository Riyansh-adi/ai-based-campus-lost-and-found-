"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import useSWR from "swr";

interface ChatParticipant {
  _id?: string;
  name?: string;
  email?: string;
}

interface ChatMessage {
  _id: string;
  body: string;
  sender: ChatParticipant;
  createdAt?: string;
}

interface ChatWindowProps {
  chatId: string;
  initialMessages: ChatMessage[];
  currentUserId: string;
}

interface ChatResponse {
  messages: ChatMessage[];
  chat?: unknown;
}

const fetcher = (url: string): Promise<ChatResponse> =>
  fetch(url).then(async (res) => {
    if (!res.ok) {
      throw new Error("Unable to refresh chat");
    }
    return res.json();
  });

export function ChatWindow({ chatId, initialMessages, currentUserId }: ChatWindowProps) {
  const { data, mutate } = useSWR<ChatResponse>(`/api/chats/${chatId}`, fetcher, {
    refreshInterval: 5000,
    fallbackData: { messages: initialMessages },
  });
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const messages = data?.messages ?? initialMessages;

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages.length]);

  const handleSend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!message.trim()) return;
    setSending(true);
    try {
      await fetch(`/api/chats/${chatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: message }),
      });
      setMessage("");
      await mutate();
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[70vh] flex-col rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-5">
        {messages.length === 0 && (
          <p className="text-center text-sm text-slate-400">No messages yet. Say hello!</p>
        )}
        {messages.map((entry) => {
          const isSelf = entry.sender?._id === currentUserId;
          return (
            <div key={entry._id} className={`flex ${isSelf ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-md rounded-2xl px-4 py-2 text-sm ${
                  isSelf
                    ? "rounded-br-sm bg-brand text-white"
                    : "rounded-bl-sm bg-slate-100 text-slate-800"
                }`}
              >
                <p>{entry.body}</p>
                <p className="mt-1 text-[11px] opacity-70">
                  {new Date(entry.createdAt ?? Date.now()).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          );
        })}
      </div>
      <form onSubmit={handleSend} className="border-t border-slate-100 p-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Type a message"
            className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={sending || !message.trim()}
            className="rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
          >
            {sending ? "Sending..." : "Send"}
          </button>
        </div>
      </form>
    </div>
  );
}
