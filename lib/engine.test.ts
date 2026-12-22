import { describe, expect, it } from "vitest";
import { normalize, reply, route, suggestion } from "./engine";

describe("normalize", () => {
  it("removes accents and normalizes punctuation", () => {
    expect(normalize("¿Dónde trabaja, ahora?")).toBe("donde trabaja ahora");
  });

  it("normalizes framework names", () => {
    expect(normalize("Next.js and React.js")).toBe("nextjs and react");
  });
});

describe("route", () => {
  it("routes known intents", () => {
    expect(route("What AI tools does he use?")).toEqual({ kind: "intent", intent: "ai" });
  });

  it("routes explicit technology questions to tech", () => {
    expect(route("How is his React experience?")).toEqual({ kind: "tech" });
  });

  it("uses fallback for empty input", () => {
    expect(route("!!!")).toEqual({ kind: "fallback" });
  });
});

describe("reply", () => {
  it("supports forced suggestions in Spanish", () => {
    const answer = reply("", "es", "contact");
    expect(answer.text).toContain("joelacef@gmail.com");
    expect(answer.links?.map((link) => link.label)).toContain("LinkedIn");
  });

  it("uses the requested language for suggestions", () => {
    const answer = reply("Hello", "en");
    expect(answer.suggestions).toContainEqual(suggestion("experience", "en"));
  });
});
