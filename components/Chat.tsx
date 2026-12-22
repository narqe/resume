"use client";

import { useEffect, useState } from "react";
import { profile, type Lang } from "@/data/profile";
import i18n from "@/i18n/client";
import { useTranslation } from "react-i18next";
import { ChatComposer } from "./ChatComposer";
import { ChatConversation } from "./ChatConversation";
import { ChatHeader } from "./ChatHeader";
import { ProfileSidebar } from "./ProfileSidebar";
import { useChatSession } from "@/hooks/useChatSession";

const STORAGE_KEY = "cv-chat-lang";
const PROFILE_TAGS = [
  "React",
  "NextJs",
  "Typescript",
  "Storybook",
  "Angular",
  "Datadog",
  "Accessibility",
];

function getInitialLanguage(): Lang {
  try {
    const savedLanguage = window.localStorage.getItem(STORAGE_KEY);
    if (savedLanguage === "es" || savedLanguage === "en") return savedLanguage;
  } catch {
    // Storage can be unavailable in private browsing or restricted contexts.
  }
  return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
}

export default function Chat() {
  const { t } = useTranslation(undefined, { i18n });
  const [lang, setLang] = useState<Lang>("es");
  const session = useChatSession(lang);

  useEffect(() => {
    const initialLanguage = getInitialLanguage();
    void i18n.changeLanguage(initialLanguage);
    setLang(initialLanguage);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const changeLanguage = (nextLanguage: Lang) => {
    void i18n.changeLanguage(nextLanguage);
    setLang(nextLanguage);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextLanguage);
    } catch {
      // Persisting the selection is optional when browser storage is unavailable.
    }
  };

  const chooseSuggestion = (intent: Parameters<typeof session.chooseSuggestion>[0], label: string) => {
    session.chooseSuggestion(intent, label);
    if (window.matchMedia("(pointer: fine)").matches) {
      document.getElementById("message")?.focus();
    }
  };

  const sidebarLabels = {
    profile: t("profileLabel"),
    avatar: t("avatarAlt"),
    portfolio: t("portfolioLabel"),
    location: t("locationLabel"),
    stack: t("stackLabel"),
    contact: t("contactTitle"),
    currentRole: t("nowAt"),
    newTab: t("newTab"),
    downloadCv: t("linkCv"),
  };

  return (
    <main className="shell">
      <a className="skip-link" href="#message">{t("skipToChat")}</a>
      <ProfileSidebar lang={lang} labels={sidebarLabels} tags={PROFILE_TAGS} />

      <section className="chat" aria-labelledby="chat-title">
        <ChatHeader
          lang={lang}
          labels={{
            title: t("chatTitle"),
            subtitle: t("chatSubtitle"),
            language: t("langLabel"),
            changeToSpanish: t("changeToSpanish"),
            changeToEnglish: t("changeToEnglish"),
          }}
          onChangeLanguage={changeLanguage}
        />

        <ChatConversation
          lang={lang}
          messages={session.messages}
          typing={session.typing}
          pendingCount={session.pendingCount}
          labels={{
            log: t("logLabel"),
            suggestions: t("suggestionsLabel"),
            speaker: {
              es: { assistant: t("botName", { lng: "es" }), you: t("youName", { lng: "es" }) },
              en: { assistant: t("botName", { lng: "en" }), you: t("youName", { lng: "en" }) },
            },
            typing: t("typing"),
            newTab: t("newTab"),
          }}
          onChooseSuggestion={chooseSuggestion}
        />

        <ChatComposer
          input={session.input}
          typing={session.typing}
          labels={{
            input: t("inputLabel"),
            placeholder: t("placeholder"),
            send: t("send"),
            hint: t("hint"),
          }}
          onInputChange={session.setInput}
          onSubmit={session.send}
        />
      </section>
    </main>
  );
}
