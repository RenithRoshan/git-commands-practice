"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useStomp, WsNotification, WsStatus } from "@/hooks/useStomp";
import { toast } from "react-hot-toast";

const WS_URL = `${process.env.NEXT_PUBLIC_WS_BASE_URL ?? "http://localhost:8086"}/ws`;

const STATUS_CONFIG: Record<WsStatus, { label: string; bg: string; dot: string }> = {
  idle:         { label: "Idle",          bg: "bg-gray-100 text-gray-600",    dot: "bg-gray-400" },
  connecting:   { label: "Connecting…",   bg: "bg-amber-100 text-amber-700",  dot: "bg-amber-400 animate-pulse" },
  connected:    { label: "Connected",     bg: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500" },
  disconnected: { label: "Disconnected",  bg: "bg-red-100 text-red-600",      dot: "bg-red-400" },
  error:        { label: "Error",         bg: "bg-red-100 text-red-700",      dot: "bg-red-600" },
};

function StatusBadge({ status }: { status: WsStatus }) {
  const c = STATUS_CONFIG[status];
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium ${c.bg}`}>
      <span className={`w-2 h-2 rounded-full shrink-0 ${c.dot}`} />
      {c.label}
    </span>
  );
}

function MessageCard({ msg }: { msg: WsNotification }) {
  const hasData = Object.keys(msg.data ?? {}).length > 0;

  return (
    <li className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col gap-2 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-600">
          {msg.type}
        </span>
        {msg.modelId > 0 && (
          <span className="text-xs text-gray-400 font-mono shrink-0">#{msg.modelId}</span>
        )}
      </div>
      <p className="font-semibold text-gray-800 text-sm">{msg.code}</p>
      {msg.uiRoute && (
        <p className="text-gray-500 text-xs font-mono">{msg.uiRoute}</p>
      )}
      {hasData && (
        <pre className="text-[11px] text-gray-500 bg-gray-50 rounded-lg p-3 overflow-x-auto">
          {JSON.stringify(msg.data, null, 2)}
        </pre>
      )}
    </li>
  );
}

function SendPanel() {
  const [mode, setMode] = useState<"me" | "topic">("me");
  const [destination, setDestination] = useState("/topic/notifications");
  const [type, setType] = useState("SYSTEM_ALERT");
  const [title, setTitle] = useState("TEST_CODE");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    setSending(true);
    try {
      const url = mode === "me"
        ? "/api/notifications/send/me"
        : "/api/notifications/send/topic";

      const payload = mode === "me"
        ? { type, title }
        : { destination, type, title };

      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: res.statusText }));
        throw new Error(err.error ?? err.message ?? "Request failed");
      }
      toast.success(mode === "me" ? "Sent to you" : "Sent to " + destination);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setSending(false);
    }
  };

  const canSend = mode === "me"
    ? !sending && !!title.trim()
    : !sending && !!destination.trim() && !!title.trim();

  return (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex flex-col gap-3">
      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Send Test Message</h3>

      <div className="flex rounded-lg border border-gray-200 overflow-hidden text-xs font-medium">
        <button
          onClick={() => setMode("me")}
          className={`flex-1 py-1.5 transition ${mode === "me" ? "bg-blue-600 text-white" : "bg-white text-gray-500 hover:bg-gray-50"}`}
        >
          To Me
        </button>
        <button
          onClick={() => setMode("topic")}
          className={`flex-1 py-1.5 transition ${mode === "topic" ? "bg-blue-600 text-white" : "bg-white text-gray-500 hover:bg-gray-50"}`}
        >
          To Topic
        </button>
      </div>

      {mode === "topic" && (
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-gray-400">Destination</label>
          <input
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder="/topic/notifications"
            className="border border-gray-200 rounded-lg px-2.5 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-gray-400">Type</label>
          <input
            value={type}
            onChange={(e) => setType(e.target.value)}
            placeholder="BOOKING_CONFIRMED"
            className="border border-gray-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
        <div className="flex flex-col gap-1">
          <label className="text-[11px] text-gray-400">Code</label>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="TEST_CODE"
            className="border border-gray-200 rounded-lg px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-300"
          />
        </div>
      </div>

      <button
        onClick={handleSend}
        disabled={!canSend}
        className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-semibold py-2 rounded-lg transition"
      >
        {sending ? "Sending…" : "Publish"}
      </button>
    </div>
  );
}

function MessageFeed({
  messages,
  clearMessages,
}: {
  messages: WsNotification[];
  clearMessages: (topic?: string) => void;
}) {
  const [filter, setFilter] = useState<string>("__all__");

  const messageTopics = useMemo(
    () => Array.from(new Set(messages.map((m) => m.topic))),
    [messages]
  );

  useEffect(() => {
    if (filter !== "__all__" && !messageTopics.includes(filter)) setFilter("__all__");
  }, [messageTopics, filter]);

  const filtered = useMemo(
    () => (filter === "__all__" ? messages : messages.filter((m) => m.topic === filter)),
    [messages, filter]
  );

  return (
    <div className="flex flex-col gap-3 flex-1 min-h-0">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-gray-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-300 font-mono"
          >
            <option value="__all__">All topics</option>
            {messageTopics.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          {filtered.length > 0 && (
            <span className="bg-blue-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              {filtered.length}
            </span>
          )}
        </div>
        {filtered.length > 0 && (
          <button
            onClick={() => clearMessages(filter === "__all__" ? undefined : filter)}
            className="text-xs text-gray-400 hover:text-gray-600 transition"
          >
            Clear
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center mb-3">
            <svg className="w-6 h-6 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          </div>
          <p className="text-gray-400 text-xs">Listening… no messages yet.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-3 overflow-y-auto">
          {filtered.map((msg) => (
            <MessageCard key={msg.id} msg={msg} />
          ))}
        </ul>
      )}
    </div>
  );
}

export default function NotificationsClient() {
  const { status, messages, subscribe, clearMessages, publish } = useStomp(WS_URL);

  useEffect(() => {
    if (status === "connected") {
      subscribe("/user/queue/notifications");
    }
  }, [status, subscribe]);

  const handlePing = useCallback(() => {
    publish("/app/notifications/ping", "Hello from browser");
    toast("Ping sent", { icon: "📡" });
  }, [publish]);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-gray-900">Notifications</h1>
          <p className="text-xs text-gray-400">Real-time notifications via WebSocket</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePing}
            disabled={status !== "connected"}
            className="text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-50 text-violet-600 hover:bg-violet-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
          >
            Ping
          </button>
          <StatusBadge status={status} />
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 flex flex-col lg:flex-row gap-5">
        <aside className="lg:w-64 xl:w-72 shrink-0">
          <SendPanel />
        </aside>

        <section className="flex-1 flex flex-col gap-3">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
            Live Feed
          </h2>
          <MessageFeed messages={messages} clearMessages={clearMessages} />
        </section>
      </div>
    </main>
  );
}
