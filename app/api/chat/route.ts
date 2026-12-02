import { NextRequest, NextResponse } from "next/server";
import { generateReply, AIProviderError } from "@/lib/ai/providers";
import { searchWebEvidence, SearchError } from "@/lib/ai/search";
import { isAIProvider, type ChatMessage } from "@/lib/ai/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_MESSAGES = 30;
const MAX_MESSAGE_LENGTH = 12_000;

export async function POST(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    const payload = body as { messages?: unknown; provider?: unknown; searchWeb?: unknown };
    const provider = payload.provider ?? process.env.AI_PROVIDER ?? "groq";
    if (!isAIProvider(provider)) {
      return NextResponse.json({ error: "Unsupported AI provider." }, { status: 400 });
    }

    if (!Array.isArray(payload.messages) || payload.messages.length === 0 || payload.messages.length > MAX_MESSAGES) {
      return NextResponse.json({ error: `Send between 1 and ${MAX_MESSAGES} messages.` }, { status: 400 });
    }

    const messages: ChatMessage[] = [];
    for (const item of payload.messages) {
      if (!item || typeof item !== "object" || !("role" in item) || !("content" in item)) {
        return NextResponse.json({ error: "A message is malformed." }, { status: 400 });
      }
      const message = item as { role: unknown; content: unknown };
      if (
        (message.role !== "user" && message.role !== "assistant") ||
        typeof message.content !== "string" ||
        !message.content.trim() ||
        message.content.length > MAX_MESSAGE_LENGTH
      ) {
        return NextResponse.json({ error: "Messages must contain valid user or assistant text." }, { status: 400 });
      }
      messages.push({ role: message.role, content: message.content.trim() });
    }

    const latestUserMessage = [...messages].reverse().find((message) => message.role === "user");
    if (!latestUserMessage) {
      return NextResponse.json({ error: "At least one user message is required." }, { status: 400 });
    }

    let sources = [] as Awaited<ReturnType<typeof searchWebEvidence>>["sources"];
    let searchContext = "";
    let searchMeta = { officialSearchUsed: false, sourceCount: 0 };

    if (payload.searchWeb === true) {
      const apiKey = process.env.TAVILY_API_KEY;
      if (!apiKey) {
        return NextResponse.json({ error: "Web search is not configured. Add TAVILY_API_KEY to the server environment." }, { status: 503 });
      }
      const evidence = await searchWebEvidence(apiKey, latestUserMessage.content);
      sources = evidence.sources;
      searchContext = evidence.context;
      searchMeta = { officialSearchUsed: evidence.officialSearchUsed, sourceCount: evidence.sources.length };
    }

    const reply = await generateReply(provider, messages, searchContext);
    return NextResponse.json({ message: reply.text, provider, model: reply.model, sources, searchMeta });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      return NextResponse.json({ error: "The request took too long. Please try again." }, { status: 504 });
    }
    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }
    if (error instanceof SearchError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    if (error instanceof AIProviderError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
