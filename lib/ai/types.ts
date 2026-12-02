export type AIProvider = "groq" | "cloudflare" | "gemini";
export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
  sources?: WebSource[];
};

export type WebSource = {
  title: string;
  url: string;
  content: string;
  domain: string;
  sourceType: "official" | "government-academic" | "publisher" | "other";
  score?: number;
  publishedDate?: string;
};

export type ProviderReply = {
  text: string;
  model: string;
};

export const PROVIDERS: AIProvider[] = ["groq", "cloudflare", "gemini"];

export function isAIProvider(value: unknown): value is AIProvider {
  return typeof value === "string" && PROVIDERS.includes(value as AIProvider);
}
