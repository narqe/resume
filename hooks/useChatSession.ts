import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/data/profile";
import { reply, type IntentId } from "@/lib/engine";
import type { ChatMessage } from "@/components/types";

function getResponseDelay(text: string): number {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  return prefersReducedMotion ? 120 : Math.min(450 + text.length * 4, 900);
}

export function useChatSession(lang: Lang) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const nextId = useRef(1);
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach(window.clearTimeout);
    },
    [],
  );

  const send = useCallback(
    (text: string, forced?: IntentId) => {
      const clean = text.trim();
      if (!clean || typing) return;

      const userMessage: ChatMessage = {
        id: nextId.current++,
        role: "user",
        lang,
        text: clean,
      };
      const answer = reply(clean, lang, forced);
      const botMessage: ChatMessage = {
        id: nextId.current++,
        role: "bot",
        lang,
        text: answer.text,
        suggestionIds: answer.suggestions.map((item) => item.intent),
        links: answer.links,
      };

      setMessages((previous) => [...previous, userMessage]);
      setInput("");
      setTyping(true);
      setPendingCount((count) => count + 1);

      const timer = window.setTimeout(() => {
        setMessages((previous) => [...previous, botMessage]);
        setTyping(false);
        setPendingCount((count) => Math.max(0, count - 1));
        timers.current = timers.current.filter((pendingTimer) => pendingTimer !== timer);
      }, getResponseDelay(clean));
      timers.current.push(timer);
    },
    [lang, typing],
  );

  const chooseSuggestion = useCallback(
    (intent: IntentId, label: string) => send(label, intent),
    [send],
  );

  return {
    messages,
    input,
    setInput,
    typing,
    pendingCount,
    send,
    chooseSuggestion,
  };
}
