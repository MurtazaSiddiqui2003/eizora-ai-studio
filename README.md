# Eizora AI Studio

**One platform. Every conversation. Endless possibilities.**

Eizora AI Studio is an AI workspace planned to bring personal AI conversations and business chatbot creation together under Eizora Labs.

## Current milestone

### Milestone 1 — Foundation
- Next.js App Router, TypeScript and Tailwind CSS.
- Premium dark interface with responsive navigation.
- Guest-first workspace foundation.

### Milestone 2 — Personal AI engine + web search + web search
- Working personal chat through a server-side API route.
- Provider-independent AI gateway.
- Groq adapter enabled as the default provider.
- Optional Cloudflare Workers AI and Google Gemini adapters.
- Browser-local conversation persistence.
- Request validation, provider error handling and server-only API credentials.
- Optional Tavily web search with source links and source-grounded answers.
- Search is user-controlled per message to avoid unnecessary API-credit usage.\n- Optional Tavily web search with source links and source-grounded answers.\n- Search is user-controlled per message to avoid unnecessary API-credit usage.

## Stack

- Next.js App Router + TypeScript
- Tailwind CSS
- Provider adapters using server-side HTTP requests
- Vercel deployment

## Local setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy .env.example to .env.local.

3. Add a Groq API key to GROQ_API_KEY. Create one in the [Groq Console](https://console.groq.com/keys).

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000.

Groq is the default provider. Cloudflare Workers AI and Gemini are selectable in the interface, but each requires its corresponding credentials in the server environment.

## Environment variables

| Variable | Purpose |
| --- | --- |
| AI_PROVIDER | Default provider (groq, cloudflare, or gemini) |
| GROQ_API_KEY | Groq API key |
| GROQ_MODEL | Groq model ID |
| CLOUDFLARE_ACCOUNT_ID | Cloudflare account ID |
| CLOUDFLARE_API_TOKEN | Cloudflare API token with Workers AI access |
| CLOUDFLARE_MODEL | Cloudflare Workers AI model ID |
| GOOGLE_AI_API_KEY | Google AI Studio API key |
| TAVILY_API_KEY | Tavily web search API key |\n| TAVILY_API_KEY | Tavily web search API key |
| GEMINI_MODEL | Gemini model ID |

Never commit real API keys. Add them to your local environment file or the deployment platform's encrypted environment-variable settings. Keep all provider keys server-side.

## Scripts

- npm run dev — start local development
- npm run build — production build
- npm run lint — lint the project
- npm run typecheck — TypeScript check

## Current limitations

- Conversations are stored in the current browser's local storage; there is no account-based cloud sync yet.
- The chat currently returns complete responses rather than streaming tokens.
- Web search must be enabled by the user for each message and depends on Tavily availability and account limits.\n- Web search must be enabled by the user for each message and depends on Tavily availability and account limits.
- Provider availability and free-tier limits depend on each provider's current account terms.
- Business chatbot builder, knowledge-base ingestion, analytics, team workspaces and website embed are planned milestones.

## Product direction

Eizora AI Studio will grow into a multi-provider AI platform with personal chat, business chatbot creation, knowledge sources, embeddable assistants and workspace-level controls.

Built by **Eizora Labs** — We build. We improve. We grow.
