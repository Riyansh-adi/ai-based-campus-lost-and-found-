import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { ChatWindow } from "@/components/chat/ChatWindow";

const API_BASE = (process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3001/api").replace(/\/$/, "");

type ChatResponse = {
  chat: {
    _id: string;
    item: string;
    participants: Array<{ _id?: string; name?: string; email?: string }>;
  };
  messages: Array<{ _id: string; body: string; sender: { _id?: string; name?: string; email?: string }; createdAt?: string }>;
};

export default async function ReportChatPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const chatIdParam = Array.isArray(query.chatId) ? query.chatId[0] : query.chatId;
  if (!chatIdParam) {
    notFound();
  }

  const user = await requireUser();
  const payload = await fetchChat(chatIdParam);
  if (!payload || payload.chat.item !== id) {
    notFound();
  }

  const otherParticipant = payload.chat.participants.find((person) => person._id !== user._id);

  return (
    <section className="space-y-6">
      <Link
        href={`/reports/${id}`}
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600"
      >
        ← Back to report
      </Link>
      <div>
        <p className="text-sm text-slate-500">Secure chat</p>
        <h1 className="text-3xl font-semibold text-slate-900">
          {otherParticipant?.name ? `Chat with ${otherParticipant.name}` : "Report chat"}
        </h1>
      </div>
      <ChatWindow
        chatId={payload.chat._id}
        initialMessages={payload.messages}
        currentUserId={user._id}
      />
    </section>
  );
}

async function fetchChat(chatId: string): Promise<ChatResponse | null> {
  try {
    const response = await fetch(`${API_BASE}/chats/${chatId}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!response.ok) {
      return null;
    }
    return (await response.json()) as ChatResponse;
  } catch (error) {
    console.error("Chat fetch failed", error);
    return null;
  }
}
