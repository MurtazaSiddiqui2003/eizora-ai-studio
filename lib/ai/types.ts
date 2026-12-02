export type AIProvider = "groq" | "cloudflare" | "gemini";
export type ChatRole = "user" | "assistant";

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export type WebSource = {\n  title: string;\n  url: string;\n  content: string;\n};\n\nexport type ProviderReply = {
  text: string;
  model: string;
};

export const PROVIDERS: AIProvider[] = ["groq", "cloudflare", "gemini"];

export function isAIProvider(value: unknown): value is AIProvider {
  return typeof value === "string" && PROVIDERS.includes(value as AIProvider);
}
