import { profile, type Lang } from "@/data/profile";

export function ChatHeader({
  lang,
  labels,
  onChangeLanguage,
}: {
  lang: Lang;
  labels: {
    title: string;
    subtitle: string;
    language: string;
    changeToSpanish: string;
    changeToEnglish: string;
  };
  onChangeLanguage: (lang: Lang) => void;
}) {
  return (
    <header className="chat-header" lang={lang}>
      <div className="title-row">
        <div>
          <p className="eyebrow">{profile.title[lang]}</p>
          <h2 id="chat-title" className="section-title">{labels.title}</h2>
        </div>
        <div className="lang" role="group" aria-label={labels.language}>
          <button
            type="button"
            aria-label={labels.changeToSpanish}
            aria-pressed={lang === "es"}
            onClick={() => onChangeLanguage("es")}
            lang="es"
          >
            ES
          </button>
          <button
            type="button"
            aria-label={labels.changeToEnglish}
            aria-pressed={lang === "en"}
            onClick={() => onChangeLanguage("en")}
            lang="en"
          >
            EN
          </button>
        </div>
      </div>
      <p>{labels.subtitle}</p>
    </header>
  );
}
