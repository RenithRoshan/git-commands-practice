"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Client, IMessage, StompSubscription } from "@stomp/stompjs";

export type WsStatus = "idle" | "connecting" | "connected" | "disconnected" | "error";

export interface WsNotification {
  id: string; // client-generated for list keying
  type: string;
  modelId: number;
  code: string;
  uiRoute: string;
  /** STOMP destination this message arrived on, e.g. /user/queue/notifications */
  topic: string;
  data: Record<string, unknown>;
}

const MAX_MESSAGES = 200;
const RECONNECT_DELAY_MS = 5000;

/**
 * Low-level STOMP hook.  Manages a single SockJS connection and exposes
 * imperative subscribe / unsubscribe so callers can change topics at runtime
 * without triggering a full reconnect.
 *
 * Subscriptions survive reconnects: every topic in `desiredTopicsRef` is
 * re-subscribed automatically once the connection comes back.
 */
export function useStomp(wsUrl: string) {
  const [status, setStatus] = useState<WsStatus>("idle");
  const [messages, setMessages] = useState<WsNotification[]>([]);
  // Reactive set used to drive UI; kept in sync with subscriptionMapRef
  const [activeTopics, setActiveTopics] = useState<Set<string>>(new Set());

  const clientRef = useRef<Client | null>(null);
  // topic → active STOMP subscription handle
  const subscriptionMapRef = useRef<Map<string, StompSubscription>>(new Map());
  // Topics the caller wants; persisted across reconnects
  const desiredTopicsRef = useRef<Set<string>>(new Set());

  // Stable handler factory — one closure per topic destination
  const makeFrameHandler = useCallback(
    (destination: string) => (frame: IMessage) => {
      try {
        const payload = JSON.parse(frame.body);
        // Prefer topic from the server payload; fall back to subscription destination
        const topic: string = payload.topic ?? frame.headers?.destination ?? destination;
        const msg: WsNotification = { id: crypto.randomUUID(), topic, ...payload };
        setMessages((prev) => [msg, ...prev].slice(0, MAX_MESSAGES));
      } catch (err) {
        console.error("[WS] Failed to parse frame on", destination, err, "body:", frame.body);
      }
    },
    []
  );

  // Called after every (re)connect to wire up all desired subscriptions fresh
  const resubscribeAll = useCallback(
    (client: Client) => {
      subscriptionMapRef.current.clear();
      const next = new Set<string>();
      desiredTopicsRef.current.forEach((topic) => {
        const sub = client.subscribe(topic, makeFrameHandler(topic));
        subscriptionMapRef.current.set(topic, sub);
        next.add(topic);
      });
      setActiveTopics(next);
    },
    [makeFrameHandler]
  );

  // Bootstrap the connection once (re-runs only if wsUrl changes)
  useEffect(() => {
    if (!wsUrl) return;
    let cancelled = false;

    const bootstrap = async () => {
      let connectHeaders: Record<string, string> = {};
      try {
        const res = await fetch("/api/auth/ws-token", { credentials: "include" });
        if (res.ok) {
          const { token } = (await res.json()) as { token?: string };
          if (token) connectHeaders = { Authorization: `Bearer ${token}` };
        }
      } catch {
        // Unauthenticated fallback: broadcast topics still work
      }

      if (cancelled) return;

      const client = new Client({
        brokerURL: wsUrl.replace(/^http(s?):/, "ws$1:"),
        connectHeaders,
        reconnectDelay: RECONNECT_DELAY_MS,
        debug: process.env.NODE_ENV === "development" ? (msg) => console.debug("[STOMP]", msg) : () => {},
        onConnect: () => {
          setStatus("connected");
          resubscribeAll(client);
        },
        onDisconnect: () => {
          setStatus("disconnected");
          subscriptionMapRef.current.clear();
          setActiveTopics(new Set());
        },
        onStompError: (frame) => {
          console.error("[WS] STOMP error:", frame.headers?.message, frame.body);
          setStatus("error");
        },
        onWebSocketError: (evt) => {
          const ws = evt.target as WebSocket | null;
          console.error("[WS] WebSocket error — url:", ws?.url, "readyState:", ws?.readyState);
          setStatus("error");
        },
        onWebSocketClose: (evt) => {
          const e = evt as CloseEvent;
          console.warn("[WS] WebSocket closed — code:", e.code, "reason:", e.reason, "wasClean:", e.wasClean);
          if (!cancelled) setStatus("disconnected");
        },
      });

      setStatus("connecting");
      client.activate();
      clientRef.current = client;
    };

    bootstrap();

    return () => {
      cancelled = true;
      clientRef.current?.deactivate();
      clientRef.current = null;
      subscriptionMapRef.current.clear();
      setStatus("idle");
      setActiveTopics(new Set());
    };
  }, [wsUrl, resubscribeAll]);

  // ── Public API ──────────────────────────────────────────────────────────────

  /** Subscribe to a topic. Safe to call before the connection is established. */
  const subscribe = useCallback(
    (topic: string) => {
      desiredTopicsRef.current.add(topic);
      const client = clientRef.current;
      if (client?.connected && !subscriptionMapRef.current.has(topic)) {
        const sub = client.subscribe(topic, makeFrameHandler(topic));
        subscriptionMapRef.current.set(topic, sub);
        setActiveTopics((prev) => new Set([...prev, topic]));
      }
    },
    [makeFrameHandler]
  );

  /** Unsubscribe from a topic and stop tracking it across reconnects. */
  const unsubscribe = useCallback((topic: string) => {
    desiredTopicsRef.current.delete(topic);
    const sub = subscriptionMapRef.current.get(topic);
    if (sub) {
      sub.unsubscribe();
      subscriptionMapRef.current.delete(topic);
    }
    setActiveTopics((prev) => {
      const next = new Set(prev);
      next.delete(topic);
      return next;
    });
    // Optionally purge messages for the removed topic:
    setMessages((prev) => prev.filter((m) => m.topic !== topic));
  }, []);

  /** Clear all messages, or only those for a specific topic */
  const clearMessages = useCallback((topic?: string) => {
    setMessages((prev) => (topic ? prev.filter((m) => m.topic !== topic) : []));
  }, []);

  /** Send a STOMP message to a destination (e.g. /app/notifications/ping). No-op if not connected. */
  const publish = useCallback((destination: string, body: string) => {
    const client = clientRef.current;
    if (client?.connected) {
      client.publish({ destination, body });
    }
  }, []);

  return {
    status,
    messages,
    activeTopics,
    subscribe,
    unsubscribe,
    clearMessages,
    publish,
  };
}
