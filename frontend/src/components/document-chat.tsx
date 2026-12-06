"use client";

import { FormEvent, useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";

type Page = { page_number: number; text: string };
type Message = { role: "user" | "assistant"; content: string };
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";

export function DocumentChat({ id, hidden, pages, language }: { id?: string; hidden?: boolean; pages: Page[] | null; language: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState("");
  const [summaryBusy, setSummaryBusy] = useState(false);
  async function send(event: FormEvent) {
    event.preventDefault();
    const text = question.trim();
    if (!text || !pages?.length || busy) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setQuestion("");
    setBusy(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/v1/documents/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          document_text: pages.map((page) => `[Page ${page.page_number}] ${page.text}`).join("\n\n").slice(0, 20_000),
          question: text,
          language,
          history: messages.slice(-8),
        }),
      });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.detail || "The AI couldn't answer. Please try again.");
      setMessages((current) => [...current, { role: "assistant", content: payload.answer }]);
    } catch (error) {
      setMessages((current) => current.filter((message, index) => !(index === current.length - 1 && message.role === "user" && message.content === text)));
      setQuestion(text);
      setError(error instanceof Error ? error.message : "We couldn't connect. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function summarize() {
    if (!pages) return;
    setSummaryBusy(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/v1/documents/summarize`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: pages.map((page) => page.text).join("\n\n").slice(0, 20_000), language }) });
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.detail || "We couldn't make a summary.");
      setSummary(payload.summary);
    } catch (error) { setError(error instanceof Error ? error.message : "We couldn't connect. Please try again."); }
    finally { setSummaryBusy(false); }
  }

  return <aside id={id} hidden={hidden} className="document-chat" aria-label="Chat about the document"><header className="chat-heading"><span className="chat-icon"><Bot size={18} /></span><div><h2>Document assistant</h2><p>Ask, explain, translate, or summarize.</p></div></header>
    {pages && <button className="summary-action" onClick={summarize} disabled={summaryBusy}>{summaryBusy ? "Summarizing…" : "Make a summary"}</button>}{summary && <div className="summary-result"><pre>{summary}</pre></div>}
    <div className="chat-messages" aria-live="polite">{!pages && <div className="chat-empty"><Sparkles size={20} /><p>Upload a document to ask questions, get explanations, or translate its content.</p></div>}{pages && messages.length === 0 && <div className="chat-empty"><Sparkles size={20} /><p>Try asking what a section means or ask for a translation of part of the document.</p></div>}{messages.map((message, index) => <div className={`chat-message ${message.role}`} key={`${index}-${message.role}`}><span>{message.role === "user" ? "You" : "SARAL AI"}</span><p>{message.content}</p></div>)}{busy && <div className="chat-message assistant"><span>SARAL AI</span><p>Reading the document…</p></div>}</div>
    {error && <p className="chat-error" role="alert">{error}</p>}
    <form className="chat-form" onSubmit={send}><label className="sr-only" htmlFor="document-question">Ask a question about this document</label><textarea id="document-question" value={question} onChange={(event) => setQuestion(event.target.value)} placeholder={pages ? "Ask about this document…" : "Upload a document first"} maxLength={1000} disabled={!pages || busy} rows={2} /><button type="submit" className="button-primary" disabled={!pages || busy || !question.trim()} aria-label="Send question">{busy ? "Thinking…" : <><Send size={15} /> Ask</>}</button></form>
    <p className="chat-privacy">Only this document’s text and your request go to OpenAI when used. Check answers against the source.</p>
  </aside>;
}
