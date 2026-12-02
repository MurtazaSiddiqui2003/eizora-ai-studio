import { NextRequest, NextResponse } from "next/server";
import { generateReply, AIProviderError } from "@/lib/ai/providers";
import { isAIProvider, type ChatMessage, type WebSource } from "@/lib/ai/types";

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
      if (
        !item ||
        typeof item !== "object" ||
        !("role" in item) ||
        !("content" in item)
      ) {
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

    if (!messages.some((message) => message.role === "user")) {
      return NextResponse.json({ error: "At least one user message is required." }, { status: 400 });
    }

    const reply = await generateReply(provider, messages);
    return NextResponse.json({
      message: reply.text,
      provider,
      model: reply.model,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {\n      return NextResponse.json({ error: "Web search took too long. Please try again." }, { status: 504 });\n    }\n    if (error instanceof SyntaxError) {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }
    if (error instanceof AIProviderError) {
      return NextResponse.json({ error: error.message }, { status: error.status });
    }
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
