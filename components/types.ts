import type { Lang } from "@/data/profile";
import type { IntentId, ReplyLink } from "@/lib/engine";

export interface ChatMessage {
  id: number;
  role: "user" | "bot";
  lang: Lang;
  text: string;
  suggestionIds?: IntentId[];
  links?: ReplyLink[];
}
