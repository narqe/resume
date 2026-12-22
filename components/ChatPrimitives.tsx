import type { ReactNode } from "react";
import { profile, type Lang } from "@/data/profile";
import { suggestion, type IntentId, type ReplyLink } from "@/lib/engine";

function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n\n").map((block, blockIndex) => {
        const lines = block.split("\n");
        if (lines.every((line) => line.startsWith("- "))) {
          return (
            <ul key={blockIndex}>
              {lines.map((line, index) => (
                <li key={index}>{renderInline(line.slice(2))}</li>
              ))}
            </ul>
          );
        }
        return (
          <p key={blockIndex}>
            {lines.map((line, index) => (
              <span key={index}>
                {index > 0 && <br />}
                {renderInline(line)}
              </span>
            ))}
          </p>
        );
      })}
    </>
  );
}

export function LinkList({
  links,
  newTabLabel,
}: {
  links: ReplyLink[];
  newTabLabel: string;
}) {
  return (
    <div className="links">
      {links.map((link) => {
        const isExternal = link.href.startsWith("http");
        const isCv = link.href === profile.cvUrl;
        return (
          <a
            key={`${link.href}${link.label}`}
            className="link"
            href={link.href}
            {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            {...(isCv ? { download: true } : {})}
          >
            {link.label}
            {isExternal && !isCv && (
              <span className="sr-only"> {newTabLabel}</span>
            )}
          </a>
        );
      })}
    </div>
  );
}

export function SuggestionChips({
  ids,
  lang,
  label,
  disabled,
  onChoose,
}: {
  ids: IntentId[];
  lang: Lang;
  label: string;
  disabled: boolean;
  onChoose: (intent: IntentId, text: string) => void;
}) {
  if (ids.length === 0) return null;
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
            onClick={() => onChoose(chip.intent, chip.label)}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
