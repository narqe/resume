"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { jobs, profile, type Lang } from "@/data/profile";
import {
  reply,
  suggestion,
  welcome,
  type IntentId,
  type ReplyLink,
} from "@/lib/engine";

interface Message {
  id: number;
  role: "user" | "bot";
  text: string;
  suggestionIds?: IntentId[];
  links?: ReplyLink[];
}

interface UiStrings {
  skipToChat: string;
  profileLabel: string;
  avatarAlt: string;
  portfolioLabel: string;
  locationLabel: string;
  stackLabel: string;
  chatTitle: string;
  chatSubtitle: string;
  logLabel: string;
  inputLabel: string;
  placeholder: string;
  send: string;
  typing: string;
  botName: string;
  youName: string;
  hint: string;
  langLabel: string;
  suggestionsLabel: string;
  contactTitle: string;
  nowAt: string;
  newTab: string;
  linkCv: string;
}

const UI: Record<Lang, UiStrings> = {
  es: {
    skipToChat: "Saltar al chat",
    profileLabel: "Perfil profesional",
    avatarAlt: "Retrato de Joel Acef",
    portfolioLabel: "PORTFOLIO INTERACTIVO",
    locationLabel: "Ubicación",
    stackLabel: "Tecnologías principales",
    chatTitle: "Chat con el perfil de Joel",
    chatSubtitle: "Pregúntame por mi experiencia, mi stack o una búsqueda laboral.",
    logLabel: "Conversación",
    inputLabel: "Escribe tu pregunta o pega una descripción de búsqueda",
    placeholder: "Escribe tu pregunta…",
    send: "Enviar",
    typing: "El asistente está escribiendo",
    botName: "Asistente",
    youName: "Tú",
    hint: "Enter para enviar · Shift+Enter para una nueva línea",
    langLabel: "Idioma",
    suggestionsLabel: "Preguntas sugeridas",
    contactTitle: "Contacto",
    nowAt: "Actualmente en",
    newTab: "(se abre en una pestaña nueva)",
    linkCv: "Descargar CV (PDF)",
  },
  en: {
    skipToChat: "Skip to chat",
    profileLabel: "Professional profile",
    avatarAlt: "Portrait of Joel Acef",
    portfolioLabel: "INTERACTIVE PORTFOLIO",
    locationLabel: "Location",
    stackLabel: "Core technologies",
    chatTitle: "Chat with Joel's profile",
    chatSubtitle: "Ask me about my experience, tech stack or a job description.",
    logLabel: "Conversation",
    inputLabel: "Type your question or paste a job description",
    placeholder: "Type your question…",
    send: "Send",
    typing: "The assistant is typing",
    botName: "Assistant",
    youName: "You",
    hint: "Enter to send · Shift+Enter for a new line",
    langLabel: "Language",
    suggestionsLabel: "Suggested questions",
    contactTitle: "Contact",
    nowAt: "Currently at",
    newTab: "(opens in a new tab)",
    linkCv: "Download CV (PDF)",
  },
};

const STORAGE_KEY = "cv-chat-lang";
const TAGS = ["React", "Next.js", "TypeScript", "Angular", "Vue.js", "GraphQL", "A11Y", "Scrum"];

/* ------------------------------ texto enriquecido ------------------------------ */

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

function RichText({ text }: { text: string }) {
  const blocks = text.split("\n\n");
  return (
    <>
      {blocks.map((block, blockIndex) => {
        const lines = block.split("\n");
        const isList = lines.every((line) => line.startsWith("- "));
        if (isList) {
          return (
            <ul key={blockIndex}>
              {lines.map((line, lineIndex) => (
                <li key={lineIndex}>{inline(line.slice(2))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={blockIndex}>
            {lines.map((line, lineIndex) => (
              <span key={lineIndex}>
                {lineIndex > 0 ? <br /> : null}
                {inline(line)}
              </span>
            ))}
          </p>
        );
      })}
    </>
  );
}

/* ---------------------------------- piezas UI ---------------------------------- */

function LinkList({ links, newTab }: { links: ReplyLink[]; newTab: string }) {
  return (
    <div className="links">
      {links.map((link) => {
        const external = link.href.startsWith("http");
        const isCv = link.href === profile.cvUrl;
        return (
          <a
            key={link.href + link.label}
            className="link"
            href={link.href}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            {...(isCv ? { download: true } : {})}
          >
            {link.label}
            {external && !isCv ? <span className="sr-only"> {newTab}</span> : null}
          </a>
        );
      })}
    </div>
  );
}

function Chips({
  ids,
  lang,
  label,
  disabled,
  onPick,
}: {
  ids: IntentId[];
  lang: Lang;
  label: string;
  disabled: boolean;
  onPick: (intent: IntentId, text: string) => void;
}) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {ids.map((id) => {
        const chip = suggestion(id, lang);
        return (
          <button
            key={id}
            type="button"
            className="chip"
            disabled={disabled}
            onClick={() => onPick(chip.intent, chip.label)}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------- componente --------------------------------- */

export default function Chat() {
  const [lang, setLang] = useState<Lang>("es");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);

  const nextId = useRef(1);
  const timers = useRef<number[]>([]);
  const logRef = useRef<HTMLDivElement>(null);
  const lastBotRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const t = UI[lang];

  // Idioma inicial: el guardado o, si no hay, el del navegador.
  useEffect(() => {
    let initial: Lang | null = null;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "es" || saved === "en") {
        initial = saved;
      }
    } catch {
      // El almacenamiento puede estar bloqueado: se ignora.
    }
    if (initial === null) {
      initial = navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
    }
    setLang(initial);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Limpia los temporizadores pendientes al desmontar.
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  // Desplazamiento: una respuesta nueva se muestra desde su inicio.
  useEffect(() => {
    const log = logRef.current;
    if (!log || messages.length === 0) {
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
    const last = messages[messages.length - 1];
    const target = lastBotRef.current;
    if (last.role === "bot" && target) {
      // Se desplaza solo el contenedor del chat (scrollIntoView movería también la página).
      const top = target.getBoundingClientRect().top - log.getBoundingClientRect().top + log.scrollTop - 12;
      log.scrollTo({ top: Math.max(top, 0), behavior });
    } else {
      log.scrollTo({ top: log.scrollHeight, behavior });
    }
  }, [messages, typing]);

  const changeLang = (next: Lang) => {
    setLang(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Se ignora si el almacenamiento no está disponible.
    }
  };

  const send = useCallback(
    (text: string, forced?: IntentId) => {
      const clean = text.trim();
      if (clean === "" || typing) {
        return;
      }
      const userMessage: Message = { id: nextId.current++, role: "user", text: clean };
      const answer = reply(clean, lang, forced);
      const botMessage: Message = {
        id: nextId.current++,
        role: "bot",
        text: answer.text,
        suggestionIds: answer.suggestions.map((item) => item.intent),
        links: answer.links,
      };

      setMessages((previous) => [...previous, userMessage]);
      setInput("");
      if (inputRef.current) {
        inputRef.current.style.height = "auto";
      }
      setTyping(true);

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const delay = reduced ? 120 : Math.min(450 + clean.length * 4, 900);
      const timer = window.setTimeout(() => {
        setMessages((previous) => [...previous, botMessage]);
        setTyping(false);
      }, delay);
      timers.current.push(timer);
    },
    [lang, typing],
  );

  const onPickChip = (intent: IntentId, label: string) => {
    send(label, intent);
    // En pantallas con mouse devolvemos el foco al campo; en móviles evitamos abrir el teclado.
    if (window.matchMedia("(pointer: fine)").matches) {
      inputRef.current?.focus();
    }
  };

  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    send(input);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      send(input);
    }
  };

  const onChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const el = event.target;
    setInput(el.value);
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 160) + "px";
  };

  const intro = welcome(lang);
  const lastIndex = messages.length - 1;
  const lastBotIndex = messages.reduce((found, message, index) => (message.role === "bot" ? index : found), -1);
  const currentJob = jobs[0];
  const [firstName, ...restName] = profile.name.split(" ");
  const lastName = restName.join(" ");

  return (
    <main className="shell">
      <a className="skip-link" href="#message">{t.skipToChat}</a>
      <aside className="profile" aria-label={t.profileLabel}>
        <div className="profile-main">
          <p className="eyebrow">{t.portfolioLabel}</p>
          <div className="who">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="avatar" src="/foto.jpg" alt={t.avatarAlt} width={150} height={150} />
            <div className="identity">
              <h1>
                {firstName} <span className="last">{lastName}</span>
              </h1>
              <p className="role">{profile.title[lang]}</p>
            </div>
          </div>
          <p className="location">
            <span className="location-dot" aria-hidden="true" />
            <span className="sr-only">{t.locationLabel}: </span>
            {profile.location}
          </p>
          <div className="current-role">
            <span className="current-role-label">{t.nowAt}</span>
            <strong>{currentJob.company}</strong>
          </div>
        </div>

        <div className="profile-section">
          <h2 className="eyebrow">{t.stackLabel}</h2>
          <ul className="tags">
          {TAGS.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
          </ul>
        </div>

        <nav className="quick" aria-label={t.contactTitle}>
          <h2 className="eyebrow">{t.contactTitle}</h2>
          <ul>
            <li>
              <a href={"mailto:" + profile.email}>{profile.email}</a>
            </li>
            <li>
              <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer">
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
                  <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.07 2.07 0 1 1 0-4.14 2.07 2.07 0 0 1 0 4.14zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
                </svg>
                LinkedIn<span className="sr-only"> {t.newTab}</span>
              </a>
            </li>
            <li>
              <a className="cv-link" href={profile.cvUrl} download>
                {t.linkCv}
                <span aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </nav>
      </aside>

      <section className="chat" aria-labelledby="chat-title">
        <header className="chat-header">
          <div className="title-row">
            <div>
              <p className="eyebrow">{profile.title[lang]}</p>
              <h2 id="chat-title" className="section-title">
                {t.chatTitle}
              </h2>
            </div>
            <div className="lang" role="group" aria-label={t.langLabel}>
              <button type="button" aria-pressed={lang === "es"} onClick={() => changeLang("es")} lang="es">
                ES
              </button>
              <button type="button" aria-pressed={lang === "en"} onClick={() => changeLang("en")} lang="en">
                EN
              </button>
            </div>
          </div>
          <p>{t.chatSubtitle}</p>
        </header>

        <div className="log" ref={logRef} role="log" aria-label={t.logLabel} tabIndex={0}>
          <div className="row bot">
            <div className="bubble">
              <span className="sr-only">{t.botName}: </span>
              <RichText text={intro.text} />
            </div>
          </div>
          {messages.length === 0 ? (
            <Chips
              ids={intro.suggestions.map((item) => item.intent)}
              lang={lang}
              label={t.suggestionsLabel}
              disabled={typing}
              onPick={onPickChip}
            />
          ) : null}

          {messages.map((message, index) => (
            <div key={message.id}>
              <div
                className={"row " + message.role}
                ref={index === lastBotIndex ? lastBotRef : undefined}
              >
                <div className="bubble">
                  <span className="sr-only">{message.role === "user" ? t.youName : t.botName}: </span>
                  {message.role === "user" ? <p>{message.text}</p> : <RichText text={message.text} />}
                  {message.links && message.links.length > 0 ? (
                    <LinkList links={message.links} newTab={t.newTab} />
                  ) : null}
                </div>
              </div>
              {index === lastIndex && message.role === "bot" && message.suggestionIds ? (
                <Chips
                  ids={message.suggestionIds}
                  lang={lang}
                  label={t.suggestionsLabel}
                  disabled={typing}
                  onPick={onPickChip}
                />
              ) : null}
            </div>
          ))}

          {typing ? (
            <div className="row bot">
              <div className="bubble typing" role="status" aria-label={t.typing}>
                <span />
                <span />
                <span />
              </div>
            </div>
          ) : null}
        </div>

        <form className="composer" onSubmit={onSubmit}>
          <label htmlFor="message" className="sr-only">
            {t.inputLabel}
          </label>
          <textarea
            id="message"
            ref={inputRef}
            rows={1}
            value={input}
            placeholder={t.placeholder}
            aria-describedby="composer-hint"
            onChange={onChange}
            onKeyDown={onKeyDown}
            autoComplete="off"
          />
          <button type="submit" className="send" disabled={typing || input.trim() === ""}>
            {t.send}
          </button>
        </form>
        <p className="hint" id="composer-hint">{t.hint}</p>
      </section>
    </main>
  );
}
