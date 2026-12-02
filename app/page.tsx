"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  Bot,
  ChevronDown,
  Code2,
  FileText,
  Globe,
  Lightbulb,
  LoaderCircle,
  Menu,
  MessageSquarePlus,
  Plus,
  Sparkles,
  WandSparkles,
  X,
} from "lucide-react";
import type { AIProvider, ChatMessage } from "@/lib/ai/types";

const suggestions = [
  { icon: Lightbulb, title: "Brainstorm ideas", detail: "Explore concepts and possibilities" },
  { icon: Code2, title: "Write code", detail: "Build, debug, and understand code" },
  { icon: FileText, title: "Work with documents", detail: "Summarize and analyze files" },
  { icon: WandSparkles, title: "Create something", detail: "Turn your ideas into reality" },
];

const providerLabels: Record<AIProvider, string> = {
  groq: "Groq",
  cloudflare: "Cloudflare Workers AI",
  gemini: "Google Gemini",
};

const STORAGE_KEY = "eizora-ai-studio:personal-chat:v1";

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [provider, setProvider] = useState<AIProvider>("groq");
  const [searchWeb, setSearchWeb] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [error, setError] = useState("");
  const [lastModel, setLastModel] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatMessage[];
        if (Array.isArray(parsed)) {
          setMessages(parsed.filter((item) =>
            item &&
            (item.role === "user" || item.role === "assistant") &&
            typeof item.content === "string",
          ));
        }
      }
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    }
  }, [messages, hydrated]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text = input) {
    const content = text.trim();
    if (!content || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          messages: nextMessages.slice(-30),
          searchWeb,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(typeof data.error === "string" ? data.error : "Unable to get a response.");
      }
      if (typeof data.message !== "string" || !data.message.trim()) {
        throw new Error("The AI returned an empty response. Please try again.");
      }
      setMessages((current) => [...current, { role: "assistant", content: data.message, sources: Array.isArray(data.sources) ? data.sources : [] }]);
      setLastModel(typeof data.model === "string" ? data.model : "");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  }

  function startNewConversation() {
    setMessages([]);
    setInput("");
    setError("");
    setLastModel("");
    setSearchWeb(false);
    setSidebarOpen(false);
    textareaRef.current?.focus();
  }

  return (
    <main className="flex min-h-screen bg-[#0b0d12] text-[#f5f7fb]">
      <aside className={`fixed inset-y-0 left-0 z-30 flex w-[264px] flex-col border-r border-white/[0.07] bg-[#0e1118] p-4 transition-transform md:static md:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-8 flex items-center gap-3 px-1">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600"><Bot size={22} /></div>
          <div><div className="text-sm font-bold tracking-[0.12em]">EIZORA</div><div className="text-xs text-blue-400">AI STUDIO</div></div>
          <button onClick={() => setSidebarOpen(false)} className="ml-auto rounded-lg p-2 text-slate-500 md:hidden" aria-label="Close sidebar"><X size={17} /></button>
        </div>

        <button onClick={startNewConversation} className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold transition hover:bg-blue-500">
          <MessageSquarePlus size={17} />New conversation
        </button>

        <div className="mt-8 flex items-center justify-between px-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <span>Workspace</span><Sparkles size={14} />
        </div>
        <nav className="mt-3 space-y-1">
          <button className="flex w-full items-center gap-3 rounded-lg bg-white/[0.07] px-3 py-2.5 text-left text-sm"><Sparkles size={16} className="text-blue-400" />Personal AI</button>
          <button disabled className="flex w-full cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-slate-500"><Bot size={16} />My chatbots <span className="ml-auto text-[10px]">SOON</span></button>
        </nav>

        <div className="mt-8 px-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Current conversation</div>
        <div className="mt-3 rounded-lg px-3 py-2 text-sm text-slate-400">{messages.length ? "Personal AI chat" : "No messages yet"}</div>

        <div className="mt-auto border-t border-white/[0.07] pt-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/15 text-sm font-semibold text-blue-300">E</div>
            <div><div className="text-sm font-medium">Guest workspace</div><div className="text-xs text-slate-500">Saved on this device</div></div>
            <ChevronDown size={15} className="ml-auto text-slate-500" />
          </div>
        </div>
      </aside>

      {sidebarOpen && <button aria-label="Close navigation overlay" onClick={() => setSidebarOpen(false)} className="fixed inset-0 z-20 bg-black/60 md:hidden" />}

      <section className="flex h-screen min-w-0 flex-1 flex-col">
        <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-white/[0.07] px-4 sm:px-5 md:px-8">
          <div className="flex items-center gap-3">
            <button aria-label="Open navigation" onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-400 md:hidden"><Menu size={19} /></button>
            <div className="text-sm font-medium text-slate-300">Personal AI</div>
            <span className="rounded-md border border-emerald-400/20 bg-emerald-400/[0.06] px-2 py-1 text-[10px] font-medium text-emerald-300">AI connected</span>
          </div>
          <div className="flex items-center gap-2">
            <label className="sr-only" htmlFor="provider">AI provider</label>
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.025] px-2.5 py-2">
              <Sparkles size={14} className="text-blue-400" />
              <select id="provider" value={provider} onChange={(event) => setProvider(event.target.value as AIProvider)} disabled={loading} className="max-w-[145px] bg-transparent text-xs text-slate-200 outline-none sm:max-w-none">
                <option value="groq" className="bg-[#11151e]">Groq</option>
                <option value="cloudflare" className="bg-[#11151e]">Cloudflare Workers AI</option>
                <option value="gemini" className="bg-[#11151e]">Google Gemini</option>
              </select>
              <ChevronDown size={13} className="text-slate-500" />
            </div>
            <button onClick={startNewConversation} title="New conversation" className="hidden rounded-lg border border-white/10 p-2 text-slate-400 hover:bg-white/[0.05] sm:block"><Plus size={17} /></button>
          </div>
        </header>

        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="flex min-h-full flex-col items-center justify-center px-5 pb-8 pt-12">
              <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-400/20 bg-blue-500/10 text-blue-400"><Sparkles size={27} /></div>
              <div className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.22em] text-blue-400">Your intelligence workspace</div>
              <h1 className="max-w-2xl text-center text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl">What can I help you <span className="bg-gradient-to-r from-blue-400 to-cyan-300 bg-clip-text text-transparent">with today?</span></h1>
              <p className="mt-4 max-w-lg text-center text-sm leading-6 text-slate-400 sm:text-base">Think, create, explore, and get things done. Your AI workspace starts here.</p>
              <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">
                {suggestions.map(({ icon: Icon, title, detail }) => (
                  <button key={title} onClick={() => setInput(title)} className="group rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 text-left transition hover:border-blue-400/30 hover:bg-blue-500/[0.05]">
                    <Icon size={19} className="mb-4 text-blue-400" />
                    <div className="text-sm font-medium text-slate-200">{title}</div>
                    <div className="mt-1 text-xs text-slate-500">{detail}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8 sm:px-6">
              {messages.map((message, index) => (
                <div key={`${index}-${message.role}`} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  {message.role === "assistant" && <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400"><Bot size={17} /></div>}
                  <div className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-7 sm:max-w-[80%] ${message.role === "user" ? "bg-blue-600 text-white" : "border border-white/[0.07] bg-[#11151e] text-slate-200"}`}>
                    <div className="whitespace-pre-wrap break-words">{message.content}</div>
                    {message.role === "assistant" && message.sources && message.sources.length > 0 && (
                      <div className="mt-4 border-t border-white/10 pt-3">
                        <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400"><Globe size={13} /> Sources</div>
                        <div className="space-y-2">
                          {message.sources.map((source, sourceIndex) => {
                            const sourceLabel = source.sourceType === "official"
                              ? "Official source"
                              : source.sourceType === "government-academic"
                                ? "Government / academic"
                                : source.sourceType === "publisher"
                                  ? "Established publisher"
                                  : "Other source";
                            return (
                              <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer" className="block rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-xs text-blue-300 transition hover:border-blue-400/30 hover:bg-blue-500/[0.05]">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="min-w-0"><span className="mr-2 text-slate-500">[{sourceIndex + 1}]</span>{source.title}</span>
                                  <span className={`rounded-md px-2 py-0.5 text-[10px] ${source.sourceType === "official" ? "bg-emerald-400/10 text-emerald-300" : "bg-white/[0.06] text-slate-400"}`}>{sourceLabel}</span>
                                </div>
                                <div className="mt-1 flex flex-wrap items-center gap-x-2 text-[10px] text-slate-500">
                                  <span>{source.domain}</span>
                                  {source.publishedDate && <span>· Published {source.publishedDate}</span>}
                                  <span>· Open source ↗</span>
                                </div>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-center gap-3 text-sm text-slate-400">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400"><Bot size={17} /></div>
                  <LoaderCircle size={16} className="animate-spin text-blue-400" />Eizora is thinking...
                </div>
              )}
              {lastModel && !loading && <div className="pl-11 text-[10px] text-slate-600">Last response · {lastModel}</div>}
            </div>
          )}
        </div>

        <div className="shrink-0 border-t border-white/[0.06] bg-[#0b0d12] px-4 pb-3 pt-3 sm:px-6">
          <div className="mx-auto w-full max-w-3xl">
            {error && <div role="alert" className="mb-3 flex items-start justify-between gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] px-3 py-2.5 text-xs leading-5 text-red-200"><span>{error}</span><button onClick={() => setError("")} aria-label="Dismiss error" className="shrink-0 text-red-200/70"><X size={15} /></button></div>}
            <form onSubmit={(event) => { event.preventDefault(); void sendMessage(); }} className="rounded-2xl border border-white/[0.12] bg-[#11151e] p-3 shadow-2xl transition focus-within:border-blue-400/40">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder="Message Eizora AI..."
                rows={2}
                disabled={loading}
                className="max-h-40 w-full resize-y bg-transparent px-2 py-2 text-sm leading-6 text-white outline-none placeholder:text-slate-600 disabled:opacity-60"
              />
              <div className="flex items-center justify-between px-1 pt-2">
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setSearchWeb((enabled) => !enabled)} disabled={loading} aria-pressed={searchWeb} className={`flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11px] transition ${searchWeb ? "bg-blue-500/15 text-blue-300" : "text-slate-500 hover:bg-white/[0.05] hover:text-slate-300"}`}>
                    <Globe size={14} /> Search web {searchWeb ? "On" : "Off"}
                  </button>
                  <span className="hidden text-[11px] text-slate-600 sm:inline">{providerLabels[provider]}</span>
                </div>
                <button type="submit" disabled={!input.trim() || loading} aria-label="Send message" className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40">
                  {loading ? <LoaderCircle size={17} className="animate-spin" /> : <ArrowUp size={18} />}
                </button>
              </div>
            </form>
            <p className="mt-2 text-center text-[10px] text-slate-600">AI can make mistakes. Verify important information. Conversations are saved on this device.</p>
          </div>
        </div>
        <footer className="hidden shrink-0 border-t border-white/[0.04] px-5 py-2 text-center text-[10px] tracking-wide text-slate-700 sm:block">EIZORA AI STUDIO <span className="mx-2">·</span> WE BUILD. WE IMPROVE. WE GROW.</footer>
      </section>
    </main>
  );
}
