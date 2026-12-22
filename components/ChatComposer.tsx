"use client";

import { useRef, type FormEvent, type KeyboardEvent } from "react";

export function ChatComposer({
  input,
  typing,
  labels,
  onInputChange,
  onSubmit,
}: {
  input: string;
  typing: boolean;
  labels: { input: string; placeholder: string; send: string; hint: string };
  onInputChange: (value: string) => void;
  onSubmit: (text: string) => void;
}) {
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(input);
    if (inputRef.current) inputRef.current.style.height = "auto";
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      onSubmit(input);
      if (inputRef.current) inputRef.current.style.height = "auto";
    }
  };

  return (
    <>
      <form className="composer" onSubmit={submit}>
        <label htmlFor="message" className="sr-only">{labels.input}</label>
        <textarea
          id="message"
          ref={inputRef}
          rows={1}
          value={input}
          placeholder={labels.placeholder}
          aria-describedby="composer-hint"
          onChange={(event) => {
            onInputChange(event.target.value);
            event.target.style.height = "auto";
            event.target.style.height = `${Math.min(event.target.scrollHeight, 160)}px`;
          }}
          onKeyDown={handleKeyDown}
          autoComplete="off"
        />
        <button
          type="submit"
          className="send"
          disabled={typing || input.trim() === ""}
        >
          {labels.send}
        </button>
      </form>
      <p className="hint" id="composer-hint">{labels.hint}</p>
    </>
  );
}
