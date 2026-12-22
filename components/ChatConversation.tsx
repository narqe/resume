"use client";

import { useEffect, useRef } from "react";
import type { Lang } from "@/data/profile";
import { welcome, type IntentId } from "@/lib/engine";
import type { ChatMessage } from "./types";
import { LinkList, RichText, SuggestionChips } from "./ChatPrimitives";

export function ChatConversation({
  lang,
  messages,
  typing,
  pendingCount,
  labels,
  onChooseSuggestion,
}: {
  lang: Lang;
  messages: ChatMessage[];
  typing: boolean;
  pendingCount: number;
  labels: {
    log: string;
    suggestions: string;
    speaker: Record<Lang, { assistant: string; you: string }>;
    typing: string;
    newTab: string;
  };
  onChooseSuggestion: (intent: IntentId, label: string) => void;
}) {
  const logRef = useRef<HTMLDivElement>(null);
  const lastBotRef = useRef<HTMLDivElement>(null);
  const intro = welcome(lang);
  const lastIndex = messages.length - 1;

  useEffect(() => {
    const log = logRef.current;
    if (!log || messages.length === 0) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const behavior: ScrollBehavior = reducedMotion ? "auto" : "smooth";
    const lastMessage = messages[lastIndex];
    if (lastMessage.role === "bot" && lastBotRef.current) {
      const target = lastBotRef.current;
      const top =
        target.getBoundingClientRect().top -
        log.getBoundingClientRect().top +
        log.scrollTop -
        12;
      log.scrollTo({ top: Math.max(top, 0), behavior });
    } else {
      log.scrollTo({ top: log.scrollHeight, behavior });
    }
  }, [lastIndex, messages, pendingCount]);

  return (
    <div
      className="log"
      ref={logRef}
      role="log"
      aria-label={labels.log}
      aria-relevant="additions"
      tabIndex={0}
    >
      <div className="row bot" lang={lang}>
        <div className="bubble">
          <span className="sr-only" lang={lang}>
            {labels.speaker[lang].assistant}:{" "}
          </span>
          <RichText text={intro.text} />
        </div>
      </div>
      {messages.length === 0 && (
        <SuggestionChips
          ids={intro.suggestions.map((item) => item.intent)}
          lang={lang}
          label={labels.suggestions}
          disabled={typing}
          onChoose={onChooseSuggestion}
        />
      )}
      {messages.map((message, index) => (
        <div key={message.id}>
          <div
            className={`row ${message.role}`}
            ref={index === lastIndex && message.role === "bot" ? lastBotRef : undefined}
            lang={message.lang}
          >
            <div className="bubble">
              <span className="sr-only" lang={message.lang}>
                {message.role === "user"
                  ? labels.speaker[message.lang].you
                  : labels.speaker[message.lang].assistant}
                :{" "}
              </span>
              {message.role === "user" ? (
                <p>{message.text}</p>
              ) : (
                <RichText text={message.text} />
              )}
              {!!message.links?.length && (
                <LinkList links={message.links} newTabLabel={labels.newTab} />
              )}
            </div>
          </div>
          {index === lastIndex && message.role === "bot" && (
            <SuggestionChips
              ids={message.suggestionIds ?? []}
              lang={message.lang}
              label={labels.suggestions}
              disabled={typing}
              onChoose={onChooseSuggestion}
            />
          )}
        </div>
      ))}
      {typing && (
        <div className="row bot" lang={lang}>
          <div className="bubble typing" role="status" aria-label={labels.typing}>
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </div>
        </div>
      )}
    </div>
  );
}
